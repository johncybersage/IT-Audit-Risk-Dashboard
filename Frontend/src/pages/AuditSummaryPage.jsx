import { useState } from 'react';
import { Search, User, ShieldCheck, AlertTriangle, BookOpen, Brain } from 'lucide-react';
import RiskBadge from '../components/RiskBadge.jsx';
import { LoadingSpinner, ErrorMessage } from '../components/StatusComponents.jsx';
import { fetchUserRiskAssessment } from '../services/api.js';

const SAMPLE_USER_IDS = [
  'USR001', 'USR002', 'USR003', 'USR004', 'USR005',
  'USR006', 'USR007', 'USR008', 'USR009', 'USR010',
];

const AUDIT_FINDINGS = [
  {
    category: 'Access Control',
    finding: 'Multiple users accessing systems outside business hours (7PM–7AM)',
    risk: 'high',
    recommendation: 'Implement time-based access restrictions and alert on off-hours logins.',
  },
  {
    category: 'Authentication',
    finding: 'Repeated failed login attempts detected from multiple IP addresses',
    risk: 'critical',
    recommendation: 'Enable account lockout after 5 failed attempts and enforce MFA.',
  },
  {
    category: 'Privilege Management',
    finding: 'Privilege escalation events detected without formal change request',
    risk: 'high',
    recommendation: 'Require approval workflow for all privilege changes with audit trail.',
  },
  {
    category: 'Segregation of Duties',
    finding: 'Users with conflicting roles accessing both Financial DB and Payroll System',
    risk: 'critical',
    recommendation: 'Enforce SoD matrix and restrict cross-system access for sensitive roles.',
  },
  {
    category: 'Compliance',
    finding: 'Compliance score below 95% threshold — active violations unresolved',
    risk: 'medium',
    recommendation: 'Resolve open violations within 48 hours per IT security policy.',
  },
];

const RISK_COLORS = {
  critical: 'border-red-500/30 bg-red-500/5',
  high:     'border-orange-500/30 bg-orange-500/5',
  medium:   'border-yellow-500/30 bg-yellow-500/5',
  low:      'border-green-500/30 bg-green-500/5',
};

export default function AuditSummaryPage() {
  const [userId, setUserId]         = useState('');
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);

  const handleLookup = async (id) => {
    const targetId = id || userId.trim().toUpperCase();
    if (!targetId) return;
    setLoading(true);
    setError(null);
    setAssessment(null);
    try {
      const data = await fetchUserRiskAssessment(targetId);
      setAssessment(data);
    } catch (err) {
      setError(
        err?.response?.status === 404
          ? `No recent activity found for user ${targetId}. Try seeding sample data first.`
          : 'Failed to fetch risk assessment.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">IT Security Risk & Audit Findings Report</h1>
        <p className="text-slate-400 text-sm mt-1">
          Per-user risk assessments, AI-powered threat analysis, and key ITGC/ITAC audit findings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Risk Assessment */}
        <div className="space-y-4">
          <h2 className="text-white font-semibold flex items-center gap-2">
            <User size={16} className="text-blue-400" />
            User Infrastructure Risk Assessment
          </h2>

          {/* Search */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Enter User ID (e.g. USR001) to assess risk profile"
                value={userId}
                onChange={e => setUserId(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLookup()}
                className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              onClick={() => handleLookup()}
              disabled={loading || !userId.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm transition-colors disabled:opacity-50"
            >
              Assess
            </button>
          </div>

          {/* Quick-select user IDs */}
          <div className="flex flex-wrap gap-2">
            {SAMPLE_USER_IDS.map(id => (
              <button
                key={id}
                onClick={() => { setUserId(id); handleLookup(id); }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-slate-200 rounded text-xs transition-colors"
              >
                {id}
              </button>
            ))}
          </div>

          {error   && <ErrorMessage message={error} />}
          {loading && <LoadingSpinner message="Running risk assessment..." />}

          {/* Assessment Result */}
          {assessment && !loading && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 space-y-4">
              {/* User Header */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white font-semibold">{assessment.user_id}</div>
                  <div className="text-slate-500 text-xs mt-0.5">
                    Assessed {new Date(assessment.assessment_date).toLocaleString('en-US', {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}
                  </div>
                </div>
                <RiskBadge level={assessment.risk_level} />
              </div>

              {/* Risk Score Bar */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span>Overall Infrastructure Risk Score</span>
                  <span className="font-mono">{(assessment.overall_risk_score * 100).toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      assessment.overall_risk_score >= 0.8 ? 'bg-red-500' :
                      assessment.overall_risk_score >= 0.6 ? 'bg-orange-500' :
                      assessment.overall_risk_score >= 0.3 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${assessment.overall_risk_score * 100}%` }}
                  />
                </div>
              </div>

              {/* Risk Factors */}
              {assessment.risk_factors?.length > 0 && (
                <div>
                  <div className="text-slate-400 text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <AlertTriangle size={11} /> Risk Factors
                  </div>
                  <ul className="space-y-1">
                    {assessment.risk_factors.map((f, i) => (
                      <li key={i} className="text-slate-300 text-xs flex items-start gap-2">
                        <span className="text-red-400 mt-0.5">•</span> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {assessment.recommendations?.length > 0 && (
                <div>
                  <div className="text-slate-400 text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <ShieldCheck size={11} /> Recommendations
                  </div>
                  <ul className="space-y-1">
                    {assessment.recommendations.map((r, i) => (
                      <li key={i} className="text-slate-300 text-xs flex items-start gap-2">
                        <span className="text-green-400 mt-0.5">→</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* AI Analysis */}
              {assessment.ai_analysis && (
                <div className="bg-slate-900/60 border border-blue-500/20 rounded-lg p-4">
                  <div className="text-blue-400 text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <Brain size={11} /> AI-Powered Security Analysis
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed whitespace-pre-wrap">
                    {assessment.ai_analysis}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Audit Findings */}
        <div className="space-y-4">
          <h2 className="text-white font-semibold flex items-center gap-2">
            <BookOpen size={16} className="text-orange-400" />
            Audit Findings Summary
          </h2>
          <p className="text-slate-500 text-xs">
            Key findings from ITGC (IT General Controls) and ITAC (IT Application Controls) audit review
          </p>

          <div className="space-y-3">
            {AUDIT_FINDINGS.map((finding, i) => (
              <div
                key={i}
                className={`border rounded-xl p-4 ${RISK_COLORS[finding.risk] || RISK_COLORS.low}`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className="text-slate-300 text-xs font-semibold uppercase tracking-wide">
                    {finding.category}
                  </span>
                  <RiskBadge level={finding.risk} />
                </div>
                <p className="text-slate-200 text-sm mb-2">{finding.finding}</p>
                <div className="flex items-start gap-1.5 text-xs text-slate-400">
                  <span className="text-blue-400 shrink-0 mt-0.5">→</span>
                  {finding.recommendation}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
