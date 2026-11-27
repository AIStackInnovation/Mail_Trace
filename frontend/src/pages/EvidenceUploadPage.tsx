import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  UploadCloud, 
  FileCheck, 
  AlertCircle, 
  ShieldAlert, 
  FolderLock, 
  CheckCircle2, 
  ArrowRight,
  FileCode2,
  Lock
} from 'lucide-react';
import { apiService } from '../services/api';
import { Case, FullInvestigationAnalysis } from '../types/forensic';
import { HashBadge } from '../components/HashBadge';
import { SeverityBadge } from '../components/SeverityBadge';

export const EvidenceUploadPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const caseIdParam = searchParams.get('caseId') || '';

  const [cases, setCases] = useState<Case[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState(caseIdParam);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<FullInvestigationAnalysis | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadCases = async () => {
      try {
        const data = await apiService.getCases();
        setCases(data);
        if (!selectedCaseId && data.length > 0) {
          setSelectedCaseId(data[0].case_id);
        }
      } catch (err: any) {
        setError('Failed to fetch existing cases');
      }
    };
    loadCases();
  }, [selectedCaseId]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const validateFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.eml') && !file.name.toLowerCase().endsWith('.msg') && !file.name.toLowerCase().endsWith('.txt')) {
      setError('Invalid evidence file format. Please upload an RFC 822 .eml file.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const handleUploadAndAnalyze = async () => {
    if (!selectedCaseId) {
      setError('Please select or create an investigation case first.');
      return;
    }
    if (!selectedFile) {
      setError('Please select a .eml email evidence file.');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      const result = await apiService.uploadEvidence(selectedCaseId, selectedFile);
      setAnalysisResult(result);
    } catch (err: any) {
      setError(err.message || 'Forensic ingestion encountered an error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Email Evidence Ingestion</h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload exported <code className="text-cyan-400 font-mono">.eml</code> evidence files. MailTrace guarantees immutable original evidence hashing (SHA-256/MD5), header parsing, and heuristic indicator evaluation.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-3 text-rose-400 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Box */}
      {!analysisResult ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 space-y-6">
          {/* Case Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Assign to Investigation Case <span className="text-rose-400">*</span>
            </label>
            {cases.length > 0 ? (
              <select
                value={selectedCaseId}
                onChange={(e) => setSelectedCaseId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-4 py-3 text-sm text-slate-100 outline-none transition cursor-pointer"
              >
                {cases.map((c) => (
                  <option key={c.case_id} value={c.case_id}>
                    {c.case_id} — {c.case_name} (Investigator: {c.investigator})
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-400 flex items-center justify-between">
                <span>No active cases found. Create a case before uploading evidence.</span>
                <button
                  onClick={() => navigate('/cases/create')}
                  className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded text-xs transition"
                >
                  Create Case
                </button>
              </div>
            )}
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition flex flex-col items-center justify-center gap-4 ${
              dragActive
                ? 'border-cyan-400 bg-cyan-500/5'
                : 'border-slate-800 hover:border-slate-700 bg-slate-950/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".eml,.msg,.txt"
              className="hidden"
              onChange={handleFileChange}
            />

            <div className="p-4 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <UploadCloud className="w-8 h-8" />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-200">
                {selectedFile ? selectedFile.name : 'Click to select or drag and drop .eml evidence file'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {selectedFile
                  ? `${(selectedFile.size / 1024).toFixed(1)} KB • Ready for cryptographic hashing`
                  : 'Standard MIME RFC 822 formatted email evidence files up to 25MB'}
              </p>
            </div>
          </div>

          {/* Forensic Integrity Banner */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg flex items-start gap-3 text-xs text-slate-400">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-300">Forensic Immutability Guarantee</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                The evidence file will be stored in read-only isolation. SHA-256 and MD5 cryptographic hashes will be computed immediately to establish non-repudiation.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={!selectedFile || uploading || !selectedCaseId}
              onClick={handleUploadAndAnalyze}
              className="px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/10 transition flex items-center gap-2"
            >
              {uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Processing Forensic Ingestion Pipeline...</span>
                </>
              ) : (
                <>
                  <FileCheck className="w-4 h-4" />
                  <span>Ingest & Run Forensic Pipeline</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Post-Upload Ingestion Confirmation */
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 space-y-6 animate-in fade-in duration-300">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Forensic Ingestion Successful</h2>
              <p className="text-xs text-slate-400">Evidence securely indexed and analyzed without modification.</p>
            </div>
          </div>

          {/* Evidence Meta Card */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-850 pb-3">
              <div>
                <span className="text-[11px] text-slate-500 uppercase font-bold">Evidence ID</span>
                <p className="font-mono text-xs font-bold text-cyan-400">{analysisResult.evidence.evidence_id}</p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 uppercase font-bold">Case</span>
                <p className="font-mono text-xs text-slate-300">{analysisResult.case_id}</p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 uppercase font-bold">Filename</span>
                <p className="text-xs text-slate-200">{analysisResult.evidence.filename}</p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 uppercase font-bold">Risk Assessment</span>
                <div className="mt-0.5">
                  <SeverityBadge severity={analysisResult.risk_score.severity} score={analysisResult.risk_score.total_score} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <span className="text-slate-400">SHA-256 Evidence Hash:</span>
                <HashBadge hash={analysisResult.evidence.sha256} />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <span className="text-slate-400">MD5 Hash:</span>
                <HashBadge hash={analysisResult.evidence.md5} />
              </div>
            </div>
          </div>

          {/* Summary Findings */}
          <div className="p-4 bg-slate-850/60 border border-slate-800 rounded-lg">
            <p className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Executive Forensic Findings</p>
            <p className="text-xs text-slate-400 leading-relaxed">{analysisResult.summary_findings}</p>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => {
                setAnalysisResult(null);
                setSelectedFile(null);
              }}
              className="px-4 py-2 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold transition"
            >
              Upload Another Evidence Item
            </button>

            <button
              onClick={() => navigate(`/cases/${analysisResult.case_id}?evidence=${analysisResult.evidence.evidence_id}`)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/10 transition"
            >
              <span>Proceed to Full Investigation Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
