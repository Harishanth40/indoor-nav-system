import { Building, Floor, NodeItem, EdgeItem, RouteResult, PositioningSimulationResult, ModelAccuracyReport, NavigationLog } from '../types';
import dataset from '../../../data/campus-dataset.json';
import { PathfindingService } from '../../../backend/src/services/dijkstra';
import { IndoorKNNClassifier } from '../../../backend/src/services/positioning_model';

const API_BASE = '/api';

// Fallback in-memory instances for client-side offline execution
const pathfinder = new PathfindingService(dataset.nodes as NodeItem[], dataset.edges as EdgeItem[], dataset.floors as Floor[]);
const knnModel = new IndoorKNNClassifier(dataset.nodes as NodeItem[], dataset.accessPoints);
const localLogs: NavigationLog[] = [];

export async function fetchBuildings(): Promise<Building[]> {
  try {
    const res = await fetch(`${API_BASE}/buildings`);
    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
  } catch (e) {
    console.warn('Backend API unavailable, using embedded dataset:', e);
  }
  return dataset.buildings as Building[];
}

export async function fetchFloors(buildingId?: string): Promise<Floor[]> {
  try {
    const url = buildingId ? `${API_BASE}/floors?buildingId=${buildingId}` : `${API_BASE}/floors`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
  } catch (e) {
    // Local fallback
  }
  let floors = dataset.floors as Floor[];
  if (buildingId) {
    floors = floors.filter((f) => f.buildingId === buildingId);
  }
  return floors;
}

export async function fetchNodes(floorId?: string, search?: string): Promise<NodeItem[]> {
  try {
    let url = `${API_BASE}/nodes?`;
    if (floorId) url += `floorId=${floorId}&`;
    if (search) url += `search=${encodeURIComponent(search)}&`;

    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
  } catch (e) {
    // Local fallback
  }

  let nodes = dataset.nodes as NodeItem[];
  if (floorId) {
    nodes = nodes.filter((n) => n.floorId === floorId);
  }
  if (search) {
    const q = search.toLowerCase();
    nodes = nodes.filter(
      (n) => n.name.toLowerCase().includes(q) || n.type.toLowerCase().includes(q) || (n.category && n.category.toLowerCase().includes(q))
    );
  }
  return nodes;
}

export async function calculateRoute(
  fromNodeId: string,
  toNodeId: string,
  accessibleOnly = false
): Promise<RouteResult> {
  try {
    const res = await fetch(`${API_BASE}/route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fromNodeId, toNodeId, accessibleOnly }),
    });

    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
  } catch (e) {
    console.warn('Backend API unreachable, calculating path client-side:', e);
  }

  // Client-side Dijkstra Fallback
  const result = pathfinder.findShortestPath(fromNodeId, toNodeId, accessibleOnly);
  if (!result) {
    throw new Error('No valid path found between selected locations.');
  }

  // Record local log
  const fromNode = (dataset.nodes as NodeItem[]).find((n) => n.id === fromNodeId);
  const toNode = (dataset.nodes as NodeItem[]).find((n) => n.id === toNodeId);
  if (fromNode && toNode) {
    localLogs.unshift({
      id: `local-log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      fromNodeId,
      fromNodeName: fromNode.name,
      toNodeId,
      toNodeName: toNode.name,
      isAccessible: accessibleOnly,
      success: true,
    });
  }

  return result;
}

export async function simulatePositioningScan(
  targetNodeId: string,
  noiseLevel = 2.5
): Promise<PositioningSimulationResult> {
  try {
    const res = await fetch(`${API_BASE}/positioning/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetNodeId, noiseLevel }),
    });

    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
  } catch (e) {
    console.warn('Backend API unreachable, running KNN client-side:', e);
  }

  // Client-side KNN Fallback
  const nodes = dataset.nodes as NodeItem[];
  const aps = dataset.accessPoints;
  const targetNode = nodes.find((n) => n.id === targetNodeId) || nodes[0];

  const liveScan: Record<string, number> = {};
  aps.forEach((ap) => {
    const sameFloor = ap.floorId === targetNode.floorId;
    const floorPenalty = sameFloor ? 0 : 25;
    const dist = Math.max(Math.hypot(targetNode.x - ap.x, targetNode.y - ap.y) / 10, 0.5);
    const baseRssi = -40 - 10 * 2.5 * Math.log10(dist) - floorPenalty;
    const gNoise = (Math.random() - 0.5) * noiseLevel * 2;
    liveScan[ap.mac] = Math.max(-95, Math.min(-30, Math.round(baseRssi + gNoise)));
  });

  const prediction = knnModel.predict(liveScan, 3);
  const predictedNode = nodes.find((n) => n.id === prediction.predictedNodeId) || targetNode;

  return {
    simulatedTargetNode: targetNode,
    predictedNode,
    confidence: prediction.confidence,
    topCandidates: prediction.topCandidates.map((c) => {
      const n = nodes.find((node) => node.id === c.nodeId);
      return {
        nodeId: c.nodeId,
        name: n?.name || c.nodeId,
        floorId: n?.floorId || '',
        probability: c.probability,
      };
    }),
    rssiScan: liveScan,
  };
}

export async function fetchAccuracyReport(): Promise<ModelAccuracyReport> {
  try {
    const res = await fetch(`${API_BASE}/positioning/accuracy`);
    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
  } catch (e) {
    // Client-side fallback calculation
  }
  return knnModel.evaluateModel(dataset.nodes as NodeItem[], dataset.accessPoints, 3);
}

export async function fetchNavigationLogs(): Promise<NavigationLog[]> {
  try {
    const res = await fetch(`${API_BASE}/admin/logs`);
    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
  } catch (e) {
    // Fallback
  }
  return localLogs;
}
