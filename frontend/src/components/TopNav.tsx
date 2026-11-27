import React from 'react';
import { ShieldCheck, Database, FileTerminal } from 'lucide-react';

export const TopNav: React.FC = () => {
  return (
    <header className="h-16 bg-slate-900/80 backdrop-blur border-b border-slate-800 px-6 flex items-center justify-between z-10">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded border border-slate-700/50">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          MSc Academic Forensics Platform
        </span>
      </div>

      <div className="flex items-center gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-1.5 font-mono text-[11px] bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Engine: RFC 822 / Python email</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          <span>MongoDB / PyMongo</span>
        </div>
      </div>
    </header>
  );
};
