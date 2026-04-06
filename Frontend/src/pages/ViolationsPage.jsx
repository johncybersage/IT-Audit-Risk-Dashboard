import { useEffect, useState, useCallback } from 'react';
import { ShieldAlert, CheckCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import RiskBadge from '../components/RiskBadge.jsx';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../components/StatusComponents.jsx';
import { fetchViolations, resolveViolation } from '../services/api.js';

const VIOLATION_DESCRIPTIONS = {
  unauthorized_access:       'User attempted to access a resource without proper authorization.',
  privilege_escalation:      'User account privileges were elevated beyond normal scope.',
  failed_authentication:     'Repeated failed login attempts detected — possible brute-force.',
  unusual_activity:          'Access pattern deviates significantly from baseline behavior.',
  segregation_duty_conflict: 'User performed conflicting duties that violate SoD policy.',
};

const formatViolationType = (type) =>
  type ? type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Unknown';

export default function ViolationsPage() {
  const [violations, setViolations] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [showResolved, setShowResolved] = useState(false);
  const [resolvingId, setResolvingId]   = useState(null);
  const [successMsg, setSuccessMsg]     = useState('');

  const loadViolations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchViolations({ active_only: !showResolved, limit: 100 });
      setViolations(data);
    } catch {
      setError('Failed to load violations.');
    } finally {
      setLoading(false);
    }
  }, [showResolved]);

  useEffect(() => { loadViolations(); }, [loadViolations]);

  const handleResolve = async (violationId) => {
    setResolvingId(violationId);
    try {
      await resolveViolation(violationId);
      setSuccessMsg('Violation marked as resolved.');
      setTimeout(() => setSuccessMsg(''), 3000);
      await loadViolations();
    } catch {
      setError('Failed to resolve violation.');
    } finally {
      setResolvingId(null);
    }
  };

  const formatDateTime = (iso) =>
    iso ? new Date(iso).toLocaleString('en-US', {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }) : '—';

  // Severity counts for summary bar
  const severityCounts = violations.reduce((acc, v) => {
    acc[v.severity] = (acc[v.severity] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Security Violations & Compliance Breaches</h1>
          <p className="text-slate-400 text-sm mt-1">
            Active IT security incidents, control failures, and compliance breaches requiring review or remediation
          </p>
        </div>
        <div className="flex gap-2">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showResolved}
              onChange={e => setShowResolved(e.target.checked)}
              className="accent-blue-500"
            />
            <span className="text-slate-300 text-sm">Show resolved</span>
          </label>
          <button
            onClick={loadViolations}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm transition-colors"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Severity Summary */}
      {violations.length > 0 && (
        <div className="grid grid-cols-4 gap-3">
          {[
            { level: 'critical', color: 'red',    label: 'Critical' },
            { level: 'high',     color: 'orange',  label: 'High' },
            { level: 'medium',   color: 'yellow',  label: 'Medium' },
            { level: 'low',      color: 'green',   label: 'Low' },
          ].map(({ level, color, label }) => (
            <div key={level} className={`bg-${color}-500/10 border border-${color}-500/20 rounded-xl p-4 text-center`}>
              <div className={`text-2xl font-bold text-${color}-300`}>
                {severityCounts[level] || 0}
              </div>
              <div className={`text-${color}-400 text-xs font-medium mt-1`}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {error   && <ErrorMessage message={error} />}
      {successMsg && (
        <div className="rounded-lg bg-green-500/10 border border-green-500/20 text-green-300 px-4 py-3 text-sm flex items-center gap-2">
          <CheckCircle size={14} /> {successMsg}
        </div>
      )}

      {/* Violations List */}
      {loading ? (
        <LoadingSpinner message="Loading security violations..." />
      ) : violations.length === 0 ? (
        <EmptyState message="No violations detected. Infrastructure compliance status is clean." />
      ) : (
        <div className="space-y-3">
          {violations.map((v, i) => (
            <div
              key={v.id || i}
              className={`bg-slate-800/50 border rounded-xl p-5 transition-colors ${
                v.resolved
                  ? 'border-slate-700 opacity-60'
                  : 'border-slate-700 hover:border-slate-600'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <AlertTriangle
                    size={18}
                    className={`mt-0.5 shrink-0 ${
                      v.severity === 'critical' ? 'text-red-400' :
                      v.severity === 'high'     ? 'text-orange-400' :
                      v.severity === 'medium'   ? 'text-yellow-400' : 'text-green-400'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white font-semibold text-sm">
                        {formatViolationType(v.violation_type)}
                      </span>
                      <RiskBadge level={v.severity} />
                      {v.resolved && (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-slate-700 text-slate-400 border border-slate-600">
                          Resolved
                        </span>
                      )}
                    </div>

                    <p className="text-slate-400 text-xs mt-1">
                      {VIOLATION_DESCRIPTIONS[v.violation_type] || v.description}
                    </p>

                    <div className="text-slate-500 text-xs mt-2 flex flex-wrap gap-4">
                      <span>Detected: {formatDateTime(v.detected_at)}</span>
                      <span>Log ID: <code className="text-slate-400">{v.log_id?.slice(0, 8)}…</code></span>
                    </div>

                    {v.description && (
                      <div className="mt-2 text-xs text-slate-500 bg-slate-900/50 rounded px-3 py-2 font-mono">
                        {v.description}
                      </div>
                    )}
                  </div>
                </div>

                {!v.resolved && (
                  <button
                    onClick={() => handleResolve(v.id)}
                    disabled={resolvingId === v.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600/20 hover:bg-green-600/30 text-green-300 border border-green-500/20 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 shrink-0"
                  >
                    <CheckCircle size={12} />
                    {resolvingId === v.id ? 'Resolving…' : 'Resolve'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
