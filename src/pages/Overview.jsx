import SectionCard from "../components/SectionCard/SectionCard";
import MetricCard from "../components/MetricCard/MetricCard";
import AlertCenter from "../components/AlertCenter/AlertCenter";
import SystemHealth from "../components/SystemHealth/SystemHealth";
import FruitCard from "../components/FruitCard/FruitCard";
import PredictionCard from "../components/PredictionCard/PredictionCard";
import { useSensorData } from "../context/SensorContext";
import {
  Activity,
  Cpu,
  PackageCheck,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Zap,
  Clock,
  CheckCircle,
  BarChart2,
  TrendingUp,
  Radio
} from "lucide-react";

function Overview() {
  const { sensorData } = useSensorData();
  const inspection = sensorData.inspection;

  const currentCrop = inspection?.fruitName || "Gala Apples";
  const currentBatchId = inspection?.capture?.batch_id || inspection?.batchId || sensorData.batchId || "TF-APP-992";
  const confidenceVal = Number(inspection?.confidence ?? 96.4).toFixed(1);
  const healthScore = Math.round(inspection?.fusedFreshness || sensorData.healthScore || 94);
  const isFresh = sensorData.status !== "UNSAFE" && healthScore >= 68 && (!inspection?.prediction?.toLowerCase().includes("rotten"));
  const conditionText = inspection?.grade || inspection?.condition || (isFresh ? "Fresh Grade A" : "Spoilage Warning");
  const conditionSub = inspection?.conditionSub || (isFresh ? "Zero Spoilage Detected" : "Elevated Risk Detected");
  return (
    <div className="space-y-6 max-w-[1500px] mx-auto">
      {/* Executive Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-700 to-violet-700 text-white p-6 sm:p-8 shadow-xl shadow-blue-600/20 border border-blue-500/20">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-violet-500/15 to-transparent pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-blue-100 border border-white/20 text-xs font-mono font-bold uppercase tracking-wider">
              <Sparkles size={14} className="text-blue-200 animate-spin" /> AI Operational Intelligence
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Produce Freshness & Telemetry Operations
            </h1>
            <p className="text-sm text-blue-100 font-normal leading-relaxed">
              Real-time multi-modal AI fusion engine monitoring 48 active produce batches across cold chain routes. Overall fleet freshness index stands at optimal 98.2%.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="bg-white/15 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/15 text-center">
              <div className="text-2xl font-black font-mono text-white">98.2%</div>
              <div className="text-[10px] text-blue-100 uppercase font-mono font-semibold">Freshness Score</div>
            </div>
            <div className="bg-white/15 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/15 text-center">
              <div className="text-2xl font-black font-mono text-violet-200">48</div>
              <div className="text-[10px] text-blue-100 uppercase font-mono font-semibold">Batches Active</div>
            </div>
          </div>
        </div>
      </div>

      {/* Executive KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <MetricCard
          title="PLATFORM HEALTH"
          value="98"
          unit="%"
          trend="↑ 2.4%"
          subtitle="from last period"
          icon={Activity}
          color="emerald"
        />

        <MetricCard
          title="ACTIVE SMART NODES"
          value="9"
          subtitle="All nodes operational"
          icon={Cpu}
          color="blue"
        />

        <MetricCard
          title="MONITORED BATCHES"
          value="48"
          trend="+6"
          subtitle="this week"
          icon={PackageCheck}
          color="blue"
        />

        <MetricCard
          title="OPEN ALERTS"
          value="2"
          subtitle="Requires attention"
          icon={AlertTriangle}
          color="rose"
        />
      </div>

      {/* System Live Operational Status Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse flex-shrink-0"></div>
          <div>
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">
              SYSTEM STATUS MATRIX
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5">
              All core sensor telemetry bridges, optical inference ML, and AI decision models operating normally.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
            <Radio size={12} className="animate-pulse text-emerald-500" /> ONLINE
          </span>
          <span className="text-[11px] font-mono text-slate-400 hidden md:inline">
            Synced: 23:58 UTC
          </span>
        </div>
      </div>

      {/* Latest Inspection Diagnostic Snapshot */}
      <SectionCard
        title="Latest Freshness Inspection Summary"
        subtitle="Real-time optical camera & thermal freshness diagnostic snapshot"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400">PRODUCE CROP</div>
            <div className="text-xl font-black text-slate-900 mt-1 capitalize">{currentCrop}</div>
            <div className="text-xs text-slate-500 mt-1">Batch #{currentBatchId}</div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400">CONDITION DIAGNOSTIC</div>
            <div className={`text-xl font-extrabold ${isFresh ? 'text-emerald-600' : 'text-rose-600'} mt-1 flex items-center gap-2`}>
              <span>{conditionText}</span>
              <span className={`w-2.5 h-2.5 rounded-full ${isFresh ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`}></span>
            </div>
            <div className="text-xs text-slate-500 mt-1">{conditionSub}</div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400">MODEL CONFIDENCE</div>
            <div className="text-xl font-black text-slate-900 mt-1">{confidenceVal}%</div>
            <div className="text-xs text-emerald-600 mt-1 font-semibold">High Edge Accuracy</div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400">HEALTH INDEX</div>
            <div className="text-xl font-black text-slate-900 mt-1">
              {healthScore} <span className="text-xs text-slate-400 font-normal">/ 100</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full mt-2.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full"
                style={{ width: `${Math.min(100, Math.max(5, healthScore))}%` }}
              ></div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Live Camera Feed & AI Prediction Diagnostic Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FruitCard />
        <PredictionCard />
      </div>

      {/* Supply Chain Risk Heat Matrix */}
      <SectionCard
        title="Supply Chain Risk Distribution"
        subtitle="Current produce batch breakdown across active logistics nodes"
      >
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider border-b border-slate-200">
                <th className="py-3.5 px-5">Risk Classification</th>
                <th className="py-3.5 px-5 text-center">Batch Count</th>
                <th className="py-3.5 px-5 text-center">Percentage</th>
                <th className="py-3.5 px-5 text-center">Operational Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="py-4 px-5 font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  Safe Range (Optimal)
                </td>
                <td className="py-4 px-5 text-center font-bold font-mono text-emerald-600">42</td>
                <td className="py-4 px-5 text-center font-mono text-xs text-slate-500">87.5%</td>
                <td className="py-4 px-5 text-center">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
                    Optimal
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="py-4 px-5 font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  Warning Threshold
                </td>
                <td className="py-4 px-5 text-center font-bold font-mono text-amber-600">5</td>
                <td className="py-4 px-5 text-center font-mono text-xs text-slate-500">10.4%</td>
                <td className="py-4 px-5 text-center">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-200">
                    Action Required
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="py-4 px-5 font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  Critical Spoilage Alert
                </td>
                <td className="py-4 px-5 text-center font-bold font-mono text-rose-600">1</td>
                <td className="py-4 px-5 text-center font-mono text-xs text-slate-500">2.1%</td>
                <td className="py-4 px-5 text-center">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200">
                    Quarantine
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Operations Layer Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <AlertCenter />
        <SystemHealth />
      </div>

      {/* Fleet Performance Summary */}
      <SectionCard title="Fleet & Edge Inferencing Performance" subtitle="Daily system telemetry & ML model speed metrics">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard
            title="SCANS REGISTERED TODAY"
            value="124"
            subtitle="scans completed"
            icon={BarChart2}
            color="blue"
          />

          <MetricCard
            title="PREDICTION ACCURACY"
            value="98.2"
            unit="%"
            trend="↑ 0.4%"
            subtitle="model accuracy"
            icon={TrendingUp}
            color="emerald"
          />

          <MetricCard
            title="AVG INFERENCE LATENCY"
            value="1.8"
            unit="sec"
            subtitle="edge speed"
            icon={Zap}
            color="blue"
          />
        </div>
      </SectionCard>
    </div>
  );
}

export default Overview;