import { useSensorData } from "../../context/SensorContext";

const BACKEND_URL = "http://127.0.0.1:5000";

function FruitCard() {
  const { sensorData } = useSensorData();
  const inspection = sensorData.inspection;

  if (!inspection) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Live Camera Feed</h2>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
            AWAITING SCAN
          </span>
        </div>

        <div className="h-56 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 text-xs font-medium gap-2">
          <span>Click <strong className="text-blue-600">Inspect Batch</strong> or <strong className="text-emerald-600">Fruit Scan AI</strong> to capture an image.</span>
        </div>
      </div>
    );
  }

  const capture = inspection.capture || {};
  let rawImg = capture.image_url || inspection.imagePath || inspection.image_url || sensorData.lastCapture;
  if (rawImg && !rawImg.startsWith("http") && !rawImg.startsWith("data:") && !rawImg.startsWith("blob:")) {
    rawImg = `${BACKEND_URL}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`;
  }

  const batchId = capture.batch_id || inspection.batchId || sensorData.batchId || "TF-APL-2026-001";
  const fruitType = capture.fruit_type || inspection.fruitType || sensorData.fruitType || "Apple";
  const fruitName = inspection.fruitName || `${fruitType} (Inspected)`;
  const nodeId = capture.node_id || inspection.nodeId || sensorData.nodeId || "TF-NODE-01";
  const timestamp = capture.timestamp || inspection.timestamp || new Date().toISOString();

  const getFruitIcon = (type) => {
    const lower = (type || "").toLowerCase();
    if (lower.includes("banana")) return "🍌";
    if (lower.includes("orange")) return "🍊";
    if (lower.includes("mango")) return "🥭";
    if (lower.includes("strawberry")) return "🍓";
    if (lower.includes("grape")) return "🍇";
    if (lower.includes("guava")) return "🍈";
    return "🍎";
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
          Live Camera Feed
        </h2>
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
          LATEST INSPECTION
        </span>
      </div>

      <div className="relative rounded-xl overflow-hidden mb-4 border border-slate-200 shadow-sm group bg-slate-100">
        <img
          src={rawImg || "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80"}
          alt={`Captured ${fruitType}`}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80";
          }}
          className="w-full h-56 object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-white text-[10px] font-mono font-bold flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          LIVE FEED
        </div>
        <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-xs text-white text-xs font-bold">
          {fruitName}
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between items-center py-2 border-b border-slate-100">
          <span className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Batch ID</span>
          <span className="font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200 text-xs">
            {batchId}
          </span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-slate-100">
          <span className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Produce Crop</span>
          <span className="font-bold text-slate-900 capitalize flex items-center gap-1.5">
            <span className="text-base">{getFruitIcon(fruitType)}</span>
            <span>{fruitName}</span>
          </span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-slate-100">
          <span className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Node</span>
          <span className="font-bold text-blue-700 text-xs">
            {nodeId}
          </span>
        </div>

        <div className="flex justify-between items-center py-2">
          <span className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Captured At</span>
          <span className="font-semibold text-slate-600 text-xs">
            {new Date(timestamp).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

export default FruitCard;