import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from "react";
import { calculateHealthMetrics, computeFusedDecision } from "../utils/foodHealthEngine";
import { detectAnomalies } from "../utils/anomalyEngine";
import { BACKEND_BASE_URL } from "../config/appConfig";

const SensorContext = createContext();

const API_ROOT = BACKEND_BASE_URL.replace(/\/api$/, "");

/* ─── Chennai-realistic ambient baseline defaults ─── */
const CHENNAI_DEFAULTS = {
  temperature: 31.6,
  humidity: 71.5,
  voc: 0.26,
  co2: 422.0,
  ethylene: 0.24,
  weight: 245.0,
};

export const parseProduceInfo = (label = "", fallbackFruit = "Apple") => {
  const lower = (label || "").toLowerCase();
  let fruit = fallbackFruit;
  let icon = "🍎";

  if (lower.includes("apple")) {
    fruit = "Apple";
    icon = "🍎";
  } else if (lower.includes("banana")) {
    fruit = "Banana";
    icon = "🍌";
  } else if (lower.includes("orange")) {
    fruit = "Orange";
    icon = "🍊";
  } else if (lower.includes("mango")) {
    fruit = "Mango";
    icon = "🥭";
  } else if (lower.includes("grape")) {
    fruit = "Grapes";
    icon = "🍇";
  } else if (lower.includes("guava")) {
    fruit = "Guava";
    icon = "🍈";
  } else if (lower.includes("strawberry")) {
    fruit = "Strawberry";
    icon = "🍓";
  }

  const isFresh = lower.includes("fresh") || (!lower.includes("rotten") && !lower.includes("decay"));
  const fruitName = `${isFresh ? "Fresh" : "Decaying"} ${fruit}`;

  return {
    fruitType: fruit,
    fruitName,
    icon,
    isFresh,
    condition: isFresh ? "Fresh Grade A" : "Spoilage Warning"
  };
};

