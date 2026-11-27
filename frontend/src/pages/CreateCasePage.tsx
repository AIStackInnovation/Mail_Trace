import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderPlus, Shield, User, Hash, FileText, ArrowLeft, AlertCircle } from 'lucide-react';
import { apiService } from '../services/api';
import { CaseCreatePayload } from '../types/forensic';

export const CreateCasePage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CaseCreatePayload>({
    case_name: '',
    description: '',
    investigator: 'Forensic Lead Analyst',
    reference_number: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.case_name.trim()) {
      setError('Please provide a descriptive Case Name');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const newCase = await apiService.createCase(formData);
      // Navigate to Evidence Upload for this case
      navigate(`/upload?caseId=${newCase.case_id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to initialize investigation case');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={() => navigate('/cases')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Cases</span>
      </button>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-6 mb-6">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400">
            <FolderPlus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Create Investigation Case</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Establish a forensically-isolated container for indexing email evidence files (.eml) and generating chain of custody logs.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-center gap-3 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Case Name <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="e.g. Suspicious Executive Invoice Investigation"
                value={formData.case_name}
                onChange={(e) => setFormData({ ...formData, case_name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 outline-none transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Lead Investigator <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Investigator name or badge"
                  value={formData.investigator}
                  onChange={(e) => setFormData({ ...formData, investigator: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                External Reference / Ticket #
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. INC-2026-9901"
                  value={formData.reference_number || ''}
                  onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 outline-none transition"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Case Scope & Objectives
            </label>
            <textarea
              rows={4}
              placeholder="Describe the context of the investigation (e.g. alleged spear-phishing incident, spoofed sender, payroll redirection)..."
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 outline-none transition resize-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/cases')}
              className="px-5 py-2.5 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850 font-semibold text-xs transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/10 transition flex items-center gap-2"
            >
              {submitting ? 'Initializing Case...' : 'Create Case & Ingest Evidence'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
