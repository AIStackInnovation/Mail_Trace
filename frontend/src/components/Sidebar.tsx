import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  ShieldAlert, 
  LayoutDashboard, 
  FolderLock, 
  UploadCloud, 
  Clock, 
  FileText, 
  Info, 
  Search,
  Lock
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/cases', label: 'Cases & Investigations', icon: FolderLock },
    { to: '/upload', label: 'Evidence Ingestion', icon: UploadCloud },
    { to: '/timeline', label: 'Routing & Timelines', icon: Clock },
    { to: '/reports', label: 'Forensic Reports', icon: FileText },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 select-none">
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800/80 gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm tracking-wider text-slate-100 flex items-center gap-1">
              MAIL<span className="text-cyan-400">TRACE</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-tight uppercase">Email Forensics System</p>
          </div>
        </div>

        {/* Navigation links */}
        <div className="px-3 py-4">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">Investigation Core</div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* System info / Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <NavLink
          to="/about"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition ${
              isActive ? 'text-cyan-400' : 'text-slate-400 hover:text-slate-200'
            }`
          }
        >
          <Info className="w-4 h-4" />
          <span>System Architecture & Viva</span>
        </NavLink>
        <div className="mt-3 px-3 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span className="flex items-center gap-1">
            <Lock className="w-3 h-3 text-emerald-400" /> Offline Verified
          </span>
          <span>v1.0.0</span>
        </div>
      </div>
    </aside>
  );
};
