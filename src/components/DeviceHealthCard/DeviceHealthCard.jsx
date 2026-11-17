import { useTelemetry } from "../../context/TelemetryContext";

function DeviceHealthCard({ nodeId = "TF-NODE-01" }) {
  const { nodes, latestTelemetryMap, selectedNodeId, setSelectedNodeId } = useTelemetry();

  const node = nodes.find((n) => n.nodeId === nodeId) || {
    nodeId,
    name: `Smart Node ${nodeId}`,
    status: "OFFLINE",
    firmwareVersion: "0.1.0"
  };

  const isSelected = selectedNodeId === nodeId;
  const latestTel = latestTelemetryMap[nodeId] || node.latestTelemetry || {};
  const isHardware = String(node.source || latestTel.source).toLowerCase() === "hardware";
  const battery = node.batteryPercent ?? latestTel.device?.batteryPercent ?? null;
  const signal = node.signalStrengthDbm ?? latestTel.device?.signalStrengthDbm ?? null;
  const firmware = node.firmwareVersion || latestTel.device?.firmwareVersion || "0.1.0";
  const lastSeen = node.lastSeen ? new Date(node.lastSeen).toLocaleTimeString() : "Never";

  // Calculate healthy sensor count
  const sensors = node.sensorAvailability || {};
  const sensorKeys = Object.keys(sensors);
  const healthyCount = sensorKeys.filter((k) => sensors[k] === "OK").length;
  const totalSensors = sensorKeys.length > 0 ? sensorKeys.length : 5;

  const getStatusBadge = (status) => {
    switch (status) {
      case "ONLINE":
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">● ONLINE</span>;
      case "SIMULATED":
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">● SIMULATED</span>;
      case "STALE":
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">● STALE</span>;
      case "ERROR":
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">● ERROR</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">● OFFLINE</span>;
    }
  };

  return (
    <div
      className={`bg-white rounded-2xl p-5 border shadow-xs transition-all duration-200 relative overflow-hidden ${
        isSelected ? "ring-2 ring-blue-500 border-blue-500" : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md border border-blue-200">
              {node.nodeId}
            </span>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-md border ${
              isHardware ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-700 border-slate-200"
            }`}>
              {isHardware ? "📡 HARDWARE" : "SIMULATED"}
            </span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 mt-2.5">
            {node.name || `TraceFresh Node ${nodeId}`}
          </h3>
        </div>

        <div className="flex flex-col items-end gap-2">
          {getStatusBadge(node.status)}
          <button
            onClick={() => setSelectedNodeId(nodeId)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isSelected ? "bg-blue-600 text-white shadow-xs" : "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200"
            }`}
          >
            {isSelected ? "✓ Active Node" : "Select Node"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4 relative z-10">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <p className="text-[10px] font-bold uppercase text-slate-400">Last Sync</p>
          <p className="text-sm font-bold text-slate-900 mt-1">{lastSeen}</p>
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <p className="text-[10px] font-bold uppercase text-slate-400">Firmware</p>
          <p className="text-sm font-bold text-slate-900 mt-1">{firmware}</p>
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <p className="text-[10px] font-bold uppercase text-slate-400">Wi-Fi RSSI</p>
          <p className="text-sm font-bold text-blue-600 mt-1">
            {signal != null ? `${signal} dBm` : "N/A"}
          </p>
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
          <p className="text-[10px] font-bold uppercase text-slate-400">Battery</p>
          <p className="text-sm font-bold text-emerald-600 mt-1">
            {battery != null ? `${battery}%` : "N/A"}
          </p>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs relative z-10">
        <div className="flex items-center gap-2 font-medium">
          <span className="text-slate-600 font-bold">Sensors:</span>
          <span className="font-extrabold text-blue-600">{healthyCount} / {totalSensors} Healthy</span>
        </div>
        <div>
          <span className="text-slate-400 font-semibold">Shipment: </span>
          <span className="font-extrabold text-slate-800">{node.assignedShipmentId || "SHIP-APL-110"}</span>
        </div>
      </div>
    </div>
  );
}

export default DeviceHealthCard;