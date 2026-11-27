import React from 'react';
import { ShieldAlert, Terminal, Lock, Cpu, Database, Award, CheckCircle2 } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">
              MAIL<span className="text-cyan-400">TRACE</span> System Architecture
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Digital Email Forensics & Investigation System • MSc Project Reference
            </p>
          </div>
        </div>
      </div>

      {/* Forensic Disclaimers & Viva Notes */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Award className="w-4 h-4 text-cyan-400" /> Academic & Viva Defense Principles
        </h2>
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            • <strong>Software-Only Digital Forensics:</strong> MailTrace operates purely on user-provided, exported RFC 822 <code className="text-cyan-400 font-mono">.eml</code> evidence files without accessing external mailbox APIs, sniffing networks, or cracking accounts.
          </p>
          <p>
            • <strong>Evidence Immutability:</strong> Original files are stored in read-only directories, and cryptographic SHA-256 and MD5 hashes are generated immediately upon ingestion to ensure chain-of-custody integrity.
          </p>
          <p>
            • <strong>Transparent Rule-Based Heuristics:</strong> MailTrace relies on deterministic forensic rules (Reply-To mismatch, cross-domain routing, magic byte signature vs extension mismatch, urgency phraseology) rather than opaque black-box models.
          </p>
          <p>
            • <strong>Non-Accusatory Context:</strong> Technical artifacts like observed relay IPs and missing SPF/DKIM headers are highlighted as technical indicators, acknowledging that headers can be manipulated or affected by upstream forwarding.
          </p>
        </div>
      </div>

      {/* Architecture Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-cyan-400 w-fit">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-slate-100 uppercase">Forensic Backend</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            FastAPI + Python email policy parser, hashlib cryptographic engine, and ReportLab PDF document generator.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 w-fit">
            <Database className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-slate-100 uppercase">Storage & Indexing</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            MongoDB with PyMongo for indexing cases, evidence, headers, and heuristic indicators with instant fallback mode.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-indigo-400 w-fit">
            <Terminal className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-slate-100 uppercase">Investigator UI</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            React 18 + TypeScript + Vite + Tailwind CSS + Recharts for interactive telemetry and hop chain inspection.
          </p>
        </div>
      </div>
    </div>
  );
};
