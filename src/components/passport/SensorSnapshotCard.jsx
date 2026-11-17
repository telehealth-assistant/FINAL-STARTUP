import PassportSectionHeader from "./PassportSectionHeader";

const SensorCard = ({ label, value, colorClass = "text-[#0F172A]" }) => {
  return (
    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
      <p className="text-[#64748B] text-xs font-extrabold uppercase tracking-wider">{label}</p>
      <p className={`text-2xl md:text-3xl font-extrabold mt-1 ${colorClass}`}>
        {value}
      </p>
    </div>
  );
};

const SensorSnapshotCard = ({ sensors }) => {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-6">
      <PassportSectionHeader
        title="Storage Condition Snapshot"
        subtitle="Environmental conditions captured during the latest quality assessment"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <SensorCard
          label="Temperature"
          value={`${sensors.temperature}°C`}
          colorClass="text-[#D97706]"
        />
        <SensorCard
          label="Humidity"
          value={`${sensors.humidity}%`}
          colorClass="text-[#2563EB]"
        />
        <SensorCard
          label="Gas / MQ135"
          value={sensors.mq135}
          colorClass="text-[#0F172A]"
        />
        <SensorCard
          label="Storage Status"
          value={sensors.storageCondition}
          colorClass="text-[#2563EB]"
        />
      </div>
    </div>
  );
};

export default SensorSnapshotCard;