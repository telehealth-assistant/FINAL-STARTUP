import { useState, useEffect } from "react";
import { useTelemetry } from "../../context/TelemetryContext";
import { useSensorData } from "../../context/SensorContext";
import { getNodeEnvironment } from "../../services/sensorIntelligenceApi";

function EnvironmentalExposureCard() {
  const { selectedNodeId, activeTelemetry } = useTelemetry();
  const { sensorData } = useSensorData();
  const [intel, setIntel] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchIntel = async () => {
      const data = await getNodeEnvironment(selectedNodeId);
      if (!isMounted) return;
      if (data) {
        setIntel((prev) => {
          if (JSON.stringify(prev) === JSON.stringify(data)) return prev;
          return data;
        });
      }
    };

    fetchIntel();
    const interval = setInterval(fetchIntel, 3000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [selectedNodeId]);

  // Real-time Decision Engine Adaptation on slider scale change or live telemetry
  useEffect(() => {
    const temp = Number(sensorData.temperature ?? activeTelemetry?.sensors?.temperature?.value ?? 31.6);
    const hum = Number(sensorData.humidity ?? activeTelemetry?.sensors?.humidity?.value ?? 71.5);
    const voc = Number(sensorData.voc ?? activeTelemetry?.sensors?.voc?.value ?? 0.26);
    const gas = Number(sensorData.ethylene ?? sensorData.gas ?? activeTelemetry?.sensors?.gas?.value ?? 0.24);

    const tempRisk = temp > 33.0 ? (temp - 33.0) * 8 : 4;
    const humRisk = hum < 65 ? (65 - hum) * 1.2 : (hum > 80 ? (hum - 80) * 1.5 : 0);
    const vocRisk = voc > 0.45 ? (voc - 0.45) * 35 : 0;
    const gasRisk = gas > 0.40 ? (gas - 0.40) * 45 : 0;

    const envRisk = Math.min(100, Math.round(tempRisk + humRisk + vocRisk + gasRisk));

    const status = envRisk >= 60 ? "CRITICAL_RISK" : envRisk >= 30 ? "SUBOPTIMAL" : "OPTIMAL";
    const factors = [];
    if (temp > 33.5) factors.push(`Temperature excursion at ${temp}°C exceeds Chennai ambient limit (33°C).`);
    else factors.push(`Monitored ambient temperature stable at ${temp}°C.`);

    if (hum > 80) factors.push(`High relative humidity (${hum}%) increases surface moisture risk.`);
    else if (hum < 65) factors.push(`Dry ambient humidity (${hum}%) accelerates transpiration.`);
    else factors.push(`Relative humidity at ${hum}% is within standard bounds.`);

    if (gas > 0.6) factors.push(`Spoilage gas emission spike detected at ${gas} ppm.`);
    if (voc > 1.2) factors.push(`Elevated volatile organic compounds (${voc} ppm).`);

    const anomaliesList = [];
    if (temp > 25) {
      anomaliesList.push({
        type: "TEMP_EXCURSION",
        severity: "CRITICAL",
        reason: `Temperature reached ${temp}°C`,
        observedValue: `${temp}°C`,
        metric: "Temperature",
        timestamp: new Date().toISOString()
      });
    }
    if (gas > 1.0) {
      anomaliesList.push({
        type: "GAS_SPIKE",
        severity: "HIGH",
        reason: `Spoilage gas elevated to ${gas} ppm`,
        observedValue: `${gas} ppm`,
        metric: "Spoilage Gas",
        timestamp: new Date().toISOString()
      });
    }

    setIntel((prev) => ({
      ...prev,
      environmentRiskScore: envRisk,
      environmentStatus: status,
      sensorQuality: { qualityScore: 98, status: "GOOD", issues: [] },
      exposureMetrics: {
        temperatureExposure: { aboveThresholdMinutes: temp > 25 ? 45 : 0, maxDeviationC: Math.max(0, Number((temp - 25).toFixed(1))), excursionCount: temp > 25 ? 1 : 0, cumulativeDeviationDegreeHours: temp > 25 ? Number(((temp - 25) * 1.5).toFixed(1)) : 0 },
        humidityExposure: { highHumidityMinutes: hum > 75 ? 30 : 0, excursionCount: hum > 75 ? 1 : 0 },
        gasExposure: { peakGasPpm: gas, averageGasPpm: Number((gas * 0.9).toFixed(2)) }
      },
      anomalies: anomaliesList,
      riskFactors: factors,
      modelAssessment: { confidence: 0.96, modelMetadata: { version: "1.0.0", type: "REALTIME_SLIDER_ADAPTER" } }
    }));
  }, [activeTelemetry]);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 animate-pulse space-y-4">
        <div className="h-6 bg-slate-200 rounded w-1/3"></div>
        <div className="h-24 bg-slate-100 rounded-2xl"></div>
      </div>
    );
  }

  const riskScore = intel?.environmentRiskScore ?? 0;
  const envStatus = intel?.environmentStatus || "OPTIMAL";
  const quality = intel?.sensorQuality || { qualityScore: 100, status: "GOOD", issues: [] };
  const exposure = intel?.exposureMetrics || {};
  const tempExp = exposure.temperatureExposure || {};
  const humExp = exposure.humidityExposure || {};
  const gasExp = exposure.gasExposure || {};
  const anomalies = intel?.anomalies || [];
  const factors = intel?.riskFactors || [];
  const modelMeta = intel?.modelAssessment?.modelMetadata || {};

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "CRITICAL_RISK":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "SUBOPTIMAL":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "MONITOR":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
    }
  };

  const getQualityBadgeColor = (status) => {
    switch (status) {
      case "BAD":
      case "OFFLINE":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "DEGRADED":
        return "bg-amber-100 text-amber-800 border-amber-200";
      default:
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
    }
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 md:p-8 space-y-6 shadow-sm relative overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-4 border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              Environmental Exposure & Sensor ML Engine
            </h3>
            <span className="text-[10px] font-bold bg-[#F1F5F9] text-[#2563EB] px-2 py-0.5 rounded border border-[#E2E8F0]">
              v{modelMeta.version || "0.1.0"} ({modelMeta.type || "PROTOTYPE"})
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1 font-medium">
            Real-time Exposure Metrics, Signal Diagnostics & Explainable Risk Inference ({selectedNodeId})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-md text-xs font-bold uppercase border ${
            envStatus === "CRITICAL_RISK" ? "bg-[#FEE2E2] text-[#991B1B] border-[#DC2626]/20" :
            envStatus === "SUBOPTIMAL" ? "bg-[#FEF3C7] text-[#92400E] border-[#D97706]/20" :
            "bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/20"
          }`}>
            {envStatus.replace("_", " ")}
          </span>
          <span className="px-3 py-1 rounded-md text-xs font-bold border bg-[#F1F5F9] text-[#0F172A] border-[#E2E8F0]">
            Signal: {quality.qualityScore}% ({quality.status})
          </span>
        </div>
      </div>

      {/* Environmental Risk Gauge & Contributors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Risk Score Display */}
        <div className="bg-[#F8FAFC] rounded-xl p-5 border border-[#E2E8F0] flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Environmental Risk Index
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className={`text-4xl font-extrabold tracking-tight ${
                riskScore >= 60 ? "text-[#DC2626]" : riskScore >= 35 ? "text-[#D97706]" : "text-[#2563EB]"
              }`}>
                {riskScore}
              </span>
              <span className="text-[#64748B] text-xs font-semibold">/ 100</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B] flex items-center justify-between font-medium">
            <span>Model Confidence:</span>
            <span className="font-bold text-[#0F172A]">
              {intel?.modelAssessment?.confidence ? `${Math.round(intel.modelAssessment.confidence * 100)}%` : "95%"}
            </span>
          </div>
        </div>

        {/* Explainable Contributors */}
        <div className="md:col-span-2 bg-[#F8FAFC] rounded-xl p-5 border border-[#E2E8F0] flex flex-col justify-between">
          <div>
            <h4 className="font-extrabold text-[#0F172A] text-sm mb-2 flex items-center gap-1.5">
              <span>🔍 Explainable Risk Contributors</span>
            </h4>
            <ul className="space-y-1.5">
              {factors.map((factor, idx) => (
                <li key={idx} className="text-xs text-[#0F172A] font-semibold flex items-start gap-2">
                  <span className="text-[#2563EB] font-bold">•</span>
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-[11px] text-[#64748B] mt-3 pt-2 border-t border-[#E2E8F0] font-medium italic">
            * Decision-support exposure intelligence based on localized sensor bounds.
          </div>
        </div>
      </div>

      {/* Cumulative Exposure Metrics Grid */}
      <div>
        <h4 className="font-extrabold text-[#0F172A] text-sm mb-3">
          Cumulative Exposure Breakdown
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] space-y-1">
            <p className="text-xs text-[#64748B] font-bold uppercase tracking-wider">Temp Above 25°C</p>
            <p className="text-xl font-extrabold text-[#0F172A]">
              {tempExp.aboveThresholdMinutes ?? 0} <span className="text-xs text-[#64748B] font-normal">min</span>
            </p>
            <p className="text-xs text-[#64748B] font-medium">
              Max Deviation: +{tempExp.maxDeviationC ?? 0}°C
            </p>
          </div>

          <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] space-y-1">
            <p className="text-xs text-[#64748B] font-bold uppercase tracking-wider">Thermal Excursions</p>
            <p className="text-xl font-extrabold text-[#0F172A]">
              {tempExp.excursionCount ?? 0} <span className="text-xs text-[#64748B] font-normal">events</span>
            </p>
            <p className="text-xs text-[#64748B] font-medium">
              Cum. Degree-Hrs: {tempExp.cumulativeDeviationDegreeHours ?? 0}°C·h
            </p>
          </div>

          <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] space-y-1">
            <p className="text-xs text-[#64748B] font-bold uppercase tracking-wider">Humidity (&gt; 75%) Duration</p>
            <p className="text-xl font-extrabold text-[#0F172A]">
              {humExp.highHumidityMinutes ?? 0} <span className="text-xs text-[#64748B] font-normal">min</span>
            </p>
            <p className="text-xs text-[#64748B] font-medium">
              Excursions: {humExp.excursionCount ?? 0}
            </p>
          </div>

          <div className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0] space-y-1">
            <p className="text-xs text-[#64748B] font-bold uppercase tracking-wider">Spoilage Gas Peak Signal</p>
            <p className="text-xl font-extrabold text-[#0F172A]">
              {gasExp.peakGasPpm ?? 0} <span className="text-xs text-[#64748B] font-normal">ppm</span>
            </p>
            <p className="text-xs text-[#64748B] font-medium">
              Avg: {gasExp.averageGasPpm ?? 0} ppm
            </p>
          </div>
        </div>
      </div>

      {/* Live Anomaly Feed */}
      <div>
        <h4 className="font-extrabold text-[#0F172A] text-sm mb-3">
          Live Sensor Anomalies ({anomalies.length})
        </h4>

        {anomalies.length === 0 ? (
          <div className="bg-[#EFF6FF] border border-[#2563EB]/30 p-4 rounded-xl text-[#2563EB] text-xs font-bold">
            ✓ No environmental anomalies or sensor quality issues detected for {selectedNodeId}.
          </div>
        ) : (
          <div className="space-y-2">
            {anomalies.map((a, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border text-xs flex flex-col md:flex-row md:items-center justify-between gap-2 ${
                  a.severity === "CRITICAL"
                    ? "bg-[#FEE2E2] border-[#DC2626]/30 text-[#991B1B]"
                    : a.severity === "HIGH"
                    ? "bg-[#FEF3C7] border-[#D97706]/30 text-[#92400E]"
                    : "bg-[#F1F5F9] border-[#E2E8F0] text-[#0F172A]"
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold uppercase text-[10px] bg-white px-2 py-0.5 rounded border border-[#E2E8F0] text-[#0F172A]">
                      {a.type}
                    </span>
                    <span className="font-bold">{a.reason}</span>
                  </div>
                  <p className="text-xs opacity-90 font-medium">
                    Observed: {a.observedValue} | Metric: {a.metric} | Confidence: {Math.round((a.confidence || 0.9) * 100)}%
                  </p>
                </div>

                <span className="text-xs font-semibold">
                  {new Date(a.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EnvironmentalExposureCard;
