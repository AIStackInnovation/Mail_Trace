import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, RefreshCw, Server, ArrowRight, Layers, FileCode } from 'lucide-react';
import { apiService } from '../services/api';
import { Case } from '../types/forensic';

export const TimelinePage: React.FC = () => {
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
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Email Routing & Forensic Timelines</h1>
        <p className="text-sm text-slate-400 mt-1">
          Inspect chronologically sequenced mail transfer agent (MTA) hops, origination timestamps, and evidence ingestion logs.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-400 font-mono">Loading cases timeline index...</p>
        </div>
      ) : cases.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cases.map((c) => (
            <div key={c.case_id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 hover:border-slate-700 transition">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-bold text-cyan-400">{c.case_id}</span>
                  <h2 className="text-base font-bold text-slate-100 mt-1">{c.case_name}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{c.evidence_count} evidence file(s) indexed</p>
                </div>
                <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 font-mono">Created: {c.created_at}</span>
                <Link
                  to={`/cases/${c.case_id}?tab=timeline`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition"
                >
                  <span>Inspect Timeline</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-xl">
          <Server className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-300">No active cases to reconstruct timelines</p>
          <p className="text-xs text-slate-500 mt-1">Create an investigation case and upload .eml evidence files.</p>
        </div>
      )}
    </div>
  );
};
