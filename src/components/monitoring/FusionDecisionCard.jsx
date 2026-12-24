import { useState, useEffect } from "react";
import { useTelemetry } from "../../context/TelemetryContext";
import {
  evaluateBatchFusion,
  runFusionDemoScenario,
  getFusionDecisionTrace,
  getPassportSummary
} from "../../services/fusionApi";

const DEFAULT_FUSION_RESULT = {
  fusionStatus: "NORMAL",
  overallRiskScore: 8,
  freshnessIndex: { score: 94, rating: "EXCELLENT" },
  confidence: { overallConfidence: 0.96, rating: "HIGH" },
  componentRisks: {
    sensorRisk: { score: 10, rating: "LOW", confidence: 0.95 },
    routeRisk: { score: 5, rating: "LOW", confidence: 0.98 },
    visualRisk: { score: 8, rating: "LOW", confidence: 0.96 }
  },
  crossSignalInteractions: { activeRules: [] },
  explanation: {
    summaryText: "Multi-modal analysis confirms produce is fresh with low risk across temperature, route, and surface features.",
    actionableDriver: "Optimal Cold Storage Conditions",
    recommendation: "Proceed with standard distribution route.",
    primaryDrivers: ["Cold chain temperature strictly maintained at 5.5°C.", "No visual mold or surface discoloration."],
    evidenceStatements: ["Sensors OK", "Vision OK", "GPS Locked"]
  },
  estimatedShelfLife: {
    remainingDays: 9,
    minDays: 8,
    maxDays: 10,
    disclaimer: "Non-guaranteed statistical projection based on environmental parameters."
  },
  confidencePenalties: { appliedPenalties: [] }
};

