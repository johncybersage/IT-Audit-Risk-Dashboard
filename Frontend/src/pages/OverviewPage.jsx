import { useEffect, useState, useCallback } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  Activity, ShieldAlert, Users, LogIn,
  TrendingUp, CheckCircle, RefreshCw, Database,
} from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import { LoadingSpinner, ErrorMessage } from '../components/StatusComponents.jsx';
import { fetchDashboardStats, fetchAnalyticsTrends, generateSampleData } from '../services/api.js';

const RISK_COLORS = ['#22c55e', '#eab308', '#f97316', '#ef4444'];
const RISK_LABELS = ['Low (0–0.3)', 'Medium (0.3–0.6)', 'High (0.6–0.8)', 'Critical (0.8–1.0)'];

const formatViolationType = (type) =>
  type ? type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Unknown';

export default function OverviewPage() {
  const [stats, setStats]   = useState(null);
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError]   = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, trendsData] = await Promise.all([
        fetchDashboardStats(),
        fetchAnalyticsTrends(),
      ]);
      setStats(statsData);
      setTrends(trendsData);
    } catch (err) {
      setError('Failed to load dashboard data. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      await generateSampleData();
      await loadData();
    } catch {
      setError('Failed to generate sample data.');
    } finally {
      setSeeding(false);
    }
  };

  // Build pie chart data from risk_distribution buckets
  const riskPieData = trends?.risk_distribution?.map((bucket, i) => ({
    name: RISK_LABELS[i] || `Bucket ${i}`,
    value: bucket.count,
  })) || [];

  // Build bar chart data from top violation types
  const violationBarData = trends?.top_violation_types?.map(v => ({
    name: formatViolationType(v._id),
    count: v.count,
  })) || [];

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">IT Infrastructure Audit Overview</h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time security metrics, compliance status, and infrastructure risk indicators
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSeedData}
            disabled={seeding}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            <Database size={14} />
            {seeding ? 'Generating...' : 'Seed Sample Data'}
          </button>
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm transition-colors"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard title="Total Audit Log Entries"    value={stats.total_access_logs.toLocaleString()} icon={Activity}    color="blue"   />
          <StatCard title="Active Security Violations"  value={stats.active_violations}                  icon={ShieldAlert} color="red"    />
          <StatCard title="High-Risk User Accounts"     value={stats.high_risk_users}                    icon={Users}       color="yellow" />
          <StatCard title="Failed Auth Attempts Today"  value={stats.failed_logins_today}                icon={LogIn}       color="red"    />
          <StatCard title="Privilege Escalations"       value={stats.privilege_escalations_week}         icon={TrendingUp}  color="purple" subtitle="Last 7 days" />
          <StatCard title="Infrastructure Compliance"   value={`${stats.compliance_score}%`}             icon={CheckCircle} color="green"  />
        </div>
      )}

      {/* Charts Row */}
      {trends && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Access Trend */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
            <h2 className="text-white font-semibold mb-1">System Access Activity — 7-Day Trend</h2>
            <p className="text-slate-500 text-xs mb-4">Daily infrastructure access events vs detected security violations</p>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trends.access_trends}>
                <defs>
                  <linearGradient id="accessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="violGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                <Area type="monotone" dataKey="total_access" name="Total Access Events" stroke="#3b82f6" fill="url(#accessGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="violations"   name="Security Violations" stroke="#ef4444" fill="url(#violGrad)"   strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Violation Types */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
            <h2 className="text-white font-semibold mb-1">Audit Findings — Top Violation Categories</h2>
            <p className="text-slate-500 text-xs mb-4">Most frequent IT security control violation types detected</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={violationBarData} layout="vertical">
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} width={160} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Bar dataKey="count" name="Violation Count" fill="#f97316" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Risk Distribution Pie */}
          {riskPieData.length > 0 && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 lg:col-span-2">
              <h2 className="text-white font-semibold mb-1">Risk Level Distribution — All Infrastructure Events</h2>
              <p className="text-slate-500 text-xs mb-4">
                Breakdown of all audit log entries by calculated risk score band (ITGC framework)
              </p>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={riskPieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={{ stroke: '#475569' }}
                  >
                    {riskPieData.map((_, i) => (
                      <Cell key={i} fill={RISK_COLORS[i % RISK_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
