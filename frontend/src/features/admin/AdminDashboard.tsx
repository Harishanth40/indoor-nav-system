import React, { useState, useEffect } from 'react';
import { NodeItem, EdgeItem, Building, Floor, NavigationLog } from '../../types';
import { fetchNavigationLogs } from '../../lib/api';
import { Shield, X, Lock } from 'lucide-react';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  nodes: NodeItem[];
  edges: EdgeItem[];
  floors: Floor[];
  buildings: Building[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  nodes,
  edges,
  floors,
  buildings,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);
  const [activeTab, setActiveTab] = useState<'nodes' | 'edges' | 'logs'>('logs');
  const [logs, setLogs] = useState<NavigationLog[]>([]);

  // New Node Form State
  const [newNodeName, setNewNodeName] = useState('');
  const [newNodeFloor, setNewNodeFloor] = useState(floors[0]?.id || 'b1-f0');
  const [newNodeX, setNewNodeX] = useState(300);
  const [newNodeY, setNewNodeY] = useState(300);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchNavigationLogs().then(setLogs);
    }
  }, [isOpen, isAuthenticated]);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin123' || passwordInput === 'admin') {
      setIsAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Admin Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Campus Graph Admin Panel</h2>
              <p className="text-xs text-slate-400">Manage Nodes, Edges, POIs, and View Analytics Logs</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isAuthenticated ? (
          /* Demo Authentication Form */
          <div className="p-8 flex items-center justify-center flex-1">
            <form onSubmit={handleLogin} className="w-full max-w-sm bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
              <div className="text-center space-y-1">
                <Lock className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-white">Demo Admin Authentication</h3>
                <p className="text-xs text-slate-400">Default Password: <code className="text-indigo-300 font-mono">admin123</code></p>
              </div>

              <div>
                <input
                  type="password"
                  placeholder="Enter Password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {authError && (
                <p className="text-xs text-rose-400 font-semibold text-center">Invalid Password</p>
              )}

              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition-colors"
              >
                Access Dashboard
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard Tabs */
          <div className="flex-1 flex flex-col overflow-hidden">
            
            <div className="flex border-b border-slate-800 bg-slate-950/40 px-6">
              <button
                onClick={() => setActiveTab('logs')}
                className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors ${
                  activeTab === 'logs' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400'
                }`}
              >
                Navigation Logs ({logs.length})
              </button>
              <button
                onClick={() => setActiveTab('nodes')}
                className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors ${
                  activeTab === 'nodes' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400'
                }`}
              >
                Graph Nodes ({nodes.length})
              </button>
              <button
                onClick={() => setActiveTab('edges')}
                className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors ${
                  activeTab === 'edges' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400'
                }`}
              >
                Graph Edges ({edges.length})
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {activeTab === 'logs' && (
                <div className="space-y-3">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px]">
                        <tr>
                          <th className="p-2.5">Timestamp</th>
                          <th className="p-2.5">From Node</th>
                          <th className="p-2.5">Destination Node</th>
                          <th className="p-2.5">Accessible</th>
                          <th className="p-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {logs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-950/50">
                            <td className="p-2.5 font-mono text-[11px] text-slate-400">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </td>
                            <td className="p-2.5 font-medium">{log.fromNodeName}</td>
                            <td className="p-2.5 font-medium">{log.toNodeName}</td>
                            <td className="p-2.5">
                              {log.isAccessible ? (
                                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 text-[10px] rounded font-bold">Yes</span>
                              ) : (
                                <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-[10px] rounded font-bold">No</span>
                              )}
                            </td>
                            <td className="p-2.5">
                              <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 text-[10px] rounded font-bold">Success</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'nodes' && (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Add New Node to Campus Graph
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Robotics Lab"
                        value={newNodeName}
                        onChange={(e) => setNewNodeName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Floor</label>
                      <select
                        value={newNodeFloor}
                        onChange={(e) => setNewNodeFloor(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                      >
                        {floors.map((f) => (
                          <option key={f.id} value={f.id}>{f.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">X Coordinate</label>
                      <input
                        type="number"
                        value={newNodeX}
                        onChange={(e) => setNewNodeX(parseInt(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Y Coordinate</label>
                      <input
                        type="number"
                        value={newNodeY}
                        onChange={(e) => setNewNodeY(parseInt(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'edges' && (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Existing Graph Edges
                  </h4>
                  <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                    {edges.map((e) => (
                      <div key={e.id} className="p-2 bg-slate-950 rounded border border-slate-800 text-xs flex items-center justify-between text-slate-300">
                        <span>
                          <strong>{e.fromNodeId}</strong> &rarr; <strong>{e.toNodeId}</strong> ({e.type})
                        </span>
                        <span className="font-mono text-indigo-400">{e.distanceMeters}m</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
