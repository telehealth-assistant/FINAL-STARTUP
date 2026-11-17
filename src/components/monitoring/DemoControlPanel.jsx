import { useSensorData } from "../../context/SensorContext";
import {
  Thermometer,
  Droplets,
  Wind,
  Zap,
  Scale,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Camera,
  Layers,
} from "lucide-react";

function DemoControlPanel() {
  const {
    demoSensors,
    updateDemoSensor,
    setDemoPreset,
    resetDemoSensors,
    sensorData,
    inspectBatch,
  } = useSensorData();

  const getTempColor = (val) => {
    if (val <= 8) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (val <= 25) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getHumColor = (val) => {
    if (val >= 75 && val <= 92) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (val >= 60 && val < 75) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getVocColor = (val) => {
    if (val <= 150) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (val <= 200) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getEthColor = (val) => {
    if (val <= 0.2) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (val <= 0.4) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getStatusBadge = (status) => {
    if (status === "SAFE" || status === "EXCELLENT" || status === "VERIFIED FRESH") {
      return {
        bg: "bg-emerald-500",
        text: "text-emerald-700",
        pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon: <CheckCircle2 size={18} className="text-emerald-600" />,
      };
    }
    if (status === "WARNING") {
      return {
        bg: "bg-amber-500",
        text: "text-amber-700",
        pill: "bg-amber-50 text-amber-700 border-amber-200",
        icon: <AlertTriangle size={18} className="text-amber-600" />,
      };
    }
    return {
      bg: "bg-rose-500",
      text: "text-rose-700",
      pill: "bg-rose-50 text-rose-700 border-rose-200",
      icon: <XCircle size={18} className="text-rose-600" />,
    };
  };

  const statusBadge = getStatusBadge(sensorData.status);

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 text-slate-900 shadow-xs border border-slate-200 space-y-6 relative overflow-hidden">
      {/* Background Accent Glow */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-96 h-96 bg-indigo-100/30 rounded-full blur-3xl pointer-events-none" />

      {/* Panel Header */}
      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1.5">
              <Sparkles size={14} className="text-indigo-600" />
              Demo Simulation Sandbox
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              Live AI Recalculation Active
            </span>
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            Manual Sensor Slider Controls
          </h2>

          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            Drag the sliders below to vary environmental sensor parameters. TraceFresh AI will instantly recalculate Health Score, Spoilage Risk %, Shelf Life, and Quality Advisories.
          </p>
        </div>

        {/* Quick Presets Toolbar */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-200">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2">
            Presets:
          </span>

          <button
            onClick={() => setDemoPreset("OPTIMAL")}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            🟢 Optimal (Fresh)
          </button>

          <button
            onClick={() => setDemoPreset("THERMAL_EXCURSION")}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            🟡 High Temp (33.5°C)
          </button>

          <button
            onClick={() => setDemoPreset("VOC_SPOILAGE")}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            🟠 High VOC Gas
          </button>

          <button
            onClick={() => setDemoPreset("CRITICAL_ROT")}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            🔴 Critical Rot Hazard
          </button>

          <button
            onClick={resetDemoSensors}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Reset Sliders to Default"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* 6 Sliders Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* 1. Temperature Slider */}
        <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200 space-y-3 hover:border-blue-300 transition-all shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white text-orange-500 border border-slate-200 shadow-xs">
                <Thermometer size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Temperature</h3>
                <p className="text-xs text-slate-400 font-medium">Cold Chain Target: 2–8°C</p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-xl text-sm font-bold border ${getTempColor(demoSensors.temperature)}`}>
              {Number(demoSensors.temperature).toFixed(1)} °C
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="50"
            step="0.5"
            value={demoSensors.temperature}
            onChange={(e) => updateDemoSensor("temperature", e.target.value)}
            className="w-full accent-orange-500 bg-slate-200 h-2 rounded-lg cursor-pointer"
          />

          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>0.0°C (Freezing)</span>
            <span className="text-emerald-600 font-bold">2-8°C (Optimal)</span>
            <span>50.0°C (Extreme)</span>
          </div>
        </div>

        {/* 2. Humidity Slider */}
        <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200 space-y-3 hover:border-blue-300 transition-all shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white text-blue-500 border border-slate-200 shadow-xs">
                <Droplets size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Relative Humidity</h3>
                <p className="text-xs text-slate-400 font-medium">Optimal Range: 80–90%</p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-xl text-sm font-bold border ${getHumColor(demoSensors.humidity)}`}>
              {Number(demoSensors.humidity).toFixed(1)} %
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={demoSensors.humidity}
            onChange={(e) => updateDemoSensor("humidity", e.target.value)}
            className="w-full accent-blue-500 bg-slate-200 h-2 rounded-lg cursor-pointer"
          />

          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>0% (Dry)</span>
            <span className="text-emerald-600 font-bold">80-90% (Ideal)</span>
            <span>100% (Sat.)</span>
          </div>
        </div>

        {/* 3. VOC Gas Slider */}
        <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200 space-y-3 hover:border-blue-300 transition-all shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white text-purple-600 border border-slate-200 shadow-xs">
                <Wind size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">VOC Organic Gas (MQ135)</h3>
                <p className="text-xs text-slate-400 font-medium">Normal Range: &lt;150 ppm</p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-xl text-sm font-bold border ${getVocColor(demoSensors.voc)}`}>
              {Math.round(demoSensors.voc)} ppm
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="600"
            step="5"
            value={demoSensors.voc}
            onChange={(e) => updateDemoSensor("voc", e.target.value)}
            className="w-full accent-purple-600 bg-slate-200 h-2 rounded-lg cursor-pointer"
          />

          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>0 ppm (Clean)</span>
            <span className="text-amber-600 font-semibold">&gt;200 ppm (Decay)</span>
            <span>600 ppm (Critical)</span>
          </div>
        </div>

        {/* 4. Ethylene Gas Slider */}
        <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200 space-y-3 hover:border-blue-300 transition-all shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white text-emerald-600 border border-slate-200 shadow-xs">
                <Zap size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Ethylene Gas (C₂H₄)</h3>
                <p className="text-xs text-slate-400 font-medium">Ripening Gas (&lt;0.20 ppm)</p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-xl text-sm font-bold border ${getEthColor(demoSensors.ethylene)}`}>
              {Number(demoSensors.ethylene).toFixed(2)} ppm
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="3"
            step="0.05"
            value={demoSensors.ethylene}
            onChange={(e) => updateDemoSensor("ethylene", e.target.value)}
            className="w-full accent-emerald-600 bg-slate-200 h-2 rounded-lg cursor-pointer"
          />

          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>0.00 ppm</span>
            <span className="text-rose-600 font-semibold">&gt;0.40 ppm (Senescence)</span>
            <span>3.00 ppm</span>
          </div>
        </div>

        {/* 5. CO2 Concentration Slider */}
        <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200 space-y-3 hover:border-blue-300 transition-all shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white text-cyan-600 border border-slate-200 shadow-xs">
                <Layers size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">CO₂ Concentration</h3>
                <p className="text-xs text-slate-400 font-medium">Respiration (&lt;500 ppm)</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-xl text-sm font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
              {Math.round(demoSensors.co2)} ppm
            </span>
          </div>

          <input
            type="range"
            min="300"
            max="2500"
            step="25"
            value={demoSensors.co2}
            onChange={(e) => updateDemoSensor("co2", e.target.value)}
            className="w-full accent-cyan-600 bg-slate-200 h-2 rounded-lg cursor-pointer"
          />

          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>300 ppm (Fresh Air)</span>
            <span className="text-amber-600 font-semibold">&gt;500 ppm (Elevated)</span>
            <span>2500 ppm</span>
          </div>
        </div>

        {/* 6. Produce Weight Slider */}
        <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200 space-y-3 hover:border-blue-300 transition-all shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white text-amber-500 border border-slate-200 shadow-xs">
                <Scale size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Sample Weight</h3>
                <p className="text-xs text-slate-400 font-medium">Produce Mass Tracking</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-xl text-sm font-bold bg-amber-50 text-amber-700 border border-amber-200">
              {Number(demoSensors.weight).toFixed(1)} g
            </span>
          </div>

          <input
            type="range"
            min="50"
            max="500"
            step="2.5"
            value={demoSensors.weight}
            onChange={(e) => updateDemoSensor("weight", e.target.value)}
            className="w-full accent-amber-500 bg-slate-200 h-2 rounded-lg cursor-pointer"
          />

          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>50.0 g (Light)</span>
            <span className="text-slate-600">250.0 g (Std)</span>
            <span>500.0 g (Heavy)</span>
          </div>
        </div>
      </div>

      {/* Dynamic AI Analysis Feedback Dashboard */}
      <div className="relative z-10 bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 shadow-xs">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Dynamic AI Intelligence Output</h3>
              <p className="text-xs text-slate-500">Recalculated in real time based on active manual slider inputs</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-4 py-2 rounded-xl text-sm font-bold border flex items-center gap-2 ${statusBadge.pill}`}>
              {statusBadge.icon}
              <span>AI Assessment: {sensorData.status}</span>
            </span>

            <button
              onClick={() => inspectBatch()}
              disabled={sensorData.inspecting}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all shadow-sm flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Camera size={16} />
              <span>{sensorData.inspecting ? "Scanning..." : "Inspect Camera Image"}</span>
            </button>
          </div>
        </div>

        {/* Calculated Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Health Score</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className={`text-3xl font-extrabold ${sensorData.healthScore >= 85 ? "text-emerald-600" : sensorData.healthScore >= 60 ? "text-amber-500" : "text-rose-600"}`}>
                {Number(sensorData.healthScore).toFixed(1)}
              </span>
              <span className="text-xs text-slate-400">/ 100</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden border border-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${sensorData.healthScore >= 85 ? "bg-emerald-500" : sensorData.healthScore >= 60 ? "bg-amber-500" : "bg-rose-500"}`}
                style={{ width: `${Math.max(0, Math.min(100, sensorData.healthScore))}%` }}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Spoilage Risk</p>
            <p className={`text-3xl font-extrabold mt-1 ${sensorData.spoilageRisk <= 15 ? "text-emerald-600" : sensorData.spoilageRisk <= 40 ? "text-amber-500" : "text-rose-600"}`}>
              {Number(sensorData.spoilageRisk).toFixed(1)}%
            </p>
            <p className="text-[11px] text-slate-500 mt-2 font-mono">Risk: {sensorData.riskLevel}</p>
          </div>

          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Est. Shelf Life</p>
            <p className="text-3xl font-extrabold text-blue-600 mt-1">
              {Number(sensorData.shelfLife).toFixed(1)} Days
            </p>
            <p className="text-[11px] text-slate-500 mt-2">Remaining fresh duration</p>
          </div>

          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Excursions Detected</p>
            <p className={`text-3xl font-extrabold mt-1 ${(sensorData.thresholdExcursions?.length || 0) === 0 ? "text-emerald-600" : "text-amber-500"}`}>
              {sensorData.thresholdExcursions?.length || 0}
            </p>
            <p className="text-[11px] text-slate-500 mt-2 font-mono">Alert triggers</p>
          </div>
        </div>

        {/* Reason Codes / Explanations generated by AI */}
        {sensorData.reasons && sensorData.reasons.length > 0 && (
          <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2 shadow-xs">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              AI Multi-Modal Reasoning &amp; Advisory Notes:
            </p>
            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-2">
              {sensorData.reasons.map((reason, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                  <span className="text-indigo-600 font-bold mt-0.5">•</span>
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DemoControlPanel;
