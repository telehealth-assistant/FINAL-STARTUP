import { useState, useEffect } from "react";
import { useTelemetry } from "../../context/TelemetryContext";
import { useSensorData } from "../../context/SensorContext";

function HardwareSensorControl() {
  const { selectedNodeId, setSelectedNodeId, activeTelemetry, sendCustomTelemetry, isLiveMode, toggleMode } = useTelemetry();
  const { sensorData, updateSensorValues, isOnlineMode, setIsOnlineMode } = useSensorData();

  // Local state for sensor inputs
  const [targetNode, setTargetNode] = useState(selectedNodeId || "TF-NODE-01");
  const [hardwareConnected, setHardwareConnected] = useState(true);
  const [isAutoStreaming, setIsAutoStreaming] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const [sensorValues, setSensorValues] = useState({
    temperature: 31.5,   // Chennai ambient °C
    humidity: 72.0,       // Chennai avg %
    co2: 420,             // outdoor ambient ppm
    voc: 0.35,            // indoor ambient ppm
    gas: 0.38,            // ethylene in fruit storage
    battery: 88
  });

  // Keep targetNode synced with global selectedNodeId and initialize values on node switch or telemetry update
  useEffect(() => {
    if (selectedNodeId) {
      setTargetNode(selectedNodeId);
      if (activeTelemetry?.sensors) {
        const s = activeTelemetry.sensors;
        setSensorValues({
          temperature: s.temperature?.value ?? 31.5,
          humidity: s.humidity?.value ?? 72.0,
          co2: s.co2?.value ?? 420,
          voc: s.voc?.value ?? 0.35,
          gas: s.gas?.value ?? 0.38,
          battery: activeTelemetry.device?.batteryPercent ?? 88
        });
      }
    }
  }, [selectedNodeId]);

  // ──── Online mode: reflect live backend sensorData into local slider values ────
  useEffect(() => {
    if (!isOnlineMode) return;
    setSensorValues((prev) => ({
      ...prev,
      temperature: Number(sensorData.temperature) || prev.temperature,
      humidity: Number(sensorData.humidity) || prev.humidity,
      co2: Number(sensorData.co2) || prev.co2,
      voc: Number(sensorData.voc) || prev.voc,
      gas: Number(sensorData.ethylene) || prev.gas,
    }));
  }, [isOnlineMode, sensorData.temperature, sensorData.humidity, sensorData.co2, sensorData.voc, sensorData.ethylene]);

  // Auto-streaming effect when user enables continuous hardware stream simulation (Demo mode only)
  useEffect(() => {
    if (!isAutoStreaming || isOnlineMode) return;

    const interval = setInterval(() => {
      setSensorValues((prev) => {
        const tempDrift = (Math.random() * 0.4 - 0.2);
        const humDrift = (Math.random() * 0.8 - 0.4);
        const co2Drift = (Math.random() * 6.0 - 3.0);
        const updated = {
          ...prev,
          temperature: Number(Math.max(29.5, Math.min(34.0, prev.temperature + tempDrift)).toFixed(1)),
          humidity: Number(Math.max(62.0, Math.min(82.0, prev.humidity + humDrift)).toFixed(1)),
          co2: Number(Math.max(395, Math.min(510, prev.co2 + co2Drift)).toFixed(0)),
        };
        sendCustomTelemetry(targetNode, updated, "hardware");
        if (updateSensorValues) updateSensorValues(updated);
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isAutoStreaming, isOnlineMode, targetNode, sendCustomTelemetry, updateSensorValues]);

  // Stop auto-streaming when switching to online mode
  useEffect(() => {
    if (isOnlineMode && isAutoStreaming) {
      setIsAutoStreaming(false);
    }
  }, [isOnlineMode]);

  // Dynamic real-time adaptation of decision engine when scaling slider bars up or down
  const handleChange = (field, val) => {
    if (isOnlineMode) return; // Sliders are read-only in Online mode
    const numVal = Number(val);
    const updated = {
      ...sensorValues,
      [field]: numVal
    };
    setSensorValues(updated);

    // Broadcast live telemetry update & recalculate decision engine
    sendCustomTelemetry(targetNode, updated, "manual_slider");
    if (updateSensorValues) {
      updateSensorValues(updated);
    }
    setStatusMsg(`⚡ Decision Engine Adapted: Scaled ${field} to ${numVal}`);
  };

  const handleTransmit = async () => {
    if (isOnlineMode) return;
    setSelectedNodeId(targetNode);
    const sourceTag = hardwareConnected ? "hardware" : "manual_input";
    await sendCustomTelemetry(targetNode, sensorValues, sourceTag);
    if (updateSensorValues) updateSensorValues(sensorValues);
    setStatusMsg(`✓ Transmitted sensor payload to ${targetNode} at ${new Date().toLocaleTimeString()}`);
    setTimeout(() => setStatusMsg(""), 4000);
  };

  const applyPreset = (presetName) => {
    if (isOnlineMode) return;
    let preset = {};
    if (presetName === "OPTIMAL") {
      preset = { temperature: 31.5, humidity: 71.0, co2: 420, voc: 0.25, gas: 0.22, battery: 92 };
    } else if (presetName === "HEAT_WARNING") {
      preset = { temperature: 35.5, humidity: 62.0, co2: 490, voc: 0.55, gas: 0.45, battery: 80 };
    } else if (presetName === "GAS_SURGE") {
      preset = { temperature: 32.5, humidity: 76.0, co2: 620, voc: 1.8, gas: 1.25, battery: 74 };
    } else if (presetName === "SPOILAGE_ALERT") {
      preset = { temperature: 37.0, humidity: 92.0, co2: 1450, voc: 5.8, gas: 3.20, battery: 60 };
    }
    setSensorValues(preset);
    sendCustomTelemetry(targetNode, preset, "preset_simulator");
    if (updateSensorValues) updateSensorValues(preset);
    setStatusMsg(`✓ Applied preset '${presetName}' & adapted AI Decision Engine for all batches in real time`);
    setTimeout(() => setStatusMsg(""), 4000);
  };

  // Sync the TelemetryContext mode with our local mode
  const handleModeSwitch = (toOnline) => {
    if (toOnline && !isOnlineMode) {
      setIsOnlineMode(true);
      if (!isLiveMode) toggleMode(); // also enable TelemetryContext live polling
      setIsAutoStreaming(false);
      setStatusMsg("📡 Switched to Online Mode — readings auto-update from backend every minute");
    } else if (!toOnline && isOnlineMode) {
      setIsOnlineMode(false);
      if (isLiveMode) toggleMode(); // stop TelemetryContext live polling
      setStatusMsg("🎛️ Switched to Demo Mode — sliders are now interactive");
    }
    setTimeout(() => setStatusMsg(""), 4000);
  };

  // Slider disabled state for Online mode
  const slidersDisabled = isOnlineMode;

  return (
    <div className="bg-white text-slate-900 border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6 relative overflow-hidden">
      {/* Header & Connection / Mode Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4 relative z-10">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              <span>🔌 Hardware Model & Interactive Sensor Controls</span>
            </h2>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${
              isOnlineMode ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-blue-50 text-blue-700 border-blue-200"
            }`}>
              {isOnlineMode ? "📡 ONLINE MODE (Auto-Updating)" : "🎛️ DEMO MODE (Interactive Sliders)"}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {isOnlineMode
              ? "Running in Online Mode — Chennai-realistic sensor readings auto-update every 1 minute from backend."
              : "Demo Mode active: Scale slider bars up or down to dynamically adapt decision engine outputs in real time."}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Main Mode Switcher Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => handleModeSwitch(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isOnlineMode ? "bg-blue-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              📡 Online Mode
            </button>
            <button
              onClick={() => handleModeSwitch(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                !isOnlineMode ? "bg-blue-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🎛️ Demo Mode
            </button>
          </div>

          {/* Target Node Selector */}
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1">
            <span className="text-xs font-bold px-2 text-slate-500">Node:</span>
            <button
              onClick={() => { setTargetNode("TF-NODE-01"); setSelectedNodeId("TF-NODE-01"); }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                targetNode === "TF-NODE-01" ? "bg-blue-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              TF-NODE-01
            </button>
            <button
              onClick={() => { setTargetNode("TF-NODE-02"); setSelectedNodeId("TF-NODE-02"); }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                targetNode === "TF-NODE-02" ? "bg-blue-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              TF-NODE-02
            </button>
          </div>

          {/* Hardware Connection Toggle */}
          <button
            onClick={() => setHardwareConnected(!hardwareConnected)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
              hardwareConnected
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-rose-50 text-rose-700 border-rose-200"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${hardwareConnected ? "bg-emerald-600" : "bg-rose-600"}`}></span>
            {hardwareConnected ? "HARDWARE CONNECTED" : "HARDWARE DISCONNECTED"}
          </button>
        </div>
      </div>

      {/* Online mode: pulse indicator showing live readings */}
      {isOnlineMode && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-3 relative z-10">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-bold text-emerald-700">
            🌡️ Live Chennai ambient readings — values auto-update every 60 seconds from backend sensor simulator
          </span>
          <span className="ml-auto text-xs text-emerald-600 font-mono">
            Last: {sensorData.lastUpdated ? new Date(sensorData.lastUpdated).toLocaleTimeString() : "—"}
          </span>
        </div>
      )}

      {/* Sensor Input Sliders Grid */}
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 relative z-10 ${slidersDisabled ? "opacity-75" : ""}`}>
        {/* Temperature Controller */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-slate-800">🌡️ Temperature (°C)</label>
            <span className="font-black text-amber-600 text-sm">{sensorValues.temperature}°C</span>
          </div>
          <input
            type="range"
            min="-10"
            max="50"
            step="0.5"
            value={sensorValues.temperature}
            onChange={(e) => handleChange("temperature", e.target.value)}
            disabled={slidersDisabled}
            className={`w-full h-2 bg-slate-200 rounded-lg appearance-none accent-blue-600 ${slidersDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>-10°C</span>
            <span>25°C (Threshold)</span>
            <span>50°C</span>
          </div>
        </div>

        {/* Humidity Controller */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-slate-800">💧 Humidity (%)</label>
            <span className="font-black text-blue-600 text-sm">{sensorValues.humidity}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={sensorValues.humidity}
            onChange={(e) => handleChange("humidity", e.target.value)}
            disabled={slidersDisabled}
            className={`w-full h-2 bg-slate-200 rounded-lg appearance-none accent-blue-600 ${slidersDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>0%</span>
            <span>75% (Optimum)</span>
            <span>100%</span>
          </div>
        </div>

        {/* CO2 Controller */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-slate-800">☁️ CO₂ Level (ppm)</label>
            <span className="font-black text-blue-600 text-sm">{sensorValues.co2} ppm</span>
          </div>
          <input
            type="range"
            min="300"
            max="3000"
            step="25"
            value={sensorValues.co2}
            onChange={(e) => handleChange("co2", e.target.value)}
            disabled={slidersDisabled}
            className={`w-full h-2 bg-slate-200 rounded-lg appearance-none accent-blue-600 ${slidersDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>300 ppm</span>
            <span>1000 ppm</span>
            <span>3000 ppm</span>
          </div>
        </div>

        {/* VOC Controller */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-slate-800">🧪 VOC Level (ppm)</label>
            <span className="font-black text-blue-600 text-sm">{sensorValues.voc} ppm</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="0.1"
            value={sensorValues.voc}
            onChange={(e) => handleChange("voc", e.target.value)}
            disabled={slidersDisabled}
            className={`w-full h-2 bg-slate-200 rounded-lg appearance-none accent-blue-600 ${slidersDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>0 ppm</span>
            <span>3 ppm</span>
            <span>10 ppm</span>
          </div>
        </div>

        {/* Combustible Spoilage Gas Controller */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-slate-800">⚠️ Spoilage / Ethylene Gas (ppm)</label>
            <span className="font-black text-rose-600 text-sm">{sensorValues.gas} ppm</span>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            step="0.05"
            value={sensorValues.gas}
            onChange={(e) => handleChange("gas", e.target.value)}
            disabled={slidersDisabled}
            className={`w-full h-2 bg-slate-200 rounded-lg appearance-none accent-rose-600 ${slidersDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>0 ppm</span>
            <span>1.0 ppm (Warning)</span>
            <span>5.0 ppm</span>
          </div>
        </div>

        {/* Battery Level Controller */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold text-slate-800">🔋 Hardware Battery (%)</label>
            <span className="font-black text-emerald-600 text-sm">{sensorValues.battery}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={sensorValues.battery}
            onChange={(e) => handleChange("battery", e.target.value)}
            disabled={slidersDisabled}
            className={`w-full h-2 bg-slate-200 rounded-lg appearance-none accent-emerald-600 ${slidersDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Control Actions & Scenario Presets */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200 relative z-10">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Quick Presets:</span>
          <button
            onClick={() => applyPreset("OPTIMAL")}
            disabled={slidersDisabled}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 transition-all ${slidersDisabled ? "opacity-50 cursor-not-allowed" : "hover:bg-emerald-100 cursor-pointer"}`}
          >
            🟢 Optimal (Chennai 31.5°C)
          </button>
          <button
            onClick={() => applyPreset("HEAT_WARNING")}
            disabled={slidersDisabled}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 transition-all ${slidersDisabled ? "opacity-50 cursor-not-allowed" : "hover:bg-amber-100 cursor-pointer"}`}
          >
            🟡 High Temp (35.5°C)
          </button>
          <button
            onClick={() => applyPreset("GAS_SURGE")}
            disabled={slidersDisabled}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200 transition-all ${slidersDisabled ? "opacity-50 cursor-not-allowed" : "hover:bg-orange-100 cursor-pointer"}`}
          >
            🟠 Spoilage Gas Surge
          </button>
          <button
            onClick={() => applyPreset("SPOILAGE_ALERT")}
            disabled={slidersDisabled}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 transition-all ${slidersDisabled ? "opacity-50 cursor-not-allowed" : "hover:bg-rose-100 cursor-pointer"}`}
          >
            🔴 Critical Rot Alert
          </button>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
          {!isOnlineMode && (
            <button
              onClick={() => setIsAutoStreaming(!isAutoStreaming)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isAutoStreaming
                  ? "bg-amber-500 text-white border-amber-500 shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {isAutoStreaming ? "⏸ STOP AUTO-STREAM" : "▶ START AUTO-STREAM (2s)"}
            </button>
          )}

          <button
            onClick={handleTransmit}
            disabled={slidersDisabled}
            className={`px-5 py-2 rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-2 ${
              slidersDisabled
                ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            }`}
          >
            <span>📡 TRANSMIT SENSOR PACKET</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-xl text-xs font-bold text-center relative z-10">
          {statusMsg}
        </div>
      )}
    </div>
  );
}

export default HardwareSensorControl;