export default function FusionDecisionCard() {
  const { selectedNodeId, activeTelemetry } = useTelemetry();
  const [fusionResult, setFusionResult] = useState(DEFAULT_FUSION_RESULT);
  const [decisionTrace, setDecisionTrace] = useState(null);
  const [passportSummary, setPassportSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeScenario, setActiveScenario] = useState("ALL_GREEN");
  const [activeTab, setActiveTab] = useState("OVERVIEW"); // OVERVIEW, EVIDENCE, TRACE, PASSPORT
  const [showTraceJson, setShowTraceJson] = useState(false);

  const batchId = "TF-APL-2026-001";

  const demoScenarios = [
    { id: "ALL_GREEN", label: "🟢 Optimal Pass", desc: "Low risk across all signals" },
    { id: "TEMP_EXCURSION", label: "🟡 Temp Excursion + Delay", desc: "Thermal spike + ETA delay" },
    { id: "HIGH_HUMIDITY_MOLD", label: "🟠 Humidity + Mold", desc: "Moisture spike + visual mold" },
    { id: "SIGNAL_CONFLICT_MOLD", label: "⚠️ Signal Conflict", desc: "Sensors normal vs visual mold" },
    { id: "BLURRY_IMAGE_LOW_CONF", label: "🔍 Blurry Image", desc: "Image quality penalty" },
    { id: "STALE_GPS_SEVERITY", label: "📡 Stale GPS", desc: "GPS age penalty" },
    { id: "CRITICAL_MULTI_EXCURSION", label: "🔴 Critical Multi-Excursion", desc: "Severe multi-signal breakdown" }
  ];

  useEffect(() => {
    handleRunDemo("ALL_GREEN", true);
  }, []);

  // Real-time Decision Engine Adaptation on slider scale change or live telemetry
  useEffect(() => {
    if (!activeTelemetry?.sensors) return;
    const s = activeTelemetry.sensors;
    const temp = s.temperature?.value ?? 31.5;
    const hum = s.humidity?.value ?? 71.0;
    const voc = s.voc?.value ?? 0.26;
    const gas = s.gas?.value ?? 0.24;

    // Evaluate risk based on Chennai ambient monitored parameters (30-33°C baseline)
    const tempRisk = temp > 33.0 ? (temp - 33.0) * 8 : (temp < 15.0 && temp >= 2.0 ? 0 : 5);
    const humRisk = hum < 65 ? (65 - hum) * 1.2 : (hum > 80 ? (hum - 80) * 1.5 : 0);
    const vocRisk = voc > 0.45 ? (voc - 0.45) * 35 : 0;
    const gasRisk = gas > 0.40 ? (gas - 0.40) * 45 : 0;

    const sensorRisk = Math.min(100, Math.round(tempRisk + humRisk + vocRisk + gasRisk + 6));
    const overallRisk = Math.min(100, Math.round(sensorRisk * 0.6 + 4));
    const freshnessScore = Math.max(0, Math.min(100, 100 - overallRisk));
    const remainingDays = Number(Math.max(0.5, (freshnessScore / 10).toFixed(1)));

    let status = "NORMAL";
    let recommendation = "Proceed with standard distribution route. Parameters optimal.";
    let drivers = [];

    if (temp > 34.0) {
      drivers.push(`Thermal excursion detected at ${temp}°C (Above 33°C Chennai ambient limit).`);
    } else {
      drivers.push(`Monitored ambient temperature stable at ${temp}°C.`);
    }

    if (gas > 0.6) {
      drivers.push(`Spoilage gas elevated at ${gas} ppm.`);
    }

    if (overallRisk > 65) {
      status = "CRITICAL_ACTION_REQUIRED";
      recommendation = "Immediate cold chain rerouting or expedited dispatch required.";
    } else if (overallRisk > 35) {
      status = "ATTENTION_REQUIRED";
      recommendation = "Prioritize distribution within 48 hours and inspect container.";
    }

    setFusionResult((prev) => ({
      ...prev,
      fusionStatus: status,
      overallRiskScore: overallRisk,
      freshnessIndex: {
        score: freshnessScore,
        rating: freshnessScore >= 80 ? "EXCELLENT" : freshnessScore >= 50 ? "FAIR" : "CRITICAL"
      },
      componentRisks: {
        sensorRisk: { score: sensorRisk, rating: sensorRisk < 25 ? "LOW" : sensorRisk < 60 ? "MEDIUM" : "HIGH", confidence: 0.96 },
        routeRisk: prev?.componentRisks?.routeRisk || { score: 5, rating: "LOW", confidence: 0.98 },
        visualRisk: prev?.componentRisks?.visualRisk || { score: 8, rating: "LOW", confidence: 0.96 }
      },
      explanation: {
        summaryText: `Multi-modal decision engine evaluated live inputs (${temp}°C, ${hum}%, ${gas} ppm gas).`,
        actionableDriver: temp > 25 ? "Temperature Excursion Warning" : gas > 1.0 ? "Spoilage Gas Spike" : "Optimal Cold Storage Conditions",
        recommendation,
        primaryDrivers: drivers,
        evidenceStatements: [
          `Temperature: ${temp}°C`,
          `Humidity: ${hum}%`,
          `Gas / Ethylene: ${gas} ppm`,
          `VOC: ${voc} ppm`
        ]
      },
      estimatedShelfLife: {
        remainingDays,
        minDays: Math.max(0, Math.floor(remainingDays - 1)),
        maxDays: Math.ceil(remainingDays + 1),
        disclaimer: "Real-time decision projection adapted dynamically from scaled sensor input."
      }
    }));
  }, [activeTelemetry]);

  const handleRunDemo = async (scenarioId, skipLoading = false) => {
    setActiveScenario(scenarioId);
    if (!skipLoading) setLoading(true);
    try {
      const result = await runFusionDemoScenario(scenarioId, batchId, selectedNodeId);
      if (result) {
        setFusionResult(result);
        fetchAuxiliaryData();
      }
    } catch (err) {
      console.error("Error executing fusion demo:", err);
    } finally {
      if (!skipLoading) setLoading(false);
    }
  };

  const fetchAuxiliaryData = async () => {
    try {
      const trace = await getFusionDecisionTrace(batchId);
      setDecisionTrace(trace);
      const passport = await getPassportSummary(batchId);
      setPassportSummary(passport);
    } catch (err) {
      console.error("Error fetching auxiliary fusion data:", err);
    }
  };

  if (!fusionResult) {
    return (
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-1/3 mb-4"></div>
        <div className="h-20 bg-slate-100 rounded"></div>
      </div>
    );
  }

  const {
    fusionStatus,
    overallRiskScore,
    freshnessIndex,
    confidence,
    componentRisks,
    crossSignalInteractions,
    explanation,
    estimatedShelfLife,
    confidencePenalties
  } = fusionResult;

  const getStatusBadge = (status) => {
    switch (status) {
      case "NORMAL":
        return { bg: "bg-emerald-500 text-white", text: "NORMAL CONDITION", desc: "All signals within safe threshold" };
      case "ATTENTION_REQUIRED":
        return { bg: "bg-amber-500 text-white", text: "ATTENTION REQUIRED", desc: "Minor excursion or signal anomaly" };
      case "WARNING_DISPATCH":
        return { bg: "bg-orange-500 text-white", text: "WARNING: DISPATCH ADVISED", desc: "Elevated risk — prioritize distribution" };
      case "CRITICAL_ACTION_REQUIRED":
        return { bg: "bg-rose-600 text-white", text: "CRITICAL ACTION REQUIRED", desc: "Severe degradation detected" };
      case "SIGNAL_CONFLICT":
        return { bg: "bg-purple-600 text-white", text: "SIGNAL CONFLICT DETECTED", desc: "Discrepancy between sensors and vision" };
      default:
        return { bg: "bg-slate-500 text-white", text: status, desc: "" };
    }
  };

  const statusBadge = getStatusBadge(fusionStatus);

  const getRiskColor = (score) => {
    if (score < 25) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (score < 55) return "text-amber-600 bg-amber-50 border-amber-200";
    if (score < 75) return "text-orange-600 bg-orange-50 border-orange-200";
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getProgressColor = (score) => {
    if (score < 25) return "bg-emerald-500";
    if (score < 55) return "bg-amber-500";
    if (score < 75) return "bg-orange-500";
    return "bg-rose-600";
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-xs relative overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Multi-Modal Fusion & Explainable Freshness Engine
            </h3>
            <span className="px-3 py-1 rounded-md text-xs font-bold uppercase bg-blue-50 text-blue-700 border border-blue-200">
              STEP 7 ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Real-time weighted multi-signal decision support engine (Batch: <span className="font-bold text-slate-900">{batchId}</span> | Node: <span className="font-bold text-slate-900">{selectedNodeId}</span>)
          </p>
        </div>

        {/* Confidence Badge */}
        <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-slate-500">Fusion Confidence</div>
            <div className="text-base font-extrabold text-slate-900">
              {(confidence.overallConfidence * 100).toFixed(1)}%
              <span className={`ml-1 text-xs font-bold ${confidence.rating === 'HIGH' ? 'text-emerald-600' : confidence.rating === 'MODERATE' ? 'text-amber-600' : 'text-rose-600'}`}>
                ({confidence.rating})
              </span>
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-sm font-bold shadow-2xs">
            {confidence.rating === 'HIGH' ? '🛡️' : confidence.rating === 'MODERATE' ? '⚡' : '⚠️'}
          </div>
        </div>
      </div>

      {/* Demo Scenario Selector */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
            <span>🧪</span> DEMO SCENARIO EVALUATOR
          </span>
          <span className="text-xs text-slate-500 font-medium">Select scenario to trigger multi-modal fusion</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {demoScenarios.map((sc) => (
            <button
              key={sc.id}
              onClick={() => handleRunDemo(sc.id)}
              disabled={loading}
              className={`p-2.5 rounded-lg text-left border transition-all cursor-pointer ${
                activeScenario === sc.id
                  ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                  : "bg-white text-slate-800 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <div className="text-xs font-bold truncate">{sc.label}</div>
              <div className={`text-[10px] truncate ${activeScenario === sc.id ? "text-white/80" : "text-slate-500"}`}>
                {sc.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("OVERVIEW")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "OVERVIEW"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          📊 Condition & Freshness Overview
        </button>
        <button
          onClick={() => setActiveTab("EVIDENCE")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "EVIDENCE"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          🔍 Evidence & Explainability
        </button>
        <button
          onClick={() => setActiveTab("TRACE")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "TRACE"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          ⚙️ Decision Trace Inspector
        </button>
        <button
          onClick={() => setActiveTab("PASSPORT")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "PASSPORT"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          📦 Digital Passport Summary
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "OVERVIEW" && (
        <div className="space-y-6">
          {/* Main Status Banner */}
          <div className="bg-blue-50 text-blue-900 border border-blue-200 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest bg-blue-600 px-2.5 py-1 rounded text-white">
                EVALUATION RESULT
              </span>
              <h4 className="text-2xl font-extrabold mt-2 tracking-tight text-blue-950">{statusBadge.text}</h4>
              <p className="text-xs mt-0.5 font-medium text-blue-800">{statusBadge.desc}</p>
            </div>
            <div className="bg-white px-5 py-3 rounded-xl border border-slate-200 text-center shadow-xs">
              <div className="text-[10px] uppercase font-bold text-slate-500">Composite Risk Score</div>
              <div className="text-3xl font-extrabold text-slate-900">{overallRiskScore} <span className="text-xs font-semibold text-slate-500">/ 100</span></div>
            </div>
          </div>

          {/* Freshness Index & Estimated Shelf-Life Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Freshness Card */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prototype Freshness Index</div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-1">
                    {freshnessIndex.score} <span className="text-xs font-semibold text-slate-500">/ 100</span>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-md text-xs font-bold border bg-emerald-50 text-emerald-700 border-emerald-200">
                  {freshnessIndex.rating}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden p-0.5 border border-slate-300">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                    style={{ width: `${freshnessIndex.score}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-semibold">
                  <span>0 (CRITICAL)</span>
                  <span>50 (FAIR)</span>
                  <span>100 (EXCELLENT)</span>
                </div>
              </div>
            </div>

            {/* Shelf-Life Card */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Estimated Shelf Life</div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-1">
                    {estimatedShelfLife.remainingDays} <span className="text-xs font-semibold text-slate-500">Days</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-amber-800 font-bold bg-amber-50 px-2.5 py-1 rounded border border-amber-200">
                    NON-GUARANTEED ESTIMATE
                  </span>
                  <div className="text-xs text-slate-500 font-semibold mt-1">
                    Range: {estimatedShelfLife.minDays} - {estimatedShelfLife.maxDays} days
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-600 bg-white p-3 rounded-lg border border-slate-200 font-medium leading-relaxed">
                {estimatedShelfLife.disclaimer}
              </div>
            </div>
          </div>

          {/* Component Risk Breakdown (0-100) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                Multi-Modal Component Risk Breakdown
              </h4>
              <span className="text-xs text-slate-500 font-medium">Sum of Weighted Signals + Cross-Interactions</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Sensor Risk Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🌡️</span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">Sensor Risk</div>
                      <div className="text-[10px] text-slate-500 font-semibold">Weight: 40%</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold border bg-white text-slate-800 border-slate-200">
                    {componentRisks.sensorRisk.score} / 100
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600"
                    style={{ width: `${componentRisks.sensorRisk.score}%` }}
                  ></div>
                </div>
                <div className="text-xs text-slate-600 font-semibold bg-white p-2 rounded-lg border border-slate-200">
                  Rating: <span className="font-bold text-slate-900">{componentRisks.sensorRisk.rating}</span> | Conf: {(componentRisks.sensorRisk.confidence * 100).toFixed(0)}%
                </div>
              </div>

              {/* Route Risk Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🚛</span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">Route Risk</div>
                      <div className="text-[10px] text-slate-500 font-semibold">Weight: 25%</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold border bg-white text-slate-800 border-slate-200">
                    {componentRisks.routeRisk.score} / 100
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600"
                    style={{ width: `${componentRisks.routeRisk.score}%` }}
                  ></div>
                </div>
                <div className="text-xs text-slate-600 font-semibold bg-white p-2 rounded-lg border border-slate-200">
                  Rating: <span className="font-bold text-slate-900">{componentRisks.routeRisk.rating}</span> | Conf: {(componentRisks.routeRisk.confidence * 100).toFixed(0)}%
                </div>
              </div>

              {/* Visual Risk Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">📷</span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">Visual Risk</div>
                      <div className="text-[10px] text-slate-500 font-semibold">Weight: 35%</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold border bg-white text-slate-800 border-slate-200">
                    {componentRisks.visualRisk.score} / 100
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600"
                    style={{ width: `${componentRisks.visualRisk.score}%` }}
                  ></div>
                </div>
                <div className="text-xs text-slate-600 font-semibold bg-white p-2 rounded-lg border border-slate-200">
                  Rating: <span className="font-bold text-slate-900">{componentRisks.visualRisk.rating}</span> | Conf: {(componentRisks.visualRisk.confidence * 100).toFixed(0)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EVIDENCE & EXPLAINABILITY */}
      {activeTab === "EVIDENCE" && explanation && (
        <div className="space-y-6">
          {/* Action Summary */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
              SYNTHESIZED EXPLANATION
            </span>
            <h4 className="text-xl font-extrabold text-slate-900 tracking-tight">{explanation.summaryText}</h4>
            <div className="text-xs text-slate-800 bg-white p-3 rounded-lg border border-slate-200 font-semibold">
              💡 Actionable Driver: {explanation.actionableDriver}
            </div>
          </div>

          {/* Primary Action Recommendation */}
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-start gap-3">
            <div className="text-xl">📋</div>
            <div>
              <div className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider">
                Recommended Operator Action
              </div>
              <div className="text-sm font-bold text-emerald-900 mt-0.5">
                {explanation.recommendation}
              </div>
            </div>
          </div>

          {/* Evidence Drilldown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <h5 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span>📌</span> Primary Actionable Drivers
              </h5>
              <ul className="space-y-2">
                {explanation.primaryDrivers?.map((driver, i) => (
                  <li key={i} className="text-xs text-slate-800 font-semibold bg-white p-2.5 rounded-lg border border-slate-200 flex items-center gap-2">
                    <span className="text-blue-600 font-bold">•</span> {driver}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <h5 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span>🔎</span> Multi-Modal Findings Log
              </h5>
              <ul className="space-y-2">
                {explanation.evidenceStatements?.map((stmt, i) => (
                  <li key={i} className="text-xs text-slate-800 font-semibold bg-white p-2.5 rounded-lg border border-slate-200 flex items-center gap-2">
                    <span className="text-blue-600 font-bold">✓</span> {stmt}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DECISION TRACE INSPECTOR */}
      {activeTab === "TRACE" && decisionTrace && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Decision Trace Log</h4>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">Machine-readable execution trace for auditability</p>
            </div>
            <button
              onClick={() => setShowTraceJson(!showTraceJson)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-xs"
            >
              {showTraceJson ? "Show Formatted Step View" : "View Raw JSON"}
            </button>
          </div>

          {showTraceJson ? (
            <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs overflow-x-auto max-h-96 border border-slate-800 font-mono">
              {JSON.stringify(decisionTrace, null, 2)}
            </pre>
          ) : (
            <div className="space-y-3">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs font-semibold">
                <div className="flex justify-between border-b pb-2 border-slate-200">
                  <span className="text-slate-500">Evaluation Timestamp:</span>
                  <span className="font-bold text-slate-900">{decisionTrace.evaluationTimestamp}</span>
                </div>
                <div className="flex justify-between border-b pb-2 border-slate-200">
                  <span className="text-slate-500">Batch ID:</span>
                  <span className="font-bold text-slate-900">{decisionTrace.batchId}</span>
                </div>
                <div className="flex justify-between border-b pb-2 border-slate-200">
                  <span className="text-slate-500">Fusion Base Weights:</span>
                  <span className="font-bold text-slate-900">Sensor: 0.40 | Route: 0.25 | Vision: 0.35</span>
                </div>
                <div className="flex justify-between border-b pb-2 border-slate-200">
                  <span className="text-slate-500">Final Risk Score:</span>
                  <span className="font-bold text-rose-600">{decisionTrace.finalRiskScore} / 100</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: DIGITAL PASSPORT SUMMARY */}
      {activeTab === "PASSPORT" && passportSummary && (
        <div className="space-y-4">
          <div className="bg-slate-50 p-5 rounded-xl space-y-2 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                STEP 8 PASSPORT READY
              </span>
              <span className="text-xs bg-white px-2.5 py-1 rounded text-slate-800 border border-slate-200 font-bold">
                Schema: v1.0.0
              </span>
            </div>
            <h4 className="text-lg font-extrabold text-slate-900">Standardized Digital Product Passport Summary</h4>
            <p className="text-xs text-slate-500 font-medium">
              Export format prepared for Step 8 QR Code and Consumer Portal integration.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-3">
            <div className="grid grid-cols-2 gap-4 border-b pb-3 border-slate-200">
              <div>
                <span className="text-slate-500 text-[10px] font-bold block">BATCH CODE</span>
                <span className="font-bold text-slate-900">{passportSummary.batchId}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] font-bold block">PRODUCE ITEM</span>
                <span className="font-bold text-slate-900">{passportSummary.produceType}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] font-bold block">ORIGIN NODE</span>
                <span className="font-bold text-slate-900">{passportSummary.originNode}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] font-bold block">VERIFIED FRESHNESS</span>
                <span className="font-bold text-emerald-600">{passportSummary.freshnessIndex} / 100 ({passportSummary.freshnessRating})</span>
              </div>
            </div>

            <div>
              <span className="text-slate-500 text-[10px] font-bold block mb-1">STAKEHOLDER RECOMMENDATION</span>
              <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs text-slate-800 font-semibold leading-relaxed">
                {passportSummary.summaryStatement}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
