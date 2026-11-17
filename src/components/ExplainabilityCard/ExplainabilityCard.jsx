import { useMonitoringBatch } from "../../context/MonitoringBatchContext";

function ExplainabilityCard() {
  const { activeBatch } = useMonitoringBatch();

  if (!activeBatch) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F172A] mb-2">AI Explanation</h2>
        <p className="text-xs text-[#64748B] font-medium">No explainability data available yet.</p>
      </div>
    );
  }

  const assessment = activeBatch.latestAssessment || {};
  const reasons = assessment.reasons || [];

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
      <h2 className="text-xl font-extrabold text-[#0F172A] mb-1">AI Decision Explanation</h2>

      <p className="text-xs text-[#64748B] font-medium mb-4">
        Why TraceFresh AI assigned the current freshness classification.
      </p>

      {assessment.qualityAdvisory && (
        <div className="mb-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-1">Quality Advisory</p>
          <p className="text-sm font-semibold text-[#0F172A]">{assessment.qualityAdvisory}</p>
        </div>
      )}

      <div className="space-y-2 text-xs font-bold text-[#2563EB]">
        {reasons.length > 0 ? (
          reasons.map((reason, index) => (
            <p key={index} className="p-2 rounded-lg bg-[#EFF6FF] border border-[#2563EB]/20">✓ {reason}</p>
          ))
        ) : (
          <p className="text-[#64748B] font-medium">No reason codes available.</p>
        )}
      </div>
    </div>
  );
}

export default ExplainabilityCard;