import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getPublicVerification, getPublicDemoScenario } from "../services/qrPassportApi";

export default function PublicVerification() {
  const { publicToken } = useParams();
  const [passportData, setPassportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeDemo, setActiveDemo] = useState(null);
  const [activeDrawer, setActiveDrawer] = useState(null);

  const demoScenarios = [
    { id: "VERIFIED_GOOD", label: "🟢 Verified Optimal", desc: "Fresh produce pass" },
    { id: "VERIFIED_MONITOR", label: "🟡 In-Transit Monitor", desc: "Minor temp variance" },
    { id: "VERIFIED_ATTENTION", label: "🟠 Attention Advisory", desc: "Delay + exposure warning" },
    { id: "IN_TRANSIT", label: "🚛 Active Transit", desc: "Live monitoring en route" },
    { id: "COMPLETED", label: "✅ Delivery Complete", desc: "Verified delivery" },
    { id: "REVOKED_QR", label: "⛔ Revoked QR", desc: "Deactivated token" },
    { id: "INVALID_QR", label: "❌ Invalid QR", desc: "Token not found" },
    { id: "INSUFFICIENT_DATA", label: "⏳ Pending Data", desc: "Awaiting telemetry" }
  ];

  useEffect(() => {
    if (publicToken) {
      loadPublicPassport(publicToken);
    } else {
      loadDemoScenario("VERIFIED_GOOD");
    }
  }, [publicToken]);

  const loadPublicPassport = async (token) => {
    setLoading(true);
    try {
      const data = await getPublicVerification(token);
      setPassportData(data);
    } catch (err) {
      console.error("Failed to load public verification:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadDemoScenario = async (scenarioId) => {
    setActiveDemo(scenarioId);
    setLoading(true);
    try {
      const data = await getPublicDemoScenario(scenarioId);
      setPassportData(data);
    } catch (err) {
      console.error("Failed to load demo scenario:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6">
        <div className="text-center space-y-4 max-w-sm w-full">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <h2 className="text-lg font-extrabold text-slate-900">Verifying Product Passport</h2>
          <p className="text-xs text-slate-500 font-mono">Querying TraceFresh Trust Protocol Registry...</p>
        </div>
      </div>
    );
  }

  const {
    verified,
    verificationStatus,
    publicToken: token,
    title,
    message,
    product,
    journey,
    environmentSummary,
    inspectionSummary,
    conditionIndicator,
    timeline,
    trustEvidence,
    passportId,
    passportHash,
    lastUpdated
  } = passportData || {};

  const getStatusBadge = (status) => {
    switch (status) {
      case "VERIFIED":
      case "COMPLETED":
        return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: "✓", label: "VERIFIED AUTHENTIC BATCH" };
      case "IN_TRANSIT":
        return { bg: "bg-blue-50 text-blue-700 border-blue-200", icon: "🚛", label: "VERIFIED IN TRANSIT" };
      case "MONITOR":
        return { bg: "bg-amber-50 text-amber-700 border-amber-200", icon: "⚡", label: "CONDITION MONITORED" };
      case "ATTENTION_REQUIRED":
      case "ATTENTION":
        return { bg: "bg-orange-50 text-orange-700 border-orange-200", icon: "⚠️", label: "ATTENTION ADVISORY" };
      case "REVOKED":
        return { bg: "bg-rose-50 text-rose-700 border-rose-200", icon: "⛔", label: "QR CODE REVOKED" };
      case "INVALID":
        return { bg: "bg-slate-100 text-slate-700 border-slate-200", icon: "❌", label: "INVALID QR CODE" };
      default:
        return { bg: "bg-slate-100 text-slate-700 border-slate-200", icon: "ℹ️", label: status };
    }
  };

  const badge = getStatusBadge(verificationStatus);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Consumer Navigation Bar */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-50 px-4 py-3 shadow-xs">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🌿</span>
            <div>
              <h1 className="text-sm font-black text-slate-900 tracking-wide">TraceFresh</h1>
              <p className="text-[10px] text-blue-600 font-mono font-bold">Digital Product Passport</p>
            </div>
          </div>

          <Link
            to="/qrcode"
            className="text-xs text-blue-600 hover:bg-blue-50 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 font-bold transition-colors shadow-2xs"
          >
            Operator Portal →
          </Link>
        </div>
      </header>

      {/* Demo Evaluator Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-3xl mx-auto space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <span>🧪</span> CONSUMER VERIFICATION DEMO SCENARIOS
            </span>
            <span className="text-[10px] text-slate-400 font-mono font-bold">Test public scan responses</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
            {demoScenarios.map((sc) => (
              <button
                key={sc.id}
                onClick={() => loadDemoScenario(sc.id)}
                className={`p-2 rounded-lg text-left border transition-all cursor-pointer ${activeDemo === sc.id
                  ? "bg-blue-600 text-white font-bold border-blue-600 shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
              >
                <div className="text-[11px] truncate font-bold">{sc.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">

        {/* Verification Status Header */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black tracking-wider uppercase border ${badge.bg}`}>
              <span>{badge.icon}</span> {badge.label}
            </span>
            <span className="text-[11px] font-mono text-slate-600 font-bold bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 truncate">
              TOKEN: {token || publicToken || "TR-VER-89A7B3E1F4C2D0E5"}
            </span>
          </div>

          {/* Invalid / Revoked Banner */}
          {!verified ? (
            <div className="bg-rose-50 border border-rose-200 p-5 rounded-2xl space-y-2">
              <h3 className="text-lg font-bold text-rose-900">{title || "Verification Failed"}</h3>
              <p className="text-xs text-rose-800 leading-relaxed font-semibold">{message}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <span className="text-[10px] text-blue-600 uppercase tracking-widest font-bold">VERIFIED PRODUCE IDENTITY</span>
              <h2 className="text-3xl font-black text-slate-900">{product?.name || "Fresh Apples"}</h2>
              <div className="flex items-center gap-3 text-xs text-slate-600 font-mono flex-wrap font-bold">
                <span>Batch: <strong className="text-blue-600">{product?.batchCode}</strong></span>
                <span>•</span>
                <span>Commodity: <strong className="text-slate-900">{product?.commodity}</strong></span>
              </div>
            </div>
          )}
        </div>

        {/* If Verified, Display Passport Modules */}
        {verified && (
          <>
            {/* Condition & Freshness Indicator */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    TraceFresh Condition Indicator
                  </span>
                  <div className="text-3xl font-black text-slate-900 mt-1">
                    {conditionIndicator?.freshnessIndex} <span className="text-sm font-normal text-slate-400">/ 100</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {conditionIndicator?.rating}
                  </span>
                  <div className="text-xs font-mono text-slate-600 font-bold mt-1">
                    Est. Shelf Life: <strong className="text-emerald-600">{conditionIndicator?.estimatedShelfLifeDays} Days</strong>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden p-0.5 border border-slate-300">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                  style={{ width: `${conditionIndicator?.freshnessIndex}%` }}
                ></div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed font-semibold">
                💡 <span className="font-extrabold text-blue-600">Consumer Advisory:</span> {conditionIndicator?.advisoryText}
              </div>
            </div>

            {/* Journey & Origin Map Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <span>🗺️</span> Verified Journey & Origin
                </h3>
                <span className="text-[11px] font-mono bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded font-bold border border-blue-200">
                  {journey?.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase">Farm Origin</span>
                  <div className="text-sm font-black text-slate-900">{journey?.origin}</div>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase">Destination Hub</span>
                  <div className="text-sm font-black text-slate-900">{journey?.destination}</div>
                </div>
              </div>

              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 font-mono font-bold">
                📍 {journey?.transitSummary}
              </p>
            </div>

            {/* Environment & Visual Summaries Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Environment Summary */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 space-y-3 shadow-xs">
                <div className="flex items-center gap-2 text-blue-600 font-extrabold text-xs uppercase tracking-wider">
                  <span>🌡️</span> Storage Environment
                </div>
                <div className="text-sm font-black text-slate-900">{environmentSummary?.headline}</div>
                <div className="space-y-1.5 text-xs text-slate-700 font-mono bg-slate-50 p-3 rounded-xl border border-slate-200 font-bold">
                  <div>Temp: <span className="text-emerald-600">{environmentSummary?.temperatureRating}</span></div>
                  <div>Humidity: <span className="text-emerald-600">{environmentSummary?.humidityRating}</span></div>
                </div>
              </div>

              {/* Visual Inspection Summary */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 space-y-3 shadow-xs">
                <div className="flex items-center gap-2 text-blue-600 font-extrabold text-xs uppercase tracking-wider">
                  <span>📷</span> Visual Surface Inspection
                </div>
                <div className="text-sm font-black text-slate-900">{inspectionSummary?.headline}</div>
                <div className="space-y-1.5 text-xs text-slate-700 font-mono bg-slate-50 p-3 rounded-xl border border-slate-200 font-bold">
                  <div>Status: <span className="text-emerald-600">{inspectionSummary?.latestStatus}</span></div>
                  <div>Scans Completed: <span className="text-blue-600">{inspectionSummary?.inspectionsCompleted}</span></div>
                </div>
              </div>
            </div>

            {/* Simplified Journey Timeline */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4 shadow-xs">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <span>⏱️</span> Journey Timeline Log
              </h3>
              <div className="space-y-3">
                {timeline?.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {item.time}
                    </span>
                    <span className="text-xs text-slate-800 font-bold">{item.event}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Trust Evidence Drawers */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3 shadow-xs">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <span>🛡️</span> Trust & Verification Evidence
              </h3>

              <div className="space-y-2">
                {trustEvidence?.map((item, idx) => (
                  <div key={idx} className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      onClick={() => setActiveDrawer(activeDrawer === idx ? null : idx)}
                      className="w-full text-left p-3.5 text-xs font-bold text-slate-800 flex items-center justify-between hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-emerald-600 font-bold">✓</span> {item.claim}
                      </span>
                      <span className="text-slate-400">{activeDrawer === idx ? "▲" : "▼"}</span>
                    </button>
                    {activeDrawer === idx && (
                      <div className="p-3.5 border-t border-slate-200 text-xs text-slate-700 font-semibold leading-relaxed bg-white">
                        {item.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Verification Footer & Integrity Checksum */}
            <footer className="bg-white rounded-3xl p-5 border border-slate-200 text-center space-y-2 shadow-xs">
              <div className="text-[11px] font-mono text-slate-600 font-bold">
                Passport ID: <span className="text-blue-600">{passportId}</span>
              </div>
              <div className="text-[10px] font-mono text-slate-400 truncate max-w-full font-semibold">
                Data Integrity Hash: {passportHash}
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Verified by TraceFresh AI Trust Protocol • Last updated: {lastUpdated ? new Date(lastUpdated).toLocaleString() : "Just now"}
              </div>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}


