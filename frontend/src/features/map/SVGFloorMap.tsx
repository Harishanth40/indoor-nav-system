import React, { useState } from 'react';
import { Building, Floor, NodeItem, RouteResult } from '../../types';
import {
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

interface SVGFloorMapProps {
  buildings: Building[];
  floors: Floor[];
  activeFloorId: string;
  onSelectFloor: (floorId: string) => void;
  nodes: NodeItem[];
  currentLocationNodeId: string | null;
  destinationNodeId: string | null;
  routeResult: RouteResult | null;
  onSelectNode: (node: NodeItem) => void;
  predictedNodeId?: string | null;
}

export const SVGFloorMap: React.FC<SVGFloorMapProps> = ({
  buildings,
  floors,
  activeFloorId,
  onSelectFloor,
  nodes,
  currentLocationNodeId,
  destinationNodeId,
  routeResult,
  onSelectNode,
  predictedNodeId,
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);

  const activeFloor = floors.find((f) => f.id === activeFloorId) || floors[0];
  const activeBuilding = buildings.find((b) => b.id === activeFloor?.buildingId);

  const visibleNodes = nodes.filter((n) => n.floorId === activeFloorId);
  const currentFloorPathNodes = routeResult
    ? routeResult.path.filter((n) => n.floorId === activeFloorId)
    : [];

  const pathPolylinePoints = currentFloorPathNodes.map((n) => `${n.x},${n.y}`).join(' ');

  const floorChangeInstruction = routeResult?.instructions.find(
    (ins) => ins.type === 'elevator' || ins.type === 'stairs'
  );

  const handleZoomIn = () => setZoomLevel((z) => Math.min(z + 0.25, 2.5));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 0.25, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-950 rounded-2xl border border-slate-800/80 shadow-2xl overflow-hidden">
      
      {/* Top Map Control Bar */}
      <div className="bg-slate-900/90 backdrop-blur-md px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 z-10">
        
        {/* Floor Selection Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-indigo-400" /> Floor:
          </span>
          {floors.map((floor) => {
            const isSelected = floor.id === activeFloorId;
            const b = buildings.find((building) => building.id === floor.buildingId);
            const hasRouteOnFloor = routeResult?.floorsInvolved.includes(floor.id);

            return (
              <button
                key={floor.id}
                onClick={() => onSelectFloor(floor.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/50'
                }`}
              >
                <span>{b?.name.split(' ')[0] || ''} {floor.name}</span>
                {hasRouteOnFloor && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 rounded-lg p-1">
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-1.5 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="p-1.5 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            title="Reset Zoom"
            className="p-1.5 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-mono text-slate-400 px-2 border-l border-slate-800">
            {Math.round(zoomLevel * 100)}%
          </span>
        </div>
      </div>

      {/* Multi-Floor Banner */}
      {routeResult && routeResult.floorsInvolved.length > 1 && (
        <div className="bg-indigo-950/90 border-b border-indigo-500/30 px-4 py-2 text-xs flex items-center justify-between text-indigo-200 z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-spin-slow" />
            <span>
              <strong>Multi-Floor Route:</strong> Traverses {routeResult.floorsInvolved.length} levels (
              {routeResult.usesElevator ? 'Elevator A' : 'Stairs A'})
            </span>
          </div>
          {floorChangeInstruction && (
            <button
              onClick={() => onSelectFloor(floorChangeInstruction.floorId)}
              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[11px] rounded transition-colors flex items-center gap-1"
            >
              <span>View Connection Level</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Main Interactive SVG Map Canvas */}
      <div className="flex-1 w-full h-full overflow-auto relative p-4 flex items-center justify-center bg-slate-950/60">
        <div
          className="transition-transform duration-300 ease-out origin-center"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          <svg
            width="1000"
            height="650"
            viewBox="0 0 1000 650"
            className="w-[1000px] h-[650px] bg-slate-900/80 rounded-2xl border border-slate-800 shadow-inner select-none"
          >
            <defs>
              <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.8" opacity="0.6" />
              </pattern>
              <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>
            </defs>

            <rect width="1000" height="650" fill="url(#gridPattern)" />

            {/* Architectural Layout Blueprint Lines */}
            {activeFloorId.startsWith('b1') && (
              <g id="b1-blueprint" opacity="0.85">
                <rect x="60" y="80" width="880" height="490" rx="16" fill="#0f172a" stroke="#334155" strokeWidth="3" />
                <rect x="80" y="310" width="840" height="80" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                <rect x="280" y="100" width="160" height="180" rx="8" fill="#131c31" stroke="#334155" strokeWidth="1.5" />
                <rect x="460" y="100" width="180" height="180" rx="8" fill="#131c31" stroke="#334155" strokeWidth="1.5" />
                <rect x="660" y="100" width="180" height="180" rx="8" fill="#131c31" stroke="#334155" strokeWidth="1.5" />
                <rect x="280" y="410" width="160" height="140" rx="8" fill="#131c31" stroke="#334155" strokeWidth="1.5" />
                <rect x="460" y="410" width="180" height="140" rx="8" fill="#131c31" stroke="#334155" strokeWidth="1.5" />
                <rect x="760" y="180" width="80" height="80" rx="6" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
                <text x="800" y="225" textAnchor="middle" fill="#a5b4fc" fontSize="11" fontWeight="bold">ELEVATOR A</text>
                <rect x="760" y="310" width="80" height="80" rx="6" fill="#311313" stroke="#f43f5e" strokeWidth="2" />
                <text x="800" y="355" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="bold">STAIRS A</text>
              </g>
            )}

            {activeFloorId.startsWith('b2') && (
              <g id="b2-blueprint" opacity="0.85">
                <rect x="80" y="100" width="840" height="450" rx="16" fill="#0f172a" stroke="#334155" strokeWidth="3" />
                <rect x="100" y="310" width="800" height="80" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                <rect x="360" y="120" width="400" height="170" rx="8" fill="#131c31" stroke="#334155" strokeWidth="1.5" />
                <rect x="360" y="410" width="400" height="120" rx="8" fill="#131c31" stroke="#334155" strokeWidth="1.5" />
                <rect x="720" y="310" width="80" height="80" rx="6" fill="#311313" stroke="#f43f5e" strokeWidth="2" />
                <text x="760" y="355" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="bold">STAIRS B</text>
              </g>
            )}

            {activeFloorId === 'out-f0' && (
              <g id="out-blueprint" opacity="0.85">
                <path d="M 80 350 L 920 350" stroke="#334155" strokeWidth="60" strokeLinecap="round" />
                <circle cx="380" cy="350" r="70" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
                <text x="380" y="355" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="bold">CANTEEN PLAZA</text>
              </g>
            )}

            {/* Path Polyline */}
            {currentFloorPathNodes.length > 1 && (
              <g id="route-path-group">
                <polyline
                  points={pathPolylinePoints}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.3"
                />
                <polyline
                  points={pathPolylinePoints}
                  fill="none"
                  stroke="url(#routeGradient)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animated-route-path"
                />
              </g>
            )}

            {/* Node Markers */}
            {visibleNodes.map((node) => {
              const isOrigin = node.id === currentLocationNodeId;
              const isDestination = node.id === destinationNodeId;
              const isPredicted = node.id === predictedNodeId;
              const isPathNode = currentFloorPathNodes.some((pn) => pn.id === node.id);

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => onSelectNode(node)}
                  className="cursor-pointer group"
                >
                  {(isOrigin || isPredicted) && (
                    <circle r="22" fill="#10b981" opacity="0.3" className="animate-ping" />
                  )}

                  {isDestination && (
                    <circle r="24" fill="#f43f5e" opacity="0.35" className="animate-ping" />
                  )}

                  <circle
                    r={isOrigin || isDestination ? '14' : isPathNode ? '10' : '8'}
                    fill={
                      isOrigin
                        ? '#10b981'
                        : isDestination
                        ? '#f43f5e'
                        : isPredicted
                        ? '#3b82f6'
                        : isPathNode
                        ? '#6366f1'
                        : '#334155'
                    }
                    stroke="#ffffff"
                    strokeWidth={isOrigin || isDestination ? '3' : '1.5'}
                    className="transition-all duration-200 group-hover:scale-125"
                  />

                  <text
                    y="-18"
                    textAnchor="middle"
                    fill={isOrigin ? '#34d399' : isDestination ? '#f87171' : '#e2e8f0'}
                    fontSize={isOrigin || isDestination ? '12' : '10'}
                    fontWeight={isOrigin || isDestination || isPathNode ? 'bold' : 'normal'}
                    className="pointer-events-none drop-shadow-md"
                  >
                    {node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Map Legend Footer */}
      <div className="bg-slate-900/90 border-t border-slate-800 px-4 py-2 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span> Current Location</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span> Destination</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-indigo-500 inline-block"></span> Route Path</span>
          <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded bg-indigo-950 border border-indigo-500 inline-block"></span> Elevator</span>
          <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded bg-rose-950 border border-rose-500 inline-block"></span> Stairs</span>
        </div>
        <div className="text-[11px] font-mono text-slate-500">
          Click any map marker to set as location or destination
        </div>
      </div>

    </div>
  );
};
