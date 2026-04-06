const RISK_STYLES = {
  critical: 'bg-red-500/20 text-red-300 border border-red-500/30',
  high:     'bg-orange-500/20 text-orange-300 border border-orange-500/30',
  medium:   'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
  low:      'bg-green-500/20 text-green-300 border border-green-500/30',
};

const RiskBadge = ({ level }) => {
  const style = RISK_STYLES[level?.toLowerCase()] || RISK_STYLES.low;
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${style}`}>
      {level || 'unknown'}
    </span>
  );
};

export default RiskBadge;
