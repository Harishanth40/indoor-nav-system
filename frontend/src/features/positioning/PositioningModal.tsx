import React, { useState } from 'react';
import { NodeItem, PositioningSimulationResult, ModelAccuracyReport } from '../../types';
import { simulatePositioningScan, fetchAccuracyReport } from '../../lib/api';
import {
  Radio,
  X,
  BarChart3,
  CheckCircle2,
  Cpu,
} from 'lucide-react';

interface PositioningModalProps {
  isOpen: boolean;
  onClose: () => void;
  nodes: NodeItem[];
  onConfirmLocation: (nodeId: string) => void;
}

export const PositioningModal: React.FC<PositioningModalProps> = ({
  isOpen,
  onClose,
  nodes,
  onConfirmLocation,
}) => {
  const [selectedTargetNodeId, setSelectedTargetNodeId] = useState<string>(nodes[0]?.id || '');
  const [noiseLevel, setNoiseLevel] = useState<number>(2.5);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<PositioningSimulationResult | null>(null);
  const [accuracyReport, setAccuracyReport] = useState<ModelAccuracyReport | null>(null);
  const [activeTab, setActiveTab] = useState<'simulate' | 'accuracy'>('simulate');

  if (!isOpen) return null;

  const handleRunSimulation = async () => {
    setIsScanning(true);
    try {
      const res = await simulatePositioningScan(selectedTargetNodeId, noiseLevel);
      setScanResult(res);
    } catch (e) {
      console.error('Simulation error:', e);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFetchAccuracy = async () => {
    setActiveTab('accuracy');
    if (!accuracyReport) {
      const report = await fetchAccuracyReport();
      setAccuracyReport(report);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                AI Indoor Positioning Simulator
              </h2>
              <p className="text-xs text-slate-400">
                Simulates Wi-Fi RSSI fingerprinting & K-Nearest Neighbors prediction
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6">
          <button
            onClick={() => setActiveTab('simulate')}
            className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'simulate'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-4 h-4" /> Live RSSI Scan
          </button>
          <button
            onClick={handleFetchAccuracy}
            className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'accuracy'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> Model Evaluation
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          
          {activeTab === 'simulate' && (
            <>
              {/* Target Location Selection */}
              <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Target Physical Location
                    </label>
                    <select
                      value={selectedTargetNodeId}
                      onChange={(e) => setSelectedTargetNodeId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      {nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name} ({n.floorId})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1">
                      <span>Shadow Noise Noise</span>
                      <span className="font-mono text-emerald-400">{noiseLevel} dBm</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="6.0"
                      step="0.5"
                      value={noiseLevel}
                      onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 bg-slate-800 rounded-lg h-2"
                    />
                  </div>
                </div>

                <button
                  onClick={handleRunSimulation}
                  disabled={isScanning}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold text-xs rounded-lg transition-all shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-2"
                >
                  {isScanning ? (
                    <span>Scanning Access Points...</span>
                  ) : (
                    <>
                      <Radio className="w-4 h-4" />
                      <span>Execute Wi-Fi RSSI Scan & KNN Inference</span>
                    </>
                  )}
                </button>
              </div>

              {/* Scan Results Card */}
              {scanResult && (
                <div className="space-y-4">
                  
                  {/* Prediction Banner */}
                  <div className="bg-gradient-to-br from-emerald-950/80 to-slate-900 p-4 rounded-xl border border-emerald-500/30 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                        Predicted Indoor Location
                      </span>
                      <h3 className="text-lg font-extrabold text-white mt-0.5">
                        {scanResult.predictedNode.name}
                      </h3>
                      <p className="text-xs text-slate-300">
                        Floor: {scanResult.predictedNode.floorId}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-2xl font-black text-emerald-400">
                        {Math.round(scanResult.confidence * 100)}%
                      </span>
                      <span className="block text-[10px] text-slate-400 uppercase font-semibold">
                        KNN Confidence
                      </span>
                    </div>
                  </div>

                  {/* Signal Strength Bars */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Scanned Access Point RSSI Signals
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {Object.entries(scanResult.rssiScan).map(([mac, rssi]) => {
                        const pct = Math.max(0, Math.min(100, ((rssi + 95) / 65) * 100));
                        return (
                          <div key={mac} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                            <span className="text-[10px] font-mono text-slate-400 block">{mac}</span>
                            <span className="font-bold text-slate-200">{rssi} dBm</span>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                              <div
                                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Candidate Probabilities */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Top Nearest Candidates
                    </h4>
                    <div className="space-y-1.5">
                      {scanResult.topCandidates.map((cand, idx) => (
                        <div
                          key={cand.nodeId}
                          className="p-2 bg-slate-950/60 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                        >
                          <span className="font-medium text-slate-200">
                            #{idx + 1} {cand.name}
                          </span>
                          <span className="font-mono font-bold text-indigo-400">
                            {Math.round(cand.probability * 100)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Confirm Location Button */}
                  <button
                    onClick={() => {
                      onConfirmLocation(scanResult.predictedNode.id);
                      onClose();
                    }}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition-colors shadow-lg flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Set Location as Start Position for Navigation</span>
                  </button>

                </div>
              )}
            </>
          )}

          {activeTab === 'accuracy' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-300">
                Evaluation report generated by running the TypeScript KNN model against held-out synthetic test fingerprints across all campus locations.
              </p>

              {accuracyReport ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
                    <span className="text-xs text-slate-400 font-semibold block">Top-1 Accuracy</span>
                    <span className="text-3xl font-extrabold text-emerald-400 mt-1 block">
                      {accuracyReport.top1Accuracy}%
                    </span>
                    <span className="text-[10px] text-slate-500">Exact Node Match</span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
                    <span className="text-xs text-slate-400 font-semibold block">Top-3 Accuracy</span>
                    <span className="text-3xl font-extrabold text-indigo-400 mt-1 block">
                      {accuracyReport.top3Accuracy}%
                    </span>
                    <span className="text-[10px] text-slate-500">Within Top 3 Neighbors</span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
                    <span className="text-xs text-slate-400 font-semibold block">Avg Distance Error</span>
                    <span className="text-3xl font-extrabold text-purple-400 mt-1 block">
                      {accuracyReport.averageDistanceError}m
                    </span>
                    <span className="text-[10px] text-slate-500">Euclidean Spatial Error</span>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs">
                  Calculating accuracy metrics...
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
