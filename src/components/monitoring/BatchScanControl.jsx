import { useEffect, useState } from "react";
import { fetchAllBatches, ingestBatchScan } from "../../services/batchApi";
import { useMonitoringBatch } from "../../context/MonitoringBatchContext";
import { useSensorData } from "../../context/SensorContext";
import { useTelemetry } from "../../context/TelemetryContext";

function BatchScanControl() {
  const [localBatches, setLocalBatches] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [ingesting, setIngesting] = useState(false);
  const [visualClass, setVisualClass] = useState("");
  const [confidence, setConfidence] = useState(0.9);
  const [errorMsg, setErrorMsg] = useState("");

  const {
    batches: contextBatches,
    selectedBatch,
    setSelectedBatch,
    scanResult,
    setScanResult,
  } = useMonitoringBatch();

  const batches = (contextBatches && contextBatches.length > 0) ? contextBatches : localBatches;

  const { inspectBatch, sensorData } = useSensorData();
  const { nodes, selectedNodeId, setSelectedNodeId, activeTelemetry, isLiveMode, toggleMode } = useTelemetry();

  useEffect(() => {
    loadBatches();
  }, []);

  useEffect(() => {
    if (!selectedBatchId || batches.length === 0) return;

    const batch = batches.find((b) => b.batchId === selectedBatchId) || null;
    if (batch && selectedBatch?.batchId !== batch.batchId) {
      setSelectedBatch(batch);
      setScanResult(null);
      setVisualClass(
        batch.latestAssessment?.visualClass || `fresh${batch.fruitType}`
      );
      setConfidence(batch.latestAssessment?.confidence ?? 0.9);
    }
  }, [selectedBatchId, batches]);

  const loadBatches = async () => {
    try {
      const data = await fetchAllBatches();
      setLocalBatches(data);

      if (data.length > 0 && !selectedBatchId) {
        setSelectedBatchId(data[0].batchId);
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Failed to load batches");
    }
  };

  const handleRunScan = async () => {
    if (!selectedBatch) {
      setErrorMsg("Please select a batch first");
      return;
    }

    setIngesting(true);
    setErrorMsg("");

    try {
      const tempVal = activeTelemetry?.sensors?.temperature?.value ?? sensorData.temperature ?? 25;
      const humVal = activeTelemetry?.sensors?.humidity?.value ?? sensorData.humidity ?? 60;
      const vocVal = activeTelemetry?.sensors?.voc?.value ?? sensorData.voc ?? 1.8;

      const payload = {
        fruitType: selectedBatch.fruitType,
        visualClass,
        confidence: Number(confidence),
        temperature: Number(tempVal),
        humidity: Number(humVal),
        mq135: Number(vocVal),
        node: selectedNodeId || selectedBatch.traceability?.node || selectedBatch.location || "Smart Node 01",
      };

      const updated = await ingestBatchScan(selectedBatch.batchId, payload);
      setScanResult(updated);
      setSelectedBatch(updated);

      const refreshed = await fetchAllBatches();
      setBatches(refreshed);
    } catch (error) {
      console.error(error);
      setErrorMsg(error.message || "Failed to ingest live scan");
    } finally {
      setIngesting(false);
    }
  };

  const current = scanResult || selectedBatch;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-xs relative overflow-hidden">
      <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
              TraceFresh Telemetry & Batch Pipeline
            </span>

            <button
              onClick={toggleMode}
              className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-bold border transition-all cursor-pointer ${
                isLiveMode
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              ● {isLiveMode ? "LIVE TELEMETRY MODE" : "DEMO MODE (Static)"}
            </button>
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Push Smart Node Telemetry into Batch Passport
          </h2>

          <p className="text-slate-500 mt-1 max-w-3xl text-xs sm:text-sm font-medium leading-relaxed">
            Select a smart node device and shipment batch to stream telemetry into the TraceFresh data pipeline and update the digital food passport.
          </p>
        </div>

        <div className="bg-slate-50 rounded-xl px-4 py-3 min-w-[260px] border border-slate-200">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Active Monitoring Node</p>
          <select
            value={selectedNodeId}
            onChange={(e) => setSelectedNodeId(e.target.value)}
            className="w-full mt-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 bg-white outline-none focus:border-blue-500 transition-colors"
          >
            {nodes.map((n) => (
              <option key={n.nodeId} value={n.nodeId}>
                {n.nodeId} — {n.status} ({n.assignedBatchId || "Unassigned"})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Select Batch
          </label>
          <select
            value={selectedBatchId}
            onChange={(e) => setSelectedBatchId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white text-slate-900 px-4 py-3 outline-none focus:border-blue-500 text-xs font-semibold transition-colors"
          >
            {batches.map((batch) => (
              <option key={batch.batchId} value={batch.batchId}>
                {batch.displayName} — {batch.batchId}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Visual Classification Class
          </label>
          <input
            value={visualClass}
            onChange={(e) => setVisualClass(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white text-slate-900 px-4 py-3 outline-none focus:border-blue-500 text-xs font-semibold transition-colors"
            placeholder="freshapples / freshbanana / freshoranges / freshgrapes / freshmango"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            AI Model Confidence
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="1"
            value={confidence}
            onChange={(e) => setConfidence(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white text-slate-900 px-4 py-3 outline-none focus:border-blue-500 text-xs font-semibold transition-colors"
          />
        </div>
      </div>

      {current && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <InfoCard
            label="Current Batch"
            value={current.displayName}
            subValue={current.batchId}
          />
          <InfoCard
            label="Fruit Type"
            value={(current.fruitType || "-").toUpperCase()}
          />
          <InfoCard
            label="Current Status"
            value={current.latestAssessment?.status || "N/A"}
          />
          <InfoCard
            label="Current Risk"
            value={current.latestAssessment?.riskLevel || "N/A"}
          />
        </div>
      )}

      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Telemetry Ingestion & Inspection Snapshot
            </h3>
            <p className="text-slate-500 text-xs mt-1 font-medium">
              Active telemetry payload from node <span className="font-bold text-blue-600">{selectedNodeId}</span>
            </p>
          </div>

          <button
            onClick={inspectBatch}
            disabled={sensorData.inspecting}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider disabled:opacity-60 transition-all cursor-pointer shadow-xs"
          >
            {sensorData.inspecting ? "Running AI Inspection..." : "Inspect Batch"}
          </button>
        </div>

        {activeTelemetry?.sensors ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
            <MetricCard label="Temperature" value={`${activeTelemetry.sensors.temperature?.value ?? "--"} °C`} />
            <MetricCard label="Humidity" value={`${activeTelemetry.sensors.humidity?.value ?? "--"} %`} />
            <MetricCard label="CO₂" value={`${activeTelemetry.sensors.co2?.value ?? "--"} ppm`} />
            <MetricCard label="VOC" value={`${activeTelemetry.sensors.voc?.value ?? "--"} ppm`} />
            <MetricCard label="Gas" value={`${activeTelemetry.sensors.gas?.value ?? "--"} ppm`} />
          </div>
        ) : (
          <div className="text-slate-500 text-xs py-2 font-medium">
            No telemetry packet received from node {selectedNodeId} yet. Run the telemetry simulator or select another node.
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <button
          onClick={handleRunScan}
          disabled={ingesting}
          className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider disabled:opacity-60 transition-all cursor-pointer flex-1 text-center shadow-xs"
        >
          {ingesting ? "Processing Telemetry Pipeline..." : "Ingest Telemetry into Batch Passport"}
        </button>

        {current && (
          <a
            href={`/passport/${current.batchId}`}
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs uppercase tracking-wider text-center transition-all cursor-pointer shadow-xs"
          >
            Open Batch Digital Passport
          </a>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-800 p-4 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {scanResult && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-4">
          <div>
            <h3 className="text-xl font-extrabold text-emerald-900 tracking-tight">
              TraceFresh Scan & Telemetry Result
            </h3>
            <p className="text-emerald-700 text-xs mt-1 font-medium">
              Batch <span className="font-bold">{scanResult.batchId}</span> was updated from node telemetry.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            <ResultCard label="Freshness" value={scanResult.latestAssessment?.freshnessScore} />
            <ResultCard label="Shelf Life" value={`${scanResult.latestAssessment?.shelfLifeDays} d`} />
            <ResultCard label="Spoilage Risk" value={`${scanResult.latestAssessment?.spoilageRisk}%`} />
            <ResultCard label="Risk Level" value={scanResult.latestAssessment?.riskLevel} />
            <ResultCard label="Status" value={scanResult.latestAssessment?.status} />
            <ResultCard label="Storage" value={scanResult.latestSensors?.storageCondition} />
          </div>
        </div>
      )}
    </div>
  );
}

function InfoCard({ label, value, subValue }) {
  return (
    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
      <p className="text-sm font-extrabold text-slate-900 mt-1">{value}</p>
      {subValue && <p className="text-xs font-semibold text-blue-600 mt-0.5">{subValue}</p>}
    </div>
  );
}

function MetricCard({ label, value }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-base font-bold text-slate-900 mt-1">{value}</p>
    </div>
  );
}

function ResultCard({ label, value }) {
  return (
    <div className="bg-white rounded-xl border border-emerald-200 p-3 shadow-xs">
      <p className="text-xs font-bold text-emerald-800">{label}</p>
      <p className="text-base font-black text-emerald-900 mt-1">{value ?? "N/A"}</p>
    </div>
  );
}

export default BatchScanControl;