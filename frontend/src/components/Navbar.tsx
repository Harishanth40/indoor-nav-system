import React from 'react';
import { Compass, Radio, Shield } from 'lucide-react';

interface NavbarProps {
  onOpenPositioningModal: () => void;
  onToggleAdmin: () => void;
  isAdminOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenPositioningModal,
  onToggleAdmin,
  isAdminOpen,
}) => {
  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-4 py-3 shadow-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand logo & title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 ring-1 ring-white/20">
            <Compass className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                NaviCollege AI
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                Major Project Prototype
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Indoor Positioning & Multi-Floor Pathfinding</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          
          {/* Simulate Location AI Button */}
          <button
            onClick={onOpenPositioningModal}
            className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs rounded-lg transition-all shadow-md shadow-emerald-900/20 active:scale-95 group border border-emerald-400/20"
          >
            <Radio className="w-4 h-4 text-emerald-200 animate-pulse group-hover:scale-110 transition-transform" />
            <span>Simulate My Location (AI)</span>
          </button>

          {/* Admin Dashboard Toggle */}
          <button
            onClick={onToggleAdmin}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all active:scale-95 ${
              isAdminOpen
                ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-500/30'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Shield className="w-4 h-4 text-indigo-400" />
            <span>{isAdminOpen ? 'Close Admin' : 'Admin Panel'}</span>
          </button>

          {/* System status pill */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-950/80 border border-slate-800 rounded-lg text-xs font-mono text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>Dijkstra + KNN Ready</span>
          </div>

        </div>
      </div>
    </header>
  );
};
