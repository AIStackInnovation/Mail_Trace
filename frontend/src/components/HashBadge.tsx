import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface HashBadgeProps {
  label?: string;
  hash: string;
  truncate?: boolean;
}

export const HashBadge: React.FC<HashBadgeProps> = ({ label, hash, truncate = false }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const displayText = truncate && hash.length > 20 ? `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}` : hash;

  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-xs text-slate-300 group hover:border-slate-700 transition">
      {label && <span className="text-slate-500 font-sans uppercase text-[10px] font-semibold">{label}:</span>}
      <span className="text-cyan-400 select-all" title={hash}>{displayText}</span>
      <button
        onClick={handleCopy}
        className="p-0.5 text-slate-500 hover:text-slate-200 transition focus:outline-none"
        title="Copy hash"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />}
      </button>
    </div>
  );
};
