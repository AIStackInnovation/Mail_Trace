import React from 'react';

interface SeverityBadgeProps {
  severity?: string | null;
  score?: number | null;
  size?: 'sm' | 'md' | 'lg';
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity = 'Low', score, size = 'md' }) => {
  const sev = (severity || 'Low').toLowerCase();

  let bgClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  let dotClass = 'bg-emerald-400';

  if (sev === 'moderate' || sev === 'medium') {
    bgClass = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    dotClass = 'bg-amber-400';
  } else if (sev === 'high') {
    bgClass = 'bg-orange-500/10 text-orange-400 border-orange-500/30';
    dotClass = 'bg-orange-400';
  } else if (sev === 'critical') {
    bgClass = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    dotClass = 'bg-rose-400 animate-pulse';
  }

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5 font-semibold'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full font-medium ${bgClass} ${sizeClasses[size]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      <span>{severity || 'Normal'}</span>
      {typeof score === 'number' && (
        <span className="opacity-80 font-mono text-[10px]">({score}/100)</span>
      )}
    </span>
  );
};
