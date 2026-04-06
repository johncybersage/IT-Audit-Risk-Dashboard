import { useState } from 'react';
import { Database, Play, Clock, MapPin } from 'lucide-react';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../components/StatusComponents.jsx';
import { runSqlQuery } from '../services/api.js';

const AUDIT_QUERIES = [
  {
    id: 'unauthorized_access',
    label: 'Unauthorized Access Attempts',
    description: 'Find all failed or suspicious access events with >3 failed attempts',
    sql: `SELECT username, resource_accessed, access_result,
       failed_attempts, ip_address, access_time
FROM access_logs
WHERE (access_result = 'failed' AND failed_attempts > 3)
   OR access_result = 'suspicious'
   OR (is_violation = true AND violation_type = 'unauthorized_access')
ORDER BY access_time DESC
LIMIT 50;`,
  },
  {
    id: 'privilege_escalation',
    label: 'Privilege Escalation Events',
    description: 'Identify all events where user privileges were changed',
    sql: `SELECT username, user_role, privilege_changes,
       resource_accessed, access_time, risk_score
FROM access_logs
WHERE privilege_changes != []
ORDER BY access_time DESC
LIMIT 50;`,
  },
  {
    id: 'segregation_conflicts',
    label: 'Segregation of Duties Conflicts',
    description: 'Detect users performing conflicting duties violating SoD policy',
    sql: `SELECT username, user_role, resource_accessed,
       violation_type, risk_score, access_time
FROM access_logs
WHERE violation_type = 'segregation_duty_conflict'
ORDER BY access_time DESC
LIMIT 50;`,
  },
  {
    id: 'failed_logins',
    label: 'Failed Login Patterns',
    description: 'Analyze all failed authentication attempts across the system',
    sql: `SELECT username, ip_address, location,
       failed_attempts, access_time, risk_score
FROM access_logs
WHERE access_result = 'failed'
ORDER BY access_time DESC
LIMIT 100;`,
  },
  {
    id: 'off_hours_access',
    label: 'Off-Hours Access Events',
    description: 'Flag access events outside business hours (before 7AM or after 7PM)',
    sql: `SELECT username, user_role, resource_accessed,
       ip_address, location, access_time, risk_score
FROM access_logs
WHERE HOUR(access_time) < 7
   OR HOUR(access_time) > 19
ORDER BY access_time DESC
LIMIT 50;`,
  },
];

const RESULT_COLUMNS = [
  'username', 'user_role', 'resource_accessed',
  'access_result', 'failed_attempts', 'ip_address',
  'location', 'risk_score', 'access_time',
];

const formatCellValue = (key, value) => {
  if (value === null || value === undefined) return '—';
  if (key === 'access_time') {
    return new Date(value).toLocaleString('en-US', {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
  if (key === 'risk_score') return `${(value * 100).toFixed(0)}%`;
  if (Array.isArray(value)) return value.join(', ') || '—';
  return String(value);
};

export default function SqlQueriesPage() {
  const [selectedQuery, setSelectedQuery] = useState(AUDIT_QUERIES[0]);
  const [results, setResults]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [runTime, setRunTime]   = useState(null);

  const handleRunQuery = async () => {
    setLoading(true);
    setError(null);
    setResults(null);
    const start = Date.now();
    try {
      const data = await runSqlQuery(selectedQuery.id);
      setResults(data);
      setRunTime(Date.now() - start);
    } catch {
      setError('Query execution failed. Ensure the API server is running.');
    } finally {
      setLoading(false);
    }
  };

  // Determine which columns are actually present in results
  const activeColumns = results?.results?.length
    ? RESULT_COLUMNS.filter(col => results.results.some(r => r[col] !== undefined))
    : [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">SQL Query Interface</h1>
        <p className="text-slate-400 text-sm mt-1">
          Execute pre-built audit queries to investigate security events and compliance issues
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Query Selector Panel */}
        <div className="space-y-2">
          <h2 className="text-slate-400 text-xs font-semibold uppercase tracking-wide px-1">
            Audit Queries
          </h2>
          {AUDIT_QUERIES.map(q => (
            <button
              key={q.id}
              onClick={() => { setSelectedQuery(q); setResults(null); setError(null); }}
              className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                selectedQuery.id === q.id
                  ? 'bg-blue-600/20 border-blue-500/30 text-blue-300'
                  : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <Database size={13} className={selectedQuery.id === q.id ? 'text-blue-400' : 'text-slate-500'} />
                <span className="font-medium text-sm">{q.label}</span>
              </div>
              <p className="text-xs mt-1 text-slate-500 leading-relaxed">{q.description}</p>
            </button>
          ))}
        </div>

        {/* Query Editor + Results */}
        <div className="lg:col-span-2 space-y-4">
          {/* SQL Preview */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-700 bg-slate-800/50">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
                <span className="text-slate-500 text-xs ml-2 font-mono">{selectedQuery.id}.sql</span>
              </div>
              <button
                onClick={handleRunQuery}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
              >
                <Play size={11} />
                {loading ? 'Running…' : 'Run Query'}
              </button>
            </div>
            <pre className="px-5 py-4 text-sm text-slate-300 font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
              {selectedQuery.sql}
            </pre>
          </div>

          {error && <ErrorMessage message={error} />}

          {/* Results */}
          {loading && <LoadingSpinner message="Executing query..." />}

          {results && !loading && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
              {/* Results Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-slate-800/80">
                <div className="flex items-center gap-3">
                  <span className="text-white font-medium text-sm">Query Results</span>
                  <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded text-xs font-mono">
                    {results.results_count} rows
                  </span>
                </div>
                {runTime && (
                  <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                    <Clock size={11} />
                    {runTime}ms
                  </div>
                )}
              </div>

              {results.results.length === 0 ? (
                <EmptyState message="Query returned no results." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-700">
                        {activeColumns.map(col => (
                          <th key={col} className="px-3 py-2.5 text-left text-slate-400 font-medium uppercase tracking-wide whitespace-nowrap">
                            {col.replace(/_/g, ' ')}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.results.map((row, i) => (
                        <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-700/20">
                          {activeColumns.map(col => (
                            <td key={col} className="px-3 py-2.5 text-slate-300 whitespace-nowrap">
                              {col === 'access_result' ? (
                                <span className={
                                  row[col] === 'success'    ? 'text-green-400' :
                                  row[col] === 'failed'     ? 'text-red-400' :
                                  row[col] === 'suspicious' ? 'text-yellow-400' : 'text-slate-400'
                                }>
                                  {row[col]}
                                </span>
                              ) : (
                                formatCellValue(col, row[col])
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
