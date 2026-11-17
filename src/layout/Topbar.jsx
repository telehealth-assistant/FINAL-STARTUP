import { useState, useEffect, useRef, useMemo } from "react";
import {
  Bell,
  Wifi,
  Clock3,
  CheckCheck,
  X,
  AlertTriangle,
  Info,
  Flame,
  ShieldCheck,
  User,
  LogOut,
  Search,
  Camera,
  Sparkles
} from "lucide-react";
import { useTelemetry } from "../context/TelemetryContext";
import { useSensorData } from "../context/SensorContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import FruitScanModal from "../components/monitoring/FruitScanModal";

function Topbar() {
  const { isLiveMode, toggleMode, selectedNodeId } = useTelemetry();
  const { sensorData } = useSensorData();
  const { user, role, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOpenAlerts, setIsOpenAlerts] = useState(false);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const dropdownRef = useRef(null);

  const [notifications, setNotifications] = useState([
    {
      id: "n-1",
      title: "Temperature Excursion Warning",
      message: "Node TF-NODE-01 reported 26.5\u00B0C thermal reading exceeding 25\u00B0C limit.",
      severity: "CRITICAL",
      timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
      read: false
    },
    {
      id: "n-2",
      title: "Spoilage Gas Emission Alert",
      message: "Ethylene / Spoilage gas reading at 1.45 ppm on shipment container A.",
      severity: "WARNING",
      timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      read: false
    },
    {
      id: "n-3",
      title: "Multi-Modal Fusion Verified",
      message: "AI Fusion Engine verified produce freshness index at 94/100.",
      severity: "INFO",
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      read: true
    }
  ]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (sensorData?.alerts && sensorData.alerts.length > 0) {
      const newAlerts = sensorData.alerts.map((alt, idx) => ({
        id: `sensor-alt-${idx}-${Date.now()}`,
        title: alt.title || "Sensor Anomaly Detected",
        message: alt.message || `Observed value ${alt.value} on ${alt.metric}`,
        severity: alt.severity || "WARNING",
        timestamp: new Date().toISOString(),
        read: false
      }));
      setNotifications((prev) => {
        const existingTitles = new Set(prev.map((n) => n.title));
        const filtered = newAlerts.filter((n) => !existingTitles.has(n.title));
        if (filtered.length === 0) return prev;
        return [...filtered, ...prev];
      });
    }
  }, [sensorData?.alerts]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpenAlerts(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const filteredNotifications = useMemo(() => {
    if (activeFilter === "ALL") return notifications;
    return notifications.filter((n) => n.severity === activeFilter);
  }, [notifications, activeFilter]);

  const markAllAsRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const dismissNotification = (id) => setNotifications((prev) => prev.filter((n) => n.id !== id));

  const simulateDemoAlert = () => {
    const demoAlerts = [
      {
        id: `demo-${Date.now()}`,
        title: "\u26A1 Scaled Temperature Excursion",
        message: `Node ${selectedNodeId} temperature scaled to 29.8\u00B0C \u2014 Decision Engine updated.`,
        severity: "CRITICAL",
        timestamp: new Date().toISOString(),
        read: false
      },
      {
        id: `demo-${Date.now()}`,
        title: "\uD83D\uDEA8 Ethylene Gas Spike Alert",
        message: `Node ${selectedNodeId} ethylene gas scaled to 3.2 ppm \u2014 Spoilage risk elevated.`,
        severity: "WARNING",
        timestamp: new Date().toISOString(),
        read: false
      }
    ];
    setNotifications((prev) => [demoAlerts[Math.floor(Math.random() * demoAlerts.length)], ...prev]);
  };

  const getSeverityIcon = (sev) => {
    switch (sev) {
      case "CRITICAL": return <Flame size={16} className="text-rose-500" />;
      case "WARNING": return <AlertTriangle size={16} className="text-amber-500" />;
      default: return <Info size={16} className="text-emerald-500" />;
    }
  };

  return (
    <>
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-40 shadow-xs">
        {/* Quick Search */}
        <div className="flex items-center gap-4 flex-1 max-w-md">
          <div className="relative w-full">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search batches, sensors, routes, QR IDs..."
              className="w-full pl-10 pr-4 py-1.5 text-xs bg-slate-100 border border-slate-200 focus:border-blue-500 focus:bg-white text-slate-900 placeholder:text-slate-400 rounded-xl outline-none transition-all"
            />
          </div>
        </div>

        {/* Right Header Navigation Controls */}
        <div className="flex items-center gap-3">
          
          {/* Prominent Fruit Scan AI Navbar Action Button */}
          <button
            onClick={() => setIsScanModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-500/20 transition-all cursor-pointer transform hover:-translate-y-0.5"
            title="Upload fruit photo and get freshness score combined with hardware telemetry"
          >
            <Camera size={15} />
            <span>Fruit Scan AI</span>
            <span className="hidden md:inline-block w-2 h-2 rounded-full bg-white animate-pulse"></span>
          </button>

          {/* Live Ticking Clock Counter */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-mono font-medium">
            <Clock3 size={15} className="text-emerald-600" />
            <span>{currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          </div>

          {/* Connection Status Button */}
          <button
            onClick={toggleMode}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              isLiveMode
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-100 text-slate-700 border-slate-200"
            }`}
            title="Toggle Live backend vs Demo mode"
          >
            <Wifi size={15} className="text-emerald-600" />
            <span className="hidden sm:inline">{isLiveMode ? "ONLINE" : "DEMO"}</span>
          </button>

          {/* Notification Bell Icon & Drawer */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsOpenAlerts(!isOpenAlerts)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-all cursor-pointer relative"
              aria-label="Toggle notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {isOpenAlerts && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden text-slate-900">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                  <div className="flex items-center gap-2">
                    <Bell size={17} className="text-emerald-600" />
                    <h3 className="font-bold text-sm text-slate-900">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-50 text-rose-600 rounded-full border border-rose-200">
                        {unreadCount} New
                      </span>
                    )}
                  </div>
                  <button onClick={() => setIsOpenAlerts(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition">
                    <X size={16} />
                  </button>
                </div>
                
                <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1 font-mono">
                    {["ALL", "CRITICAL", "WARNING"].map((f) => (
                      <button
                        key={f}
                        onClick={() => setActiveFilter(f)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                          activeFilter === f
                            ? "bg-blue-600 text-white shadow-xs"
                            : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <button onClick={markAllAsRead} className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer">
                    <CheckCheck size={13} /> Mark Read
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
                  {filteredNotifications.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                      <ShieldCheck size={28} className="text-slate-400" />
                      <span>No active alerts.</span>
                    </div>
                  ) : filteredNotifications.map((item) => (
                    <div key={item.id} className={`p-3 rounded-xl transition-all relative group ${item.read ? "opacity-60 bg-slate-50" : "bg-white border border-slate-200 shadow-xs"}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5">{getSeverityIcon(item.severity)}</div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{item.title}</span>
                              {!item.read && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 inline-block"></span>}
                            </div>
                            <p className="text-[11px] text-slate-600 mt-1 leading-snug">{item.message}</p>
                            <span className="text-[10px] text-slate-400 font-mono mt-1.5 block">{new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                          </div>
                        </div>
                        <button onClick={() => dismissNotification(item.id)} className="text-slate-400 hover:text-slate-600 p-1 opacity-0 group-hover:opacity-100 transition cursor-pointer" title="Dismiss">
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-mono">Demo Controls:</span>
                  <button onClick={simulateDemoAlert} className="px-3 py-1 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition cursor-pointer">
                    ⚡ Trigger Alert
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Profile Pill */}
          <div className="flex items-center gap-2.5 bg-slate-100 px-3 py-1 rounded-xl border border-slate-200">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-extrabold text-xs shadow-xs">
              {user?.username ? user.username.charAt(0).toUpperCase() : <User size={14} />}
            </div>
            <div className="text-left hidden md:block">
              <div className="text-xs font-bold text-slate-900 leading-tight">{user?.username || "Admin"}</div>
              <div className="text-[9px] font-bold text-blue-600 uppercase tracking-wider">{role || "OPERATOR"}</div>
            </div>
            {logout && (
              <button onClick={logout} className="p-1 text-slate-400 hover:text-rose-500 transition ml-1 cursor-pointer" title="Logout">
                <LogOut size={14} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Fruit Scan AI Modal Window */}
      <FruitScanModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
      />
    </>
  );
}

export default Topbar;
