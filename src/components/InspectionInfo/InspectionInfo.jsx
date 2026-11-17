import { useMonitoringBatch } from "../../context/MonitoringBatchContext";

function InspectionInfo() {
  const { activeBatch } = useMonitoringBatch();

  if (!activeBatch) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs">
        <h2 className="text-xl font-extrabold text-[#0F172A] mb-2 tracking-tight">Inspection Summary</h2>
        <p className="text-[#64748B] text-xs font-semibold">No inspection summary available yet.</p>
      </div>
    );
  }

  const assessment = activeBatch.latestAssessment || {};
  const trace = activeBatch.traceability || {};

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs space-y-4">
      <h2 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
        Inspection Summary
      </h2>

      <div className="space-y-2.5 text-xs font-semibold text-[#0F172A]">
        <div className="flex justify-between py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B]">Batch ID</span>
          <span className="font-extrabold text-[#2563EB]">{activeBatch.batchId}</span>
        </div>

        <div className="flex justify-between py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B]">Fruit</span>
          <span className="font-extrabold capitalize">
            {activeBatch.fruitType || "--"}
          </span>
        </div>

        <div className="flex justify-between py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B]">Condition</span>
          <span className="text-[#2563EB] font-extrabold">
            {assessment.status || "--"}
          </span>
        </div>

        <div className="flex justify-between py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B]">Inspection Time</span>
          <span className="text-[#64748B]">
            {trace.lastScanTime
              ? new Date(trace.lastScanTime).toLocaleString()
              : "--"}
          </span>
        </div>

        <div className="flex justify-between py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B]">Node</span>
          <span className="font-extrabold">{trace.node || activeBatch.location || "--"}</span>
        </div>

        <div className="flex justify-between py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B]">Lot ID</span>
          <span>{trace.lotId || "--"}</span>
        </div>

        <div className="flex justify-between py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B]">Shipment ID</span>
          <span>{trace.shipmentId || "--"}</span>
        </div>

        <div className="flex justify-between py-1.5 border-b border-[#E8EEE7]">
          <span className="text-[#64748B]">Packed Date</span>
          <span>{trace.packedDate || "--"}</span>
        </div>

        <div className="flex justify-between py-1.5">
          <span className="text-[#64748B]">Model Version</span>
          <span className="font-extrabold text-[#2563EB]">TraceFresh AI v1.0</span>
        </div>
      </div>
    </div>
  );
}

export default InspectionInfo;