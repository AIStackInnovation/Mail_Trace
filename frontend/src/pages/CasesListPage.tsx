import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FolderLock, 
  Search, 
  Filter, 
  PlusCircle, 
  Trash2, 
  ChevronRight, 
  AlertCircle,
  FileCheck,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import { apiService } from '../services/api';
import { Case } from '../types/forensic';
import { SeverityBadge } from '../components/SeverityBadge';

export const CasesListPage: React.FC = () => {
  const navigate = useNavigate();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');

  const fetchCases = async () => {
    try {
      setLoading(true);
      const data = await apiService.getCases();
      setCases(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load investigation cases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleDelete = async (e: React.MouseEvent, caseId: string) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to permanently delete Case ${caseId} and all associated forensic evidence?`)) {
      try {
        await apiService.deleteCase(caseId);
        setCases(cases.filter(c => c.case_id !== caseId));
      } catch (err: any) {
        alert(err.message || 'Failed to delete case');
      }
    }
  };

  const filteredCases = cases.filter(c => {
    const matchesSearch = 
      c.case_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.case_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.reference_number && c.reference_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
      c.investigator.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity = 
      severityFilter === 'ALL' || 
      (c.severity && c.severity.toUpperCase() === severityFilter.toUpperCase());

    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Forensic Cases & Investigations</h1>
          <p className="text-sm text-slate-400 mt-1">
            Browse, search, and manage ongoing digital email forensic cases and associated evidence repositories.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCases}
            className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-200 hover:border-slate-700 transition"
            title="Refresh cases"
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

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by case name, Case ID (CASE-...), investigator, or reference #..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2.5 text-xs text-slate-200 outline-none transition cursor-pointer"
          >
            <option value="ALL">All Severities</option>
            <option value="LOW">Low Severity</option>
            <option value="MODERATE">Moderate Severity</option>
            <option value="HIGH">High Severity</option>
            <option value="CRITICAL">Critical Severity</option>
          </select>
        </div>
      </div>

      {/* Cases Table/Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-400 font-mono">Retrieving indexed forensic cases...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-rose-400 text-xs flex flex-col items-center gap-2">
            <AlertCircle className="w-6 h-6" />
            <span>{error}</span>
          </div>
        ) : filteredCases.length > 0 ? (
          <div className="divide-y divide-slate-800">
            {filteredCases.map((c) => (
              <div
                key={c.case_id}
                onClick={() => navigate(`/cases/${c.case_id}`)}
                className="p-5 hover:bg-slate-850/50 transition cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                      {c.case_id}
                    </span>
                    <h2 className="text-base font-bold text-slate-100 group-hover:text-cyan-300 transition truncate">
                      {c.case_name}
                    </h2>
                    {c.severity && <SeverityBadge severity={c.severity} score={c.risk_score} />}
                  </div>

                  {c.description && (
                    <p className="text-xs text-slate-400 line-clamp-1">{c.description}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 font-mono pt-1">
                    <span>Investigator: <strong className="text-slate-400 font-sans">{c.investigator}</strong></span>
                    <span>•</span>
                    <span>Ref: <strong className="text-slate-400">{c.reference_number || 'None'}</strong></span>
                    <span>•</span>
                    <span>Evidence Files: <strong className="text-slate-300">{c.evidence_count || 0}</strong></span>
                    <span>•</span>
                    <span>Created: {c.created_at}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={(e) => handleDelete(e, c.case_id)}
                    className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                    title="Delete Case"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="p-2 text-slate-400 group-hover:text-cyan-400 transition">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <FolderOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-300">No matching investigation cases found</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchTerm || severityFilter !== 'ALL'
                ? 'Try adjusting your search query or severity filter.'
                : 'Create your first digital email forensic investigation case to begin.'}
            </p>
            <div className="mt-4">
              <Link
                to="/cases/create"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Investigation Case</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