export const SensorProvider = ({ children }) => {
  /* ═══════════ Main sensor data (always the "truth" shown on dashboard) ═══════════ */
  const [sensorData, setSensorData] = useState({
    temperature: CHENNAI_DEFAULTS.temperature,
    humidity: CHENNAI_DEFAULTS.humidity,
    voc: CHENNAI_DEFAULTS.voc,
    co2: CHENNAI_DEFAULTS.co2,
    ethylene: CHENNAI_DEFAULTS.ethylene,
    weight: CHENNAI_DEFAULTS.weight,

    healthScore: 94,
    shelfLife: 9.4,
    spoilageRisk: 6,
    riskLevel: "EXCELLENT",
    confidence: 96.4,
    status: "SAFE",
    alerts: [],

    history: [],

    batchId: "TF-APL-2026-001",
    fruitType: "Apple",
    nodeId: "TF-NODE-01",

    sensorStatus: {
      dht11: "OK",
      mq135: "OK",
    },

    airQualityStatus: "GOOD",
    gasDetected: false,
    cameraStatus: "OK",
    systemStatus: "ONLINE",

    dataSource: {},
    notes: {},

    lastUpdated: new Date().toISOString(),
    lastCapture: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80",

    backendLive: false,

    inspection: {
      prediction: "freshapples",
      confidence: 96.4,
      fruitType: "Apple",
      fruitName: "Gala Apples",
      fusedFreshness: 94,
      grade: "Fresh Grade A",
      condition: "Fresh Grade A",
      conditionSub: "Zero Spoilage Detected • High Edge Accuracy",
      status: "SAFE",
      recommendation: "Chennai ambient storage conditions optimal. Low respiration rate maintained.",
      capture: {
        image_url: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80",
        batch_id: "TF-APL-2026-001",
        fruit_type: "Apple",
        node_id: "TF-NODE-01",
        timestamp: new Date().toISOString()
      }
    },
    inspecting: false,
  });

  /* ═══════════ Demo-mode sliders state ═══════════ */
  const [demoSensors, setDemoSensors] = useState({ ...CHENNAI_DEFAULTS });

  /* ═══════════ Mode flag: false = demo (sliders editable), true = online (auto-oscillate) ═══════════ */
  const [isOnlineMode, setIsOnlineMode] = useState(true);

  /* Helper to recalculate all fused metrics & inspection in real time */
  const applySensorUpdate = useCallback((newValues, currentPrev) => {
    const formattedTemp = Number(newValues.temperature ?? currentPrev.temperature).toFixed(1);
    const humidity = Number(newValues.humidity ?? currentPrev.humidity);
    const voc = Number(newValues.voc ?? currentPrev.voc);
    const co2 = Number(newValues.co2 ?? currentPrev.co2);
    const formattedEth = Number(newValues.gas ?? newValues.ethylene ?? currentPrev.ethylene).toFixed(2);
    const formattedWeight = Number(newValues.weight ?? currentPrev.weight).toFixed(1);

    const sensorObj = {
      temperature: formattedTemp,
      humidity,
      voc,
      co2,
      ethylene: formattedEth,
      weight: formattedWeight,
    };

    const alerts = detectAnomalies(sensorObj);

    // Compute fused AI decision for current active inspection in real time
    const activeInspection = currentPrev.inspection || {};
    const fused = computeFusedDecision({
      visualPrediction: activeInspection.prediction || "freshapples",
      confidence: activeInspection.confidence ?? 96.4,
      fruitType: activeInspection.fruitType || currentPrev.fruitType || "Apple",
      sensorData: sensorObj,
    });

    const updatedInspection = {
      ...activeInspection,
      fusedFreshness: fused.fusedFreshness,
      grade: fused.grade,
      gradeColor: fused.gradeColor,
      condition: fused.conditionText,
      conditionSub: fused.conditionSub,
      status: fused.status,
      recommendation: fused.recommendation,
      shelfLife: fused.shelfLife,
      spoilageRisk: fused.spoilageRisk,
      capture: activeInspection.capture || {
        image_url: currentPrev.lastCapture,
        batch_id: currentPrev.batchId,
        fruit_type: currentPrev.fruitType,
        node_id: currentPrev.nodeId,
        timestamp: new Date().toISOString()
      }
    };

    return {
      ...currentPrev,
      temperature: formattedTemp,
      humidity,
      voc,
      co2,
      ethylene: formattedEth,
      weight: formattedWeight,

      healthScore: fused.fusedFreshness,
      shelfLife: fused.shelfLife,
      spoilageRisk: fused.spoilageRisk,
      riskLevel: fused.fusedFreshness >= 86 ? "EXCELLENT" : (fused.fusedFreshness >= 70 ? "GOOD" : (fused.fusedFreshness >= 50 ? "WARNING" : "CRITICAL")),
      status: fused.status,
      alerts,
      inspection: updatedInspection,
      lastUpdated: new Date().toISOString()
    };
  }, []);

  /* ──────── Demo helpers ──────── */
  const updateDemoSensor = useCallback((key, value) => {
    const numVal = Number(value);
    setDemoSensors((prev) => {
      const updated = { ...prev, [key]: numVal };
      setSensorData((sPrev) => applySensorUpdate(updated, sPrev));
      return updated;
    });
  }, [applySensorUpdate]);

  const DEMO_PRESETS = {
    OPTIMAL: { temperature: 31.0, humidity: 70.0, voc: 0.25, co2: 410, ethylene: 0.20, weight: 245.0 },
    THERMAL_EXCURSION: { temperature: 34.5, humidity: 62.0, voc: 0.55, co2: 490, ethylene: 0.45, weight: 245.0 },
    VOC_SPOILAGE: { temperature: 32.5, humidity: 78.0, voc: 2.2, co2: 650, ethylene: 1.10, weight: 240.0 },
    CRITICAL_ROT: { temperature: 36.5, humidity: 92.0, voc: 6.5, co2: 1650, ethylene: 3.80, weight: 230.0 },
  };

  const setDemoPreset = useCallback((presetName) => {
    const preset = DEMO_PRESETS[presetName];
    if (!preset) return;
    setDemoSensors(preset);
    setSensorData((sPrev) => applySensorUpdate(preset, sPrev));
  }, [applySensorUpdate]);

  const resetDemoSensors = useCallback(() => {
    setDemoSensors({ ...CHENNAI_DEFAULTS });
    setSensorData((sPrev) => applySensorUpdate(CHENNAI_DEFAULTS, sPrev));
  }, [applySensorUpdate]);

  /* ──────── External caller (HardwareSensorControl slider change) ──────── */
  const updateSensorValues = useCallback((newValues) => {
    setSensorData((prev) => applySensorUpdate(newValues, prev));
  }, [applySensorUpdate]);

  /* ──────── Inspection update handler (called by FruitScanModal or inspectBatch) ──────── */
  const updateLatestInspection = useCallback((inspectionPayload) => {
    if (!inspectionPayload) return;

    const rawPrediction =
      inspectionPayload.prediction ||
      inspectionPayload.classification?.label ||
      "freshapples";
    const confidence = Number(
      inspectionPayload.confidence ??
      inspectionPayload.classification?.confidence ??
      96.4
    );

    const produce = parseProduceInfo(rawPrediction, inspectionPayload.fruitType || "Apple");
    const fruitType = inspectionPayload.fruitType || produce.fruitType;
    const fruitName = inspectionPayload.fruitName || produce.fruitName;
    const batchId = inspectionPayload.batchId || inspectionPayload.capture?.batch_id || "TF-APL-2026-001";
    const nodeId = inspectionPayload.nodeId || inspectionPayload.capture?.node_id || "TF-NODE-01";
    const timestamp = inspectionPayload.timestamp || inspectionPayload.capture?.timestamp || new Date().toISOString();

    let rawImg = inspectionPayload.capture?.image_url || inspectionPayload.imagePath || inspectionPayload.image_url;
    if (rawImg && !rawImg.startsWith("http") && !rawImg.startsWith("data:") && !rawImg.startsWith("blob:")) {
      rawImg = `${API_ROOT}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`;
    }

    setSensorData((prev) => {
      // Compute real-time fused score with live sensors
      const fused = computeFusedDecision({
        visualPrediction: rawPrediction,
        confidence,
        fruitType,
        sensorData: {
          temperature: prev.temperature,
          humidity: prev.humidity,
          voc: prev.voc,
          co2: prev.co2,
          ethylene: prev.ethylene,
        }
      });

      const normalized = {
        ...inspectionPayload,
        prediction: rawPrediction,
        confidence,
        fruitType,
        fruitName,
        fusedFreshness: fused.fusedFreshness,
        grade: fused.grade,
        gradeColor: fused.gradeColor,
        condition: fused.conditionText,
        conditionSub: fused.conditionSub,
        status: fused.status,
        recommendation: fused.recommendation,
        shelfLife: fused.shelfLife,
        spoilageRisk: fused.spoilageRisk,
        capture: {
          image_url: rawImg || "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80",
          batch_id: batchId,
          fruit_type: fruitType,
          node_id: nodeId,
          timestamp,
        }
      };

      return {
        ...prev,
        inspection: normalized,
        confidence,
        fruitType,
        batchId,
        nodeId,
        healthScore: fused.fusedFreshness,
        shelfLife: fused.shelfLife,
        spoilageRisk: fused.spoilageRisk,
        status: fused.status,
        lastCapture: normalized.capture.image_url,
        lastUpdated: timestamp,
      };
    });
  }, []);

  const inspectBatch = useCallback(async (customPayload = null) => {
    if (customPayload) {
      updateLatestInspection(customPayload);
      return;
    }

    try {
      setSensorData((prev) => ({ ...prev, inspecting: true }));

      const response = await fetch(`${API_ROOT}/api/inspect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchId: sensorData.batchId || "TF-APL-2026-001",
          nodeId: sensorData.nodeId || "TF-NODE-01",
          source: "DEMO"
        })
      });

      const result = await response.json();
      const data = result.data || result;

      if (result.status === "success" || result.status === "ok" || data?.classification) {
        updateLatestInspection(data);
      }
    } catch (err) {
      console.warn("Sensor inspection endpoint note:", err.message);
    } finally {
      setSensorData((prev) => ({ ...prev, inspecting: false }));
    }
  }, [sensorData.batchId, sensorData.nodeId, updateLatestInspection]);

  /* ═══════════ Online-mode: Periodic oscillation & backend polling ═══════════ */
  useEffect(() => {
    if (!isOnlineMode) return;

    // 1. Fetch live sensor data from backend
    const fetchBackendData = async () => {
      try {
        const sensorRes = await fetch(`${API_ROOT}/api/sensors`);
        if (sensorRes.ok) {
          const payload = await sensorRes.json();
          setSensorData((prev) => {
            const updated = applySensorUpdate({
              temperature: payload.temperature,
              humidity: payload.humidity,
              voc: payload.voc,
              co2: payload.co2,
              ethylene: payload.ethylene,
              weight: payload.weight,
            }, prev);

            return {
              ...updated,
              backendLive: true,
              systemStatus: "ONLINE",
              airQualityStatus: payload.air_quality_status || prev.airQualityStatus,
              sensorStatus: payload.sensor_status || prev.sensorStatus,
              lastUpdated: payload.timestamp || new Date().toISOString()
            };
          });
          return true;
        }
      } catch (err) {
        // Backend not reachable, will fall back to local smooth oscillation
      }
      return false;
    };

    // 2. Local fallback smooth oscillation around Chennai baseline (30 - 33°C)
    // Ensures values oscillate periodically every minute even if backend is offline
    const oscillateLocally = () => {
      setSensorData((prev) => {
        // Temperature oscillates strictly within 30.0 - 33.0 °C
        const curTemp = Number(prev.temperature) || 31.6;
        const tempDelta = (Math.random() * 0.6 - 0.3); // -0.3 to +0.3
        const newTemp = Math.max(30.0, Math.min(33.0, curTemp + tempDelta));

        // Humidity oscillates within 65.0 - 78.0 %
        const curHum = Number(prev.humidity) || 71.5;
        const humDelta = (Math.random() * 1.0 - 0.5);
        const newHum = Math.max(65.0, Math.min(78.0, curHum + humDelta));

        // CO2 oscillates within 400 - 475 ppm
        const curCo2 = Number(prev.co2) || 422.0;
        const co2Delta = (Math.random() * 8.0 - 4.0);
        const newCo2 = Math.max(400.0, Math.min(475.0, curCo2 + co2Delta));

        // VOC oscillates within 0.18 - 0.38 ppm
        const curVoc = Number(prev.voc) || 0.26;
        const vocDelta = (Math.random() * 0.04 - 0.02);
        const newVoc = Math.max(0.18, Math.min(0.38, curVoc + vocDelta));

        // Gas / Ethylene oscillates within 0.16 - 0.36 ppm
        const curGas = Number(prev.ethylene) || 0.24;
        const gasDelta = (Math.random() * 0.04 - 0.02);
        const newGas = Math.max(0.16, Math.min(0.36, curGas + gasDelta));

        return applySensorUpdate({
          temperature: newTemp.toFixed(1),
          humidity: Number(newHum.toFixed(1)),
          co2: Number(newCo2.toFixed(0)),
          voc: Number(newVoc.toFixed(2)),
          ethylene: Number(newGas.toFixed(2)),
        }, prev);
      });
    };

    // Initial check
    fetchBackendData();

    // Poll backend every 3 seconds for live streaming
    const pollInterval = setInterval(async () => {
      const ok = await fetchBackendData();
      if (!ok) {
        oscillateLocally();
      }
    }, 3000);

    return () => clearInterval(pollInterval);
  }, [isOnlineMode, applySensorUpdate]);

  const value = useMemo(
    () => ({
      sensorData,
      inspectBatch,
      updateSensorValues,
      updateLatestInspection,
      // Demo mode
      demoSensors,
      updateDemoSensor,
      setDemoPreset,
      resetDemoSensors,
      // Mode
      isOnlineMode,
      setIsOnlineMode,
    }),
    [
      sensorData,
      inspectBatch,
      updateSensorValues,
      updateLatestInspection,
      demoSensors,
      updateDemoSensor,
      setDemoPreset,
      resetDemoSensors,
      isOnlineMode,
    ]
  );

  return (
    <SensorContext.Provider value={value}>
      {children}
    </SensorContext.Provider>
  );
};

export const useSensorData = () => useContext(SensorContext);
