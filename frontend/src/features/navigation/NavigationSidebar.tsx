import React, { useState } from 'react';
import { NodeItem, RouteResult, Building, Floor } from '../../types';
import {
  Search,
  Navigation,
  MapPin,
  Clock,
  Footprints,
  Accessibility,
  RotateCcw,
  Sparkles,
  Compass,
} from 'lucide-react';

interface NavigationSidebarProps {
  nodes: NodeItem[];
  buildings: Building[];
  floors: Floor[];
  fromNodeId: string | null;
  toNodeId: string | null;
  onSelectFromNode: (nodeId: string) => void;
  onSelectToNode: (nodeId: string) => void;
  isAccessible: boolean;
  onToggleAccessible: () => void;
  onCalculateRoute: () => void;
  routeResult: RouteResult | null;
  isLoading: boolean;
  errorMessage: string | null;
  onResetRoute: () => void;
}

export const NavigationSidebar: React.FC<NavigationSidebarProps> = ({
  nodes,
  buildings,
  floors,
  fromNodeId,
  toNodeId,
  onSelectFromNode,
  onSelectToNode,
  isAccessible,
  onToggleAccessible,
  onCalculateRoute,
  routeResult,
  isLoading,
  errorMessage,
  onResetRoute,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredNodes = nodes.filter((n) => {
    const matchesSearch =
      n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.category && n.category.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = !selectedCategory || n.category === selectedCategory || n.type === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const categories = ['All', 'Lab', 'Classroom', 'Office', 'Vertical', 'Amenities', 'Dining'];

  const getFloorName = (floorId: string) => {
    const f = floors.find((fl) => fl.id === floorId);
    const b = buildings.find((bl) => bl.id === f?.buildingId);
    return f ? `${b?.name.split(' ')[0] || ''} - ${f.name}` : floorId;
  };

  return (
    <aside className="w-full lg:w-96 bg-slate-900/90 backdrop-blur-md border-r border-slate-800 flex flex-col h-full z-20 shadow-xl overflow-hidden">
      
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/60">
        <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
          <Navigation className="w-4 h-4" /> Campus Route Planner
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* Destination & Location Selection Controls */}
        <div className="space-y-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
          
          {/* From Location Input */}
          <div>
            <label className="block text-xs font-semibold text-emerald-400 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Start Location</span>
              {fromNodeId && <span className="text-[10px] text-emerald-500 font-mono">Selected</span>}
            </label>
            <select
              value={fromNodeId || ''}
              onChange={(e) => onSelectFromNode(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
            >
              <option value="">-- Choose Start Node --</option>
              {nodes.map((node) => (
                <option key={`from-${node.id}`} value={node.id}>
                  {node.name} ({getFloorName(node.floorId)})
                </option>
              ))}
            </select>
          </div>

          {/* To Location Input */}
          <div>
            <label className="block text-xs font-semibold text-rose-400 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Destination</span>
              {toNodeId && <span className="text-[10px] text-rose-500 font-mono">Selected</span>}
            </label>
            <select
              value={toNodeId || ''}
              onChange={(e) => onSelectToNode(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-rose-500 transition-colors"
            >
              <option value="">-- Choose Destination Node --</option>
              {nodes.map((node) => (
                <option key={`to-${node.id}`} value={node.id}>
                  {node.name} ({getFloorName(node.floorId)})
                </option>
              ))}
            </select>
          </div>

          {/* Accessible Route Toggle */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <Accessibility className={`w-4 h-4 ${isAccessible ? 'text-indigo-400' : 'text-slate-500'}`} />
              <span className="text-xs font-medium text-slate-300">Wheelchair Accessible</span>
            </div>
            <button
              type="button"
              onClick={onToggleAccessible}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isAccessible ? 'bg-indigo-600' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isAccessible ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={onCalculateRoute}
              disabled={!fromNodeId || !toNodeId || isLoading}
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-xs rounded-lg transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span>Computing Route...</span>
              ) : (
                <>
                  <Compass className="w-4 h-4" />
                  <span>Find Route</span>
                </>
              )}
            </button>
            {routeResult && (
              <button
                onClick={onResetRoute}
                title="Reset Route"
                className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-300">
            {errorMessage}
          </div>
        )}

        {/* Route Metrics Summary Card */}
        {routeResult && (
          <div className="bg-gradient-to-br from-indigo-950/80 to-slate-900 p-4 rounded-xl border border-indigo-500/30 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-indigo-500/20 pb-2">
              <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Optimal Path Found
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-400/30">
                {routeResult.isAccessible ? 'Accessible Path' : 'Standard Path'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center justify-center gap-1">
                  <Footprints className="w-3 h-3 text-indigo-400" /> Distance
                </div>
                <div className="text-lg font-extrabold text-white mt-0.5">
                  {routeResult.totalDistanceMeters} <span className="text-xs font-normal text-slate-400">m</span>
                </div>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3 text-emerald-400" /> Walk Time
                </div>
                <div className="text-lg font-extrabold text-white mt-0.5">
                  ~{Math.ceil(routeResult.totalWalkTimeSeconds / 60)} <span className="text-xs font-normal text-slate-400">min</span>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-300 space-y-1 pt-1">
              <div className="flex items-center justify-between">
                <span>Floors Traversed:</span>
                <span className="font-bold text-indigo-300">{routeResult.floorsInvolved.length} Levels</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Vertical Transport:</span>
                <span className="font-semibold text-slate-200">
                  {routeResult.usesElevator ? 'Elevator A' : routeResult.usesStairs ? 'Stairs A' : 'Level Walk'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Step-by-Step Directions */}
        {routeResult && routeResult.instructions.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              Turn-by-Turn Directions
            </h3>
            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {routeResult.instructions.map((step) => (
                <div
                  key={`step-${step.stepNumber}`}
                  className="p-2.5 bg-slate-950/60 hover:bg-slate-800/60 rounded-lg border border-slate-800 text-xs text-slate-200 flex items-start gap-2.5 transition-colors"
                >
                  <span className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 text-[10px] font-bold flex items-center justify-center shrink-0 border border-indigo-500/30 mt-0.5">
                    {step.stepNumber}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium text-slate-100">{step.instruction}</p>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                      {getFloorName(step.floorId)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search & Category Explorer */}
        <div className="space-y-2.5 pt-2 border-t border-slate-800">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            Search Campus Locations
          </h3>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search CSE Lab, Library, HOD..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto py-1 text-[11px]">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat === 'All' ? null : cat)}
                className={`px-2.5 py-1 rounded-md transition-colors shrink-0 ${
                  (cat === 'All' && !selectedCategory) || selectedCategory === cat
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {filteredNodes.slice(0, 15).map((node) => (
              <div
                key={`search-${node.id}`}
                className="p-2 bg-slate-950/40 hover:bg-slate-800/80 rounded-lg border border-slate-800/60 flex items-center justify-between text-xs transition-colors"
              >
                <div>
                  <span className="font-semibold text-slate-200 block">{node.name}</span>
                  <span className="text-[10px] text-slate-400">{getFloorName(node.floorId)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onSelectFromNode(node.id)}
                    className="px-2 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 text-[10px] font-bold rounded border border-emerald-800"
                  >
                    From
                  </button>
                  <button
                    onClick={() => onSelectToNode(node.id)}
                    className="px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 text-[10px] font-bold rounded border border-rose-800"
                  >
                    To
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </aside>
  );
};
