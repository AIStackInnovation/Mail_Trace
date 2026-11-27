import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Download, RefreshCw, FolderLock, ExternalLink } from 'lucide-react';
import { apiService } from '../services/api';
import { Case } from '../types/forensic';
import { SeverityBadge } from '../components/SeverityBadge';

export const ReportsPage: React.FC = () => {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const data = await apiService.getCases();
        setCases(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCases();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Forensic Investigation Reports</h1>
        <p className="text-sm text-slate-400 mt-1">
          Export academic-grade PDF investigation reports formatted for case archival and viva examination presentations.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-400 font-mono">Loading cases repository...</p>
        </div>
      ) : cases.length > 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="divide-y divide-slate-800">
            {cases.map((c) => (
              <div key={c.case_id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-850/50 transition">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-cyan-400">{c.case_id}</span>
                    <h2 className="text-sm font-bold text-slate-100">{c.case_name}</h2>
                    {c.severity && <SeverityBadge severity={c.severity} score={c.risk_score} />}
                  </div>
                  <p className="text-xs text-slate-400">
                    Lead: {c.investigator} • {c.evidence_count} evidence file(s) • Created {c.created_at}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to={`/cases/${c.case_id}?tab=report`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>Generate PDF</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-xl">
          <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-300">No cases available for report generation</p>
          <p className="text-xs text-slate-500 mt-1">Create an investigation case and ingest evidence to generate PDF reports.</p>
        </div>
      )}
    </div>
  );
};
