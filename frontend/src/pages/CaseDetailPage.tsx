import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { 
  FolderLock, 
  Mail, 
  FileText, 
  Paperclip, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  Download, 
  Hash, 
  ArrowLeft,
  ExternalLink,
  Layers,
  Copy,
  Check,
  Server,
  FileCode,
  FileCheck2,
  RefreshCw,
  Plus
} from 'lucide-react';

import { apiService } from '../services/api';
import { Case, EvidenceMetadata, FullInvestigationAnalysis, HeaderDetail } from '../types/forensic';
import { HashBadge } from '../components/HashBadge';
import { SeverityBadge } from '../components/SeverityBadge';

export const CaseDetailPage: React.FC = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const evidenceParam = searchParams.get('evidence') || '';
  const tabParam = searchParams.get('tab') || 'overview';

  const [currentCase, setCurrentCase] = useState<Case | null>(null);
  const [evidenceList, setEvidenceList] = useState<EvidenceMetadata[]>([]);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string>(evidenceParam);
  const [analysis, setAnalysis] = useState<FullInvestigationAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>(tabParam);
  const [headerFilter, setHeaderFilter] = useState('ALL');

  // Load Case & Evidence list
  useEffect(() => {
    if (!caseId) return;
    const loadCase = async () => {
      try {
        setLoading(true);
        const [c, evs] = await Promise.all([
          apiService.getCase(caseId),
          apiService.getCaseEvidence(caseId)
        ]);
        setCurrentCase(c);
        setEvidenceList(evs);

        // Select evidence item
        if (evidenceParam && evs.some(e => e.evidence_id === evidenceParam)) {
          setSelectedEvidenceId(evidenceParam);
        } else if (evs.length > 0) {
          setSelectedEvidenceId(evs[0].evidence_id);
          setSearchParams({ evidence: evs[0].evidence_id, tab: activeTab });
        }
      } catch (err) {
        console.error('Failed to load case detail:', err);
      } finally {
        setLoading(false);
      }
    };
    loadCase();
  }, [caseId]);

  // Load analysis for selected evidence
  useEffect(() => {
    if (!selectedEvidenceId) {
      setAnalysis(null);
      return;
    }
    const loadAnalysis = async () => {
      try {
        const data = await apiService.getAnalysis(selectedEvidenceId);
        setAnalysis(data);
      } catch (err) {
        console.error('Failed to load analysis for evidence:', err);
      }
    };
    loadAnalysis();
  }, [selectedEvidenceId]);

  const handleSelectEvidence = (evId: string) => {
    setSelectedEvidenceId(evId);
    setSearchParams({ evidence: evId, tab: activeTab });
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (selectedEvidenceId) {
      setSearchParams({ evidence: selectedEvidenceId, tab });
    } else {
      setSearchParams({ tab });
    }
  };

  if (loading && !currentCase) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-sm text-slate-400 font-mono">Loading investigation workspace...</p>
        </div>
      </div>
    );
  }

  if (!currentCase) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-rose-400">Case not found.</p>
        <Link to="/cases" className="text-xs text-cyan-400 underline mt-2 inline-block">Return to Cases</Link>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: ShieldCheck },
    { id: 'evidence', label: 'Evidence Integrity', icon: Hash },
    { id: 'email', label: 'Email Content', icon: Mail },
    { id: 'headers', label: `Headers (${analysis?.headers.length || 0})`, icon: Layers },
    { id: 'attachments', label: `Attachments (${analysis?.attachments.length || 0})`, icon: Paperclip },
    { id: 'routing', label: `Routing & Hops (${analysis?.routing.length || 0})`, icon: Server },
    { id: 'timeline', label: 'Timeline', icon: Clock },
    { id: 'indicators', label: `Indicators (${analysis?.indicators.length || 0})`, icon: AlertTriangle },
    { id: 'report', label: 'Forensic PDF', icon: Download },
  ];

  const filteredHeaders = analysis?.headers.filter(h => {
    if (headerFilter === 'ALL') return true;
    return h.category.toLowerCase().includes(headerFilter.toLowerCase());
  }) || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <button onClick={() => navigate('/cases')} className="hover:text-slate-200 flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Cases
            </button>
            <span>/</span>
            <span className="font-mono text-cyan-400 font-semibold">{currentCase.case_id}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-slate-100">{currentCase.case_name}</h1>
            {analysis && (
              <SeverityBadge severity={analysis.risk_score.severity} score={analysis.risk_score.total_score} />
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={`/upload?caseId=${currentCase.case_id}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Ingest .EML Evidence</span>
          </Link>
          {selectedEvidenceId && (
            <a
              href={apiService.getReportDownloadUrl(selectedEvidenceId)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/10 transition"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF Report</span>
            </a>
          )}
        </div>
      </div>

      {/* Evidence Selector Bar if multiple evidence exist */}
      {evidenceList.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">Evidence Files:</span>
          {evidenceList.map((ev) => (
            <button
              key={ev.evidence_id}
              onClick={() => handleSelectEvidence(ev.evidence_id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium shrink-0 flex items-center gap-2 border transition ${
                selectedEvidenceId === ev.evidence_id
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-cyan-400" />
              <span>{ev.filename}</span>
              <span className="text-[10px] text-slate-500">({(ev.file_size / 1024).toFixed(1)} KB)</span>
            </button>
          ))}
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="border-b border-slate-800 flex items-center gap-1 overflow-x-auto pb-px">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition ${
                isActive
                  ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {!analysis ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-xl">
          <FileCheck2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-300">No evidence items in this case yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Upload an exported .eml evidence file to view forensic header analysis, routing diagrams, attachment signatures, and risk scores.
          </p>
          <div className="mt-4">
            <Link
              to={`/upload?caseId=${currentCase.case_id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
            >
              <Plus className="w-4 h-4" />
              <span>Upload .EML Evidence</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Summary Hero Banner */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Risk Score Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Investigation Risk Score</h2>
                    <SeverityBadge severity={analysis.risk_score.severity} />
                  </div>

                  <div className="my-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold text-slate-100 font-mono">
                        {analysis.risk_score.total_score}
                      </span>
                      <span className="text-sm text-slate-500 font-mono">/ 100</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 font-medium">
                      Severity: <strong className="text-slate-200">{analysis.risk_score.severity}</strong> ({analysis.indicators.length} Heuristic Triggers)
                    </p>
                  </div>

                  <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        analysis.risk_score.total_score <= 20
                          ? 'bg-emerald-500'
                          : analysis.risk_score.total_score <= 50
                          ? 'bg-amber-500'
                          : analysis.risk_score.total_score <= 75
                          ? 'bg-orange-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.max(5, analysis.risk_score.total_score)}%` }}
                    />
                  </div>
                </div>

                {/* Executive Findings */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Forensic Assessment & Summary</h2>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {analysis.summary_findings}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800/80 text-xs">
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase font-bold">Sender</span>
                      <p className="text-slate-200 font-mono truncate">{analysis.email.from_address}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase font-bold">Attachments</span>
                      <p className="text-slate-200 font-mono">{analysis.attachments.length} extracted</p>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase font-bold">Relay Hops</span>
                      <p className="text-slate-200 font-mono">{analysis.routing.length} hops</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Indicator Quick Preview */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider">Triggered Heuristic Indicators</h2>
                  <button onClick={() => handleTabChange('indicators')} className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold">
                    View Full Rule Engine →
                  </button>
                </div>

                {analysis.indicators.length > 0 ? (
                  <div className="space-y-2.5">
                    {analysis.indicators.map((ind) => (
                      <div key={ind.rule_id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-cyan-400 font-bold">{ind.rule_id}</span>
                            <span className="text-xs font-bold text-slate-200">{ind.name}</span>
                          </div>
                          <p className="text-[11px] text-slate-400">{ind.explanation}</p>
                        </div>
                        <div className="shrink-0 flex items-center gap-3">
                          <span className="font-mono text-xs text-amber-400 font-bold">+{ind.score} pts</span>
                          <SeverityBadge severity={ind.severity} size="sm" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-mono">No suspicious indicators triggered.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: EVIDENCE INTEGRITY */}
          {activeTab === 'evidence' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-100">Cryptographic Evidence Integrity</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verification of raw .eml file hashes to guarantee chain of custody and evidentiary non-repudiation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase">SHA-256 Primary Hash</span>
                    <span className="text-[10px] text-emerald-400 font-mono">Forensically Secure</span>
                  </div>
                  <HashBadge hash={analysis.evidence.sha256} />
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase">MD5 Legacy Hash</span>
                    <span className="text-[10px] text-slate-500 font-mono">Compatibility Only</span>
                  </div>
                  <HashBadge hash={analysis.evidence.md5} />
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Evidence Ingestion Metadata</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 font-bold">Evidence ID</span>
                    <p className="font-mono text-cyan-400 mt-0.5">{analysis.evidence.evidence_id}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">Original Filename</span>
                    <p className="text-slate-200 mt-0.5">{analysis.evidence.filename}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">File Size</span>
                    <p className="text-slate-200 font-mono mt-0.5">{analysis.evidence.file_size.toLocaleString()} bytes</p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">Ingestion Timestamp</span>
                    <p className="text-slate-200 font-mono mt-0.5">{analysis.evidence.uploaded_at}</p>
                  </div>
                </div>
              </div>

              {analysis.evidence.is_duplicate && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center gap-3 text-amber-400 text-xs">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="font-bold">Potential Duplicate Evidence Detected</p>
                    <p className="text-[11px] opacity-90 mt-0.5">
                      This identical SHA-256 hash matches previously ingested evidence items: {analysis.evidence.duplicate_of?.join(', ')}.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: EMAIL CONTENT */}
          {activeTab === 'email' && (
            <div className="space-y-6">
              {/* Header summary cards */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 font-bold uppercase text-[10px]">From</span>
                    <p className="text-slate-200 font-mono mt-0.5 bg-slate-950 p-2.5 rounded border border-slate-850 select-all">
                      {analysis.email.from_address}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold uppercase text-[10px]">To</span>
                    <p className="text-slate-200 font-mono mt-0.5 bg-slate-950 p-2.5 rounded border border-slate-850 select-all">
                      {analysis.email.to_addresses.join(', ') || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold uppercase text-[10px]">Reply-To</span>
                    <p className="text-slate-200 font-mono mt-0.5 bg-slate-950 p-2.5 rounded border border-slate-850 select-all">
                      {analysis.email.reply_to || 'None declared'}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold uppercase text-[10px]">Subject</span>
                    <p className="text-slate-100 font-semibold mt-0.5 bg-slate-950 p-2.5 rounded border border-slate-850">
                      {analysis.email.subject}
                    </p>
                  </div>
                </div>
              </div>

              {/* Extracted URLs & Domains */}
              {analysis.body_analysis.urls.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
                  <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Extracted Hyperlinks ({analysis.body_analysis.urls.length})
                  </h2>
                  <div className="space-y-2">
                    {analysis.body_analysis.urls.map((u, idx) => (
                      <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-cyan-400 select-all truncate">{u.url}</span>
                          <span className="font-mono text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 shrink-0">
                            Domain: {u.domain}
                          </span>
                        </div>
                        {u.context && (
                          <p className="text-[11px] text-slate-500 italic">Context: {u.context}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sanitized Body Viewer */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
                <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Sanitized Message Body (Read-Only)</h2>
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto select-text">
                  {analysis.email.body_plain || analysis.email.body_html_sanitized || '(Empty body)'}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HEADERS */}
          {activeTab === 'headers' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-100">Technical Header Analysis</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Categorized email RFC 822 headers with educational forensic explanations.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={headerFilter}
                    onChange={(e) => setHeaderFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none cursor-pointer"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="Sender">Sender Information</option>
                    <option value="Recipient">Recipient Information</option>
                    <option value="Routing">Routing Information</option>
                    <option value="Authentication">Authentication Information</option>
                    <option value="Technical">Technical Headers</option>
                  </select>
                </div>
              </div>

              <div className="divide-y divide-slate-800">
                {filteredHeaders.map((hdr, idx) => (
                  <div key={idx} className="py-4 space-y-1.5 first:pt-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-cyan-400">{hdr.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-medium">
                          {hdr.category}
                        </span>
                      </div>
                      {hdr.is_suspicious && (
                        <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/30">
                          Flagged Pattern
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs text-slate-200 bg-slate-950 p-2.5 rounded border border-slate-850 select-all break-all">
                      {hdr.value}
                    </p>
                    <p className="text-[11px] text-slate-400 italic">
                      ℹ {hdr.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: ATTACHMENTS */}
          {activeTab === 'attachments' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-100">Attachment Forensic Analysis</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Inspection of magic byte headers, cryptographic signatures, and file type vs extension mismatch heuristics.
                </p>
              </div>

              {analysis.attachments.length > 0 ? (
                <div className="space-y-4">
                  {analysis.attachments.map((att) => (
                    <div key={att.attachment_id} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-850 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400">
                            <Paperclip className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-slate-100">{att.filename}</h3>
                            <p className="text-[11px] text-slate-500 font-mono">
                              {(att.size / 1024).toFixed(1)} KB • Declared MIME: {att.mime_type}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {att.is_extension_mismatch && (
                            <span className="px-2.5 py-1 rounded bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5" /> Extension Mismatch
                            </span>
                          )}
                          {att.is_executable_or_script && (
                            <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
                              Executable/Script
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Magic signature results */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                          <span className="text-slate-500 font-bold uppercase text-[10px]">Detected True Signature</span>
                          <p className="text-slate-200 font-medium mt-0.5">{att.detected_type}</p>
                        </div>
                        <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                          <span className="text-slate-500 font-bold uppercase text-[10px]">Declared Extension</span>
                          <p className="text-slate-200 font-mono mt-0.5">{att.file_extension || '(None)'}</p>
                        </div>
                      </div>

                      {/* Hashes */}
                      <div className="space-y-2 pt-2 border-t border-slate-850">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                          <span className="text-slate-400">SHA-256 Hash:</span>
                          <HashBadge hash={att.sha256} />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                          <span className="text-slate-400">MD5 Hash:</span>
                          <HashBadge hash={att.md5} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-10 text-center text-slate-500 font-mono text-xs">
                  No attachments were included in this email artifact.
                </div>
              )}
            </div>
          )}

          {/* TAB 6: ROUTING & HOPS */}
          {activeTab === 'routing' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-100">Mail Transfer Routing & Hop Chain</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Reconstructed sequence of intermediary Mail Transfer Agents (MTAs) parsed from chronological <code className="text-cyan-400 font-mono">Received</code> headers.
                </p>
              </div>

              {analysis.routing.length > 0 ? (
                <div className="space-y-4">
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
                    {analysis.routing.map((hop) => (
                      <div key={hop.hop_number} className="relative bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                        <span className="absolute -left-6 top-4 w-5 h-5 rounded-full bg-slate-900 border-2 border-cyan-500 flex items-center justify-center text-[10px] font-bold text-cyan-400 font-mono">
                          {hop.hop_number}
                        </span>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-850 pb-2">
                          <span className="text-xs font-bold text-slate-200">
                            Hop #{hop.hop_number}: {hop.from_host} → {hop.by_host}
                          </span>
                          {hop.observed_ip && (
                            <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                              Observed IP: {hop.observed_ip}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-slate-500 text-[10px] uppercase font-bold">Relay Timestamp</span>
                            <p className="text-slate-300 font-mono text-[11px] mt-0.5">{hop.timestamp || 'Not recorded'}</p>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[10px] uppercase font-bold">Protocol</span>
                            <p className="text-slate-300 font-mono text-[11px] mt-0.5">{hop.protocol || 'SMTP / Standard'}</p>
                          </div>
                        </div>

                        <div className="pt-2 text-[10px] font-mono text-slate-500 truncate select-all">
                          Header: {hop.raw_header}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-10 text-center text-slate-500 font-mono text-xs">
                  No standard Received routing headers were found in this evidence.
                </div>
              )}
            </div>
          )}

          {/* TAB 7: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-100">Forensic Event Timeline</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Chronological progression from email generation, server hops, evidence ingestion, to automated analysis.
                </p>
              </div>

              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
                {analysis.timeline.map((evt) => (
                  <div key={evt.event_id} className="relative bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
                    <span className="absolute -left-6 top-4 w-5 h-5 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center text-[10px] font-bold text-cyan-400 font-mono">
                      {evt.order}
                    </span>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-slate-200">{evt.title}</h3>
                      <span className="text-[11px] font-mono text-cyan-400">{evt.timestamp}</span>
                    </div>

                    <p className="text-xs text-slate-400">{evt.description}</p>
                    <p className="text-[10px] text-slate-500 font-mono uppercase">Source: {evt.source}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: SUSPICIOUS INDICATORS */}
          {activeTab === 'indicators' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-100">Rule-Based Suspicious Indicator Engine</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Transparent, deterministic forensic heuristics. Each rule evaluates objective technical attributes without opaque black-box assumptions.
                </p>
              </div>

              {analysis.indicators.length > 0 ? (
                <div className="space-y-4">
                  {analysis.indicators.map((ind) => (
                    <div key={ind.rule_id} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-850 pb-3">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                            {ind.rule_id}
                          </span>
                          <h3 className="text-sm font-bold text-slate-100">{ind.name}</h3>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-amber-400">+{ind.score} Points</span>
                          <SeverityBadge severity={ind.severity} />
                        </div>
                      </div>

                      <div className="text-xs space-y-2">
                        <div>
                          <span className="text-slate-500 font-bold uppercase text-[10px]">Forensic Explanation</span>
                          <p className="text-slate-300 mt-0.5 leading-relaxed">{ind.explanation}</p>
                        </div>
                        <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                          <span className="text-slate-500 font-bold uppercase text-[10px]">Technical Evidence Support</span>
                          <p className="text-cyan-300 font-mono text-[11px] mt-0.5">{ind.evidence_support}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-10 text-center text-slate-500 font-mono text-xs">
                  No suspicious indicators triggered for this evidence artifact.
                </div>
              )}
            </div>
          )}

          {/* TAB 9: REPORT */}
          {activeTab === 'report' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-4">
              <FileText className="w-12 h-12 text-cyan-400 mx-auto" />
              <div>
                <h2 className="text-lg font-bold text-slate-100">Forensic Investigation Report (PDF)</h2>
                <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                  Download a comprehensive, academic-grade investigation report containing case metadata, cryptographic SHA-256 signatures, routing hops, and heuristic scoring.
                </p>
              </div>

              <div className="pt-3">
                <a
                  href={apiService.getReportDownloadUrl(analysis.evidence.evidence_id)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/10 transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Complete PDF Report</span>
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
