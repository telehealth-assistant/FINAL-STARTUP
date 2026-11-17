import { Activity, TrendingUp, TrendingDown, Zap } from "lucide-react";

function MetricCard({
  title,
  value,
  unit,
  trend,
  subtitle,
  icon: Icon = Activity,
  color = "emerald"
}) {
  const isPositiveTrend = trend && (trend.includes("↑") || trend.includes("+"));

  const colorStyles = {
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-200",
    amber: "bg-amber-50 text-amber-600 border-amber-200",
    rose: "bg-rose-50 text-rose-600 border-rose-200",
    blue: "bg-blue-50 text-blue-600 border-blue-200",
  };

  const iconColorStyle = colorStyles[color] || colorStyles.emerald;

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/5 hover:border-blue-300 group">
      {/* Decorative subtle background gradient blob */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-gradient-to-br from-blue-500/5 to-violet-500/10 rounded-full blur-xl group-hover:scale-150 transition-all duration-500 pointer-events-none"></div>

      <div className="flex items-center justify-between gap-3">
        <h3 className="text-slate-500 text-xs font-mono font-bold uppercase tracking-wider">
          {title}
        </h3>
        <div className={`p-2.5 rounded-xl border ${iconColorStyle} transition-transform group-hover:scale-110`}>
          <Icon size={18} />
        </div>
      </div>

      <div className="flex items-baseline gap-1.5 mt-3">
        <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-mono">
          {value}
        </span>

        {unit && (
          <span className="text-slate-500 text-sm font-semibold font-mono">
            {unit}
          </span>
        )}
      </div>

      {(trend || subtitle) && (
        <div className="mt-3 flex items-center gap-2 text-xs font-medium">
          {trend && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${
                isPositiveTrend
                  ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                  : "bg-rose-50 text-rose-600 border-rose-200"
              }`}
            >
              {isPositiveTrend ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {trend}
            </span>
          )}
          {subtitle && <span className="text-slate-500 text-[11px]">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}

export default MetricCard;

