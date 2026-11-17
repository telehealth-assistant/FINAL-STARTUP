import {
  LayoutDashboard,
  Camera,
  BarChart3,
  Package,
  Cpu,
  Settings,
  Truck,
  QrCode,
  Warehouse,
  ShieldCheck,
  Radio,
  Zap,
  Sparkles
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useTelemetry } from "../context/TelemetryContext";

function Sidebar() {
  const { selectedNodeId, isLiveMode } = useTelemetry();

  const menuClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer ${isActive
      ? "bg-blue-50 text-blue-600 font-bold border border-blue-200 shadow-xs"
      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
    }`;

  return (
    <aside className="w-64 h-screen bg-white text-slate-700 flex flex-col justify-between fixed left-0 top-0 border-r border-slate-200 z-30 shadow-xs">
      {/* Header + Navigation Menu */}
      <div className="overflow-y-auto">
        {/* Brand Area */}
        <div className="p-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-blue-500/20">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900">
                  TRACE<span className="text-blue-600">FRESH</span>
                </h1>
                <span className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  AI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono font-medium tracking-wider">
                FOOD SUPPLY-CHAIN SAAS
              </p>
            </div>
          </div>
        </div>

        {/* Primary Navigation Sections */}
        <div className="p-4 space-y-6">
          <div>
            <p className="px-3 text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-2">
              Monitoring & Intelligence
            </p>
            <div className="space-y-1">
              <NavLink to="/" className={menuClass}>
                <LayoutDashboard size={18} className="text-blue-600" />
                Overview Dashboard
              </NavLink>

              <NavLink to="/monitoring" className={menuClass}>
                <Camera size={18} className="text-blue-600" />
                Multi-Node Console
              </NavLink>

              <NavLink to="/analytics" className={menuClass}>
                <BarChart3 size={18} className="text-blue-600" />
                Analytics & ML
              </NavLink>

              <NavLink to="/traceability" className={menuClass}>
                <Package size={18} className="text-blue-600" />
                Batch Traceability
              </NavLink>
            </div>
          </div>

          <div>
            <p className="px-3 text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-2">
              Logistics & Portals
            </p>
            <div className="space-y-1">
              <NavLink to="/consumer" className={menuClass}>
                <QrCode size={18} className="text-blue-600" />
                Consumer Passport
              </NavLink>

              <NavLink to="/logistics" className={menuClass}>
                <Truck size={18} className="text-blue-600" />
                Route & Fleet
              </NavLink>

              <NavLink to="/warehouse" className={menuClass}>
                <Warehouse size={18} className="text-blue-600" />
                Digital Twin Hub
              </NavLink>

              <NavLink to="/qrcode" className={menuClass}>
                <QrCode size={18} className="text-blue-600" />
                QR Center
              </NavLink>
            </div>
          </div>

          <div>
            <p className="px-3 text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-2">
              Hardware & Settings
            </p>
            <div className="space-y-1">
              <NavLink to="/devices" className={menuClass}>
                <Cpu size={18} className="text-blue-600" />
                Smart Nodes
              </NavLink>

              <NavLink to="/settings" className={menuClass}>
                <Settings size={18} className="text-blue-600" />
                Platform Config
              </NavLink>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Status Badge */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2">
        <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <div>
              <div className="text-[11px] font-bold text-slate-900">
                {selectedNodeId || "TF-NODE-01"}
              </div>
              <div className="text-[9px] text-emerald-600 font-mono font-semibold">
                {isLiveMode ? "LIVE BACKEND" : "DEMO SLIDERS"}
              </div>
            </div>
          </div>

          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            ONLINE
          </span>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1 px-1">
          <span className="flex items-center gap-1 font-semibold text-slate-500">
            <ShieldCheck size={13} className="text-blue-600" /> Enterprise v1.0
          </span>
          <span className="text-slate-400">2026.09</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
