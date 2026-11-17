import { useMonitoringBatch } from "../../context/MonitoringBatchContext";

function StatusCard() {
  const { activeBatch } = useMonitoringBatch();

  if (!activeBatch) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <h2 className="text-xl font-extrabold text-[#0F172A] mb-4 tracking-tight">Current System Status</h2>
        <p className="text-[#64748B] text-xs font-medium">No active batch selected.</p>
      </div>
    );
  }

  const assessment = activeBatch.latestAssessment || {};
  const status = assessment.status || "N/A";
  const riskLevel = assessment.riskLevel || "N/A";
  const suspicious = assessment.suspiciousQualityFlag;
  const lastUpdated =
    activeBatch.traceability?.lastScanTime || activeBatch.lastUpdated;

  const statusBadgeStyle =
    status === "VERIFIED FRESH"
      ? "bg-[#EFF6FF] text-[#2563EB] border border-[#2563EB]/30"
      : status === "MONITOR"
      ? "bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/30"
      : "bg-[#FEE2E2] text-[#991B1B] border border-[#DC2626]/30";

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm space-y-4 relative overflow-hidden">
      <h2 className="text-xl font-extrabold text-[#0F172A] tracking-tight">Current Batch Status</h2>

      <div className={`rounded-xl p-4 ${statusBadgeStyle}`}>
        <div className="text-xs uppercase tracking-wider font-bold opacity-80">Overall Batch Status</div>
        <div className="text-2xl font-extrabold tracking-tight mt-0.5">{status}</div>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex justify-between items-center py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B] font-semibold">Risk Level</span>
          <span className="font-bold text-[#0F172A]">{riskLevel}</span>
        </div>

        <div className="flex justify-between items-center py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B] font-semibold">Freshness Score</span>
          <span className="font-extrabold text-[#2563EB] text-sm">
            {assessment.freshnessScore ?? "N/A"}
          </span>
        </div>

        <div className="flex justify-between items-center py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B] font-semibold">Spoilage Risk</span>
          <span className="font-bold text-[#D97706] text-sm">
            {assessment.spoilageRisk ?? "N/A"}%
          </span>
        </div>

        <div className="flex justify-between items-center py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B] font-semibold">Suspicious Pattern</span>
          <span
            className={
              suspicious ? "text-[#DC2626] font-bold" : "text-[#2563EB] font-bold"
            }
          >
            {suspicious ? "Flagged" : "Not Detected"}
          </span>
        </div>

        <div className="flex justify-between items-center py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B] font-semibold">Storage Condition</span>
          <span className="font-bold text-[#0F172A]">
            {activeBatch.latestSensors?.storageCondition || "--"}
          </span>
        </div>

        <div className="flex justify-between items-center py-1.5">
          <span className="text-[#64748B] font-semibold">Last Update</span>
          <span className="font-medium text-[#64748B]">
            {lastUpdated ? new Date(lastUpdated).toLocaleString() : "--"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default StatusCard;