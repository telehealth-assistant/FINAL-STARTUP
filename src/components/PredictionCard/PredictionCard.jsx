import { useSensorData } from "../../context/SensorContext";

function PredictionCard() {
  const { sensorData } = useSensorData();
  const inspection = sensorData.inspection;

  if (!inspection) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-[#0F172A] tracking-tight">AI Prediction</h2>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
            AWAITING SCAN
          </span>
        </div>

        <div className="h-40 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] text-xs font-medium gap-2">
          <span>Click <strong className="text-[#2563EB]">Inspect Batch</strong> or <strong className="text-emerald-600">Fruit Scan AI</strong> to run AI analysis.</span>
        </div>
      </div>
    );
  }

  const rawPrediction = inspection.prediction || inspection.classification?.label || "freshapples";
  const confidence = Number(inspection.confidence ?? inspection.classification?.confidence ?? 96.4);
  const fruitType = inspection.capture?.fruit_type || inspection.fruitType || sensorData.fruitType || "Apple";
  const fruitName = inspection.fruitName || `${fruitType}`;
  const batchId = inspection.capture?.batch_id || inspection.batchId || sensorData.batchId || "TF-APL-2026-001";
  const timestamp = inspection.capture?.timestamp || inspection.timestamp || new Date().toISOString();

  // Dynamic Fused AI Decision from Live Sensor Telemetry
  const isRotten = rawPrediction.toLowerCase().includes("rotten") || inspection.status === "UNSAFE";
  const fusedFreshness = isRotten ? Math.min(5, Math.round(inspection.fusedFreshness || 0)) : Math.round(inspection.fusedFreshness || sensorData.healthScore || 94);
  const isFresh = !isRotten && fusedFreshness >= 68;
  const gradeText = inspection.grade || (isFresh ? "Fresh Grade A" : "Critical Spoilage Grade D");
  const shelfLifeVal = isRotten ? "0.0" : (inspection.shelfLife != null ? Number(inspection.shelfLife).toFixed(1) : Number(sensorData.shelfLife || 6.0).toFixed(1));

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

  const getBadgeStyle = () => {
    if (fusedFreshness >= 86) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (fusedFreshness >= 70) {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }
    if (fusedFreshness >= 50) {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }
    return "bg-rose-50 text-rose-700 border-rose-200";
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
            AI Prediction
          </h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
            LIVE FUSION
          </span>
        </div>

        <span
          className={`text-xs font-bold px-3 py-1 rounded-md border uppercase tracking-wider ${getBadgeStyle()}`}
        >
          {gradeText}
        </span>
      </div>

      <div className="space-y-3">
        <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] flex items-center justify-between">
          <span className="text-xs uppercase font-semibold text-[#64748B] tracking-wider">Classification</span>
          <span className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
            <span>{getFruitIcon(fruitType)}</span>
            <span>{fruitName}</span>
            <span className="text-xs font-mono font-medium text-slate-400">({rawPrediction})</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
            <span className="text-xs font-medium text-[#64748B] block">Model Confidence</span>
            <span className="text-lg font-extrabold text-[#2563EB] mt-0.5 block">{confidence.toFixed(1)}%</span>
          </div>

          <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
            <span className="text-xs font-medium text-[#64748B] block">Freshness Score</span>
            <span className={`text-lg font-extrabold mt-0.5 block ${fusedFreshness >= 70 ? 'text-emerald-600' : (fusedFreshness >= 50 ? 'text-amber-600' : 'text-rose-600')}`}>
              {fusedFreshness} <span className="text-xs font-normal text-slate-400">/ 100</span>
            </span>
          </div>

          <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
            <span className="text-xs font-medium text-[#64748B] block">Est. Shelf Life</span>
            <span className="text-lg font-extrabold text-[#0F172A] mt-0.5 block">
              {shelfLifeVal} <span className="text-xs font-normal text-slate-400">Days</span>
            </span>
          </div>
        </div>

        {/* Live Environmental Advisory based on live sensors */}
        {inspection.recommendation && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700">
            <span className="font-bold text-slate-900 block mb-0.5">AI Diagnostic Advisory:</span>
            {inspection.recommendation}
          </div>
        )}

        <div className="space-y-2 text-xs pt-1">
          <div className="flex justify-between items-center py-1.5 border-b border-[#E8EEE7]">
            <span className="text-[#64748B] font-medium">Batch ID</span>
            <span className="font-bold text-[#0F172A]">{batchId}</span>
          </div>

          <div className="flex justify-between items-center py-1.5">
            <span className="text-[#64748B] font-medium">Diagnostic Timestamp</span>
            <span className="font-semibold text-[#64748B]">{new Date(timestamp).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PredictionCard;
