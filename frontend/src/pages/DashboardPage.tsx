import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  FolderLock, 
  Mail, 
  Paperclip, 
  AlertTriangle, 
  Users, 
  Globe, 
  ArrowUpRight, 
  PlusCircle, 
  FileCheck2,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';

import { apiService } from '../services/api';
import { DashboardStats } from '../types/forensic';
import { StatCard } from '../components/StatCard';
import { SeverityBadge } from '../components/SeverityBadge';

const SEVERITY_COLORS = {
  Low: '#10b981',
  Moderate: '#f59e0b',
  High: '#f97316',
  Critical: '#f43f5e'
};

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await apiService.getDashboardStats();
      setStats(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load forensic statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !stats) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-sm text-slate-400 font-mono">Loading investigation telemetry...</p>
        </div>
      </div>
    );
  }

  const severityPieData = stats ? [
    { name: 'Low', value: stats.severity_distribution.Low || 0, color: SEVERITY_COLORS.Low },
    { name: 'Moderate', value: stats.severity_distribution.Moderate || 0, color: SEVERITY_COLORS.Moderate },
    { name: 'High', value: stats.severity_distribution.High || 0, color: SEVERITY_COLORS.High },
    { name: 'Critical', value: stats.severity_distribution.Critical || 0, color: SEVERITY_COLORS.Critical },
  ].filter(d => d.value > 0) : [];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">Forensics Command Center</h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">LIVE TELEMETRY</span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Real-time digital email artifact extraction, heuristic risk assessment, and cryptographic verification overview.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchStats}
            className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition"
            title="Refresh statistics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            to="/cases/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/10 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Case</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          label="Total Cases"
          value={stats?.total_cases || 0}
          icon={FolderLock}
          accent="cyan"
        />
        <StatCard
          label="Emails Ingested"
          value={stats?.emails_analyzed || 0}
          icon={Mail}
          accent="indigo"
        />
        <StatCard
          label="Attachments"
          value={stats?.attachments_analyzed || 0}
          icon={Paperclip}
          accent="emerald"
        />
        <StatCard
          label="Indicators"
          value={stats?.total_indicators || 0}
          icon={AlertTriangle}
          accent="rose"
        />
        <StatCard
          label="Unique Senders"
          value={stats?.unique_senders || 0}
          icon={Users}
          accent="amber"
        />
        <StatCard
          label="Unique Domains"
          value={stats?.unique_domains || 0}
          icon={Globe}
          accent="cyan"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Severity Distribution */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Severity Distribution</h2>
              <p className="text-xs text-slate-400 mt-0.5">Risk score breakdown across all active cases</p>
            </div>
            <ShieldCheck className="w-4 h-4 text-slate-400" />
          </div>

          {severityPieData.length > 0 ? (
            <div className="h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityPieData}
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {severityPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2">
                {severityPieData.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5 text-xs text-slate-400">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span>{item.name}: <strong className="text-slate-200">{item.value}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-xs text-slate-500 font-mono">
              No evidence indexed yet
            </div>
          )}
        </div>

        {/* Top Sender Domains */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Top Sender Domains</h2>
              <p className="text-xs text-slate-400 mt-0.5">Most frequent originating email domains</p>
            </div>
            <Globe className="w-4 h-4 text-slate-400" />
          </div>

          {stats && stats.top_sender_domains.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.top_sender_domains} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <XAxis type="number" stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <YAxis type="category" dataKey="domain" stroke="#94a3b8" fontSize={11} width={110} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500 font-mono">
              No sender domains logged yet
            </div>
          )}
        </div>

        {/* Attachment Signatures */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Attachment Types</h2>
              <p className="text-xs text-slate-400 mt-0.5">Extracted payload format breakdown</p>
            </div>
            <Paperclip className="w-4 h-4 text-slate-400" />
          </div>

          {stats && stats.attachment_types.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.attachment_types} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} angle={-25} textAnchor="end" />
                  <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500 font-mono">
              No attachments extracted yet
            </div>
          )}
        </div>
      </div>

      {/* Recent Investigations Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-100">Recent Investigations</h2>
            <p className="text-xs text-slate-400 mt-0.5">Latest parsed email evidence files and rule assessments</p>
          </div>
          <Link
            to="/cases"
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
          >
            <span>View All Cases</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          {stats && stats.recent_investigations.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-6">Case / Evidence</th>
                  <th className="py-3 px-6">Email Subject</th>
                  <th className="py-3 px-6">Sender</th>
                  <th className="py-3 px-6">Risk / Severity</th>
                  <th className="py-3 px-6">Date Analyzed</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {stats.recent_investigations.map((item) => (
                  <tr key={item.evidence_id} className="hover:bg-slate-850/50 transition">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-200">{item.case_name}</div>
                      <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                        <span className="text-cyan-400">{item.case_id}</span>
                        <span>•</span>
                        <span>{item.filename}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-300 max-w-xs truncate font-medium">
                      {item.subject}
                    </td>
                    <td className="py-4 px-6 text-slate-400 max-w-xs truncate font-mono text-[11px]">
                      {item.sender}
                    </td>
                    <td className="py-4 px-6">
                      <SeverityBadge severity={item.severity} score={item.risk_score} />
                    </td>
                    <td className="py-4 px-6 text-slate-400 font-mono text-[11px]">
                      {item.date_analyzed}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/cases/${item.case_id}?evidence=${item.evidence_id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-slate-800 hover:bg-cyan-500/20 text-slate-200 hover:text-cyan-400 border border-slate-700 font-semibold text-xs transition"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-12 text-center">
              <FileCheck2 className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-300">No email evidence has been investigated yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Create an investigation case and upload a .eml email file to extract headers, reconstruct hops, and evaluate forensic indicators.
              </p>
              <div className="mt-4">
                <Link
                  to="/cases/create"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Get Started: Create Case</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
