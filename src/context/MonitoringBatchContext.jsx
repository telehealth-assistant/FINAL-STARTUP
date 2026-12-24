import { createContext, useContext, useMemo, useState, useCallback, useEffect } from "react";
import { mockBatches as initialMockBatches } from "../data/mockBatches";
import { computeFusedDecision } from "../utils/foodHealthEngine";
import { useSensorData } from "./SensorContext";

const MonitoringBatchContext = createContext(null);

export function MonitoringBatchProvider({ children }) {
  const { sensorData } = useSensorData();

  const [batches, setBatches] = useState(initialMockBatches);
  const [selectedBatchId, setSelectedBatchId] = useState(initialMockBatches[0]?.batchId || "TF-APL-2026-001");
  const [liveSensors, setLiveSensorsState] = useState(null);
  const [scanResult, setScanResultState] = useState(null);

  // Dynamically recalculate AI decision for ALL previously and currently inspected batches
  // in real time whenever live sensor readings oscillate or sliders move!
  useEffect(() => {
    if (!sensorData) return;

    setBatches((prevBatches) => {
      return prevBatches.map((batch) => {
        const visualClass = batch.latestAssessment?.visualClass || `fresh${batch.fruitType || "apples"}`;
        const confidence = (batch.latestAssessment?.confidence ?? 0.94) * 100;
        const fruitType = batch.fruitType || "Apple";

        const fused = computeFusedDecision({
          visualPrediction: visualClass,
          confidence,
          fruitType,
          sensorData: {
            temperature: sensorData.temperature,
            humidity: sensorData.humidity,
            voc: sensorData.voc,
            co2: sensorData.co2,
            ethylene: sensorData.ethylene,
          }
        });

        // Produce-specific shelf-life scaling
        let produceShelfDays = fused.shelfLife;
        if (fruitType.toLowerCase().includes("banana")) {
          produceShelfDays = Number(Math.max(0.4, (fused.fusedFreshness * 0.065).toFixed(1)));
        } else if (fruitType.toLowerCase().includes("orange")) {
          produceShelfDays = Number(Math.max(0.5, (fused.fusedFreshness * 0.11).toFixed(1)));
        } else if (fruitType.toLowerCase().includes("straw")) {
          produceShelfDays = Number(Math.max(0.3, (fused.fusedFreshness * 0.045).toFixed(1)));
        } else if (fruitType.toLowerCase().includes("mango")) {
          produceShelfDays = Number(Math.max(0.4, (fused.fusedFreshness * 0.075).toFixed(1)));
        }

        return {
          ...batch,
          lastUpdated: new Date().toISOString(),
          latestSensors: {
            ...batch.latestSensors,
            temperature: Number(sensorData.temperature),
            humidity: Number(sensorData.humidity),
            voc: Number(sensorData.voc),
            co2: Number(sensorData.co2),
            ethylene: Number(sensorData.ethylene),
            storageCondition: fused.isFresh ? "Optimal" : "Excursion Detected"
          },
          latestAssessment: {
            ...batch.latestAssessment,
            freshnessScore: fused.fusedFreshness,
            shelfLifeDays: produceShelfDays,
            spoilageRisk: fused.spoilageRisk,
            riskLevel: fused.fusedFreshness >= 86 ? "EXCELLENT" : (fused.fusedFreshness >= 70 ? "GOOD" : (fused.fusedFreshness >= 50 ? "WARNING" : "CRITICAL")),
            status: fused.grade,
            qualityAdvisory: fused.recommendation,
            reasons: fused.reasons || batch.latestAssessment?.reasons
          }
        };
      });
    });
  }, [
    sensorData.temperature,
    sensorData.humidity,
    sensorData.voc,
    sensorData.co2,
    sensorData.ethylene
  ]);

  const selectedBatch = useMemo(() => {
    return batches.find((b) => b.batchId === selectedBatchId) || batches[0] || null;
  }, [batches, selectedBatchId]);

  const setSelectedBatch = useCallback((batchOrId) => {
    if (!batchOrId) return;
    if (typeof batchOrId === "string") {
      setSelectedBatchId(batchOrId);
    } else if (batchOrId.batchId) {
      setSelectedBatchId(batchOrId.batchId);
    }
  }, []);

  const setLiveSensors = useCallback((sensors) => {
    setLiveSensorsState(sensors);
  }, []);

  const setScanResult = useCallback((result) => {
    setScanResultState(result);
  }, []);

  const activeBatch = useMemo(() => scanResult || selectedBatch, [scanResult, selectedBatch]);

  const value = useMemo(
    () => ({
      batches,
      selectedBatch,
      setSelectedBatch,
      liveSensors,
      setLiveSensors,
      scanResult,
      setScanResult,
      activeBatch,
    }),
    [batches, selectedBatch, setSelectedBatch, liveSensors, setLiveSensors, scanResult, setScanResult, activeBatch]
  );

  return (
    <MonitoringBatchContext.Provider value={value}>
      {children}
    </MonitoringBatchContext.Provider>
  );
}

export function useMonitoringBatch() {
  const ctx = useContext(MonitoringBatchContext);
  if (!ctx) {
    throw new Error(
      "useMonitoringBatch must be used inside MonitoringBatchProvider"
    );
  }
  return ctx;
}
