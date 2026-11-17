import { CheckCircle2 } from "lucide-react";
import PassportSectionHeader from "./PassportSectionHeader";

const ReasonCodesPanel = ({ reasons }) => {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-6">
      <PassportSectionHeader
        title="Why this status was assigned"
        subtitle="Key AI and environmental factors influencing the current quality status"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reasons.map((reason, index) => (
          <div
            key={index}
            className="flex items-start gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4"
          >
            <CheckCircle2 className="text-[#2563EB] mt-0.5 shrink-0" size={18} />
            <p className="text-[#0F172A] font-extrabold text-xs md:text-sm leading-relaxed">{reason}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReasonCodesPanel;