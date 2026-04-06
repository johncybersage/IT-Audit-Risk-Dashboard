const StatCard = ({ title, value, subtitle, icon: Icon, color = 'blue', trend }) => {
  const colorMap = {
    blue:   { bg: 'bg-blue-500/10',   border: 'border-blue-500/20',   text: 'text-blue-400',   val: 'text-blue-300' },
    red:    { bg: 'bg-red-500/10',    border: 'border-red-500/20',    text: 'text-red-400',    val: 'text-red-300' },
    yellow: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', text: 'text-yellow-400', val: 'text-yellow-300' },
    green:  { bg: 'bg-green-500/10',  border: 'border-green-500/20',  text: 'text-green-400',  val: 'text-green-300' },
    purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', text: 'text-purple-400', val: 'text-purple-300' },
  };
  const c = colorMap[color] || colorMap.blue;

  return (
    <div className={`rounded-xl border ${c.border} ${c.bg} p-5 flex flex-col gap-3`}>
      <div className="flex items-center justify-between">
        <span className="text-slate-400 text-sm font-medium">{title}</span>
        {Icon && <Icon size={18} className={c.text} />}
      </div>
      <div className={`text-3xl font-bold ${c.val}`}>{value ?? '—'}</div>
      {subtitle && <div className="text-slate-500 text-xs">{subtitle}</div>}
      {trend !== undefined && (
        <div className={`text-xs font-medium ${trend >= 0 ? 'text-red-400' : 'text-green-400'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last week
        </div>
      )}
    </div>
  );
};

export default StatCard;
