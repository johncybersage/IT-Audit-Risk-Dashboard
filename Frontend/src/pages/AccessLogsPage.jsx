import { useEffect, useState, useCallback } from 'react';
import { Search, Filter, RefreshCw, Clock, MapPin, Monitor } from 'lucide-react';
import RiskBadge from '../components/RiskBadge.jsx';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../components/StatusComponents.jsx';
import { fetchAccessLogs } from '../services/api.js';

const ACCESS_RESULT_STYLES = {
  success:    'text-green-400',
  failed:     'text-red-400',
  suspicious: 'text-yellow-400',
};

const RISK_FILTER_OPTIONS = [
  { value: '',         label: 'All Risk Levels' },
  { value: 'critical', label: 'Critical' },
  { value: 'high',     label: 'High' },
  { value: 'medium',   label: 'Medium' },
  { value: 'low',      label: 'Low' },
];

export default function AccessLogsPage() {
  const [logs, setLogs]             = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [violationsOnly, setViolationsOnly] = useState(false);
  const [riskFilter, setRiskFilter] = useState('');
  const [search, setSearch]         = useState('');
  const [page, setPage]             = useState(0);
  const PAGE_SIZE = 50;

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        limit: PAGE_SIZE,
        skip: page * PAGE_SIZE,
        ...(violationsOnly && { violations_only: true }),
        ...(riskFilter     && { risk_level: riskFilter }),
      };
      const data = await fetchAccessLogs(params);
      setLogs(data);
    } catch {
      setError('Failed to load access logs.');
    } finally {
      setLoading(false);
    }
  }, [page, violationsOnly, riskFilter]);

  useEffect(() => { loadLogs(); }, [loadLogs]);

  // Client-side username/resource search
  const filteredLogs = logs.filter(log => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      log.username?.toLowerCase().includes(q) ||
      log.resource_accessed?.toLowerCase().includes(q) ||
      log.ip_address?.includes(q) ||
      log.location?.toLowerCase().includes(q)
    );
  });

  const formatDateTime = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-US', {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Access Control Audit Logs</h1>
          <p className="text-slate-400 text-sm mt-1">
            Full audit trail of user access events, authentication attempts, and resource access across IT systems
          </p>
        </div>
        <button
          onClick={loadLogs}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm transition-colors"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by user, system resource, IP address, or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Risk Level */}
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-500" />
          <select
            value={riskFilter}
            onChange={e => { setRiskFilter(e.target.value); setPage(0); }}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
          >
            {RISK_FILTER_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Violations toggle */}
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={violationsOnly}
            onChange={e => { setViolationsOnly(e.target.checked); setPage(0); }}
            className="accent-blue-500"
          />
          <span className="text-slate-300 text-sm">Violations only</span>
        </label>

        <span className="text-slate-500 text-xs ml-auto">
          Showing {filteredLogs.length} of {logs.length} records
        </span>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Loading audit log entries..." />
      ) : filteredLogs.length === 0 ? (
        <EmptyState message="No audit log entries match the current filters." />
      ) : (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-800/80">
                  {['User Account', 'Role', 'System Resource', 'Access Timestamp', 'Location / IP', 'Auth Result', 'Risk Score', 'Violation Flag'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-slate-400 font-medium text-xs uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log, i) => (
                  <tr
                    key={log.id || i}
                    className={`border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors ${
                      log.is_violation ? 'bg-red-500/5' : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-slate-200 font-medium whitespace-nowrap">
                      <div>{log.username}</div>
                      <div className="text-slate-500 text-xs">{log.user_id}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-400 capitalize">{log.user_role}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <Monitor size={12} className="text-slate-500 shrink-0" />
                        {log.resource_accessed}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Clock size={12} className="text-slate-500 shrink-0" />
                        {formatDateTime(log.access_time)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <MapPin size={12} className="text-slate-500 shrink-0" />
                        <div>
                          <div className="text-slate-300 text-xs">{log.location}</div>
                          <div className="text-slate-500 text-xs">{log.ip_address}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold capitalize ${ACCESS_RESULT_STYLES[log.access_result] || 'text-slate-400'}`}>
                        {log.access_result}
                      </span>
                      {log.failed_attempts > 0 && (
                        <div className="text-red-400 text-xs">{log.failed_attempts} failed attempts</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              log.risk_score >= 0.8 ? 'bg-red-500' :
                              log.risk_score >= 0.6 ? 'bg-orange-500' :
                              log.risk_score >= 0.3 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${log.risk_score * 100}%` }}
                          />
                        </div>
                        <span className="text-slate-400 text-xs">{(log.risk_score * 100).toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {log.is_violation ? (
                        <div>
                          <span className="text-red-400 text-xs font-medium">⚠ Yes</span>
                          {log.violation_type && (
                            <div className="text-slate-500 text-xs capitalize">
                              {log.violation_type.replace(/_/g, ' ')}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-green-500 text-xs">✓ Clean</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded text-xs disabled:opacity-40 transition-colors"
            >
              ← Previous
            </button>
            <span className="text-slate-500 text-xs">Page {page + 1}</span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={logs.length < PAGE_SIZE}
              className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded text-xs disabled:opacity-40 transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
