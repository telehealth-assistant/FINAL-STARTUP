import { useAuth } from "../../context/AuthContext";
import { LogOut, UserCheck } from "lucide-react";

function Header() {
  const { user, role, isAuthenticated, logout } = useAuth();

  const getRoleBadge = (r) => {
    switch (r) {
      case "ADMIN":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case "OPERATOR":
        return "bg-blue-50 text-blue-700 border border-blue-200";
      default:
        return "bg-slate-100 text-slate-600 border border-slate-200";
    }
  };

  return (
    <div className="bg-white text-slate-900 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 shadow-xs">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">TraceFresh AI</h1>
          <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200">
            Step 9 Enterprise
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5 font-medium">
          AI-Powered Food Supply-Chain Monitoring & Digital Product Passport Platform
        </p>
      </div>

      {isAuthenticated && (
        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2">
            <UserCheck size={16} className="text-blue-600" />
            <div className="text-left">
              <div className="text-xs font-bold text-slate-900">{user?.username}</div>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${getRoleBadge(role)}`}>
                {role}
              </span>
            </div>
          </div>

          <button
            onClick={logout}
            className="p-2 text-slate-500 hover:text-rose-600 bg-white hover:bg-rose-50 rounded-xl border border-slate-200 transition-colors ml-2 shadow-2xs cursor-pointer"
            title="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

export default Header;