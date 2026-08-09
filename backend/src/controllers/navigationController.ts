import { Request, Response } from 'express';
import { PathfindingService } from '../services/dijkstra';
import { IndoorKNNClassifier } from '../services/positioning_model';
import dataset from '../../../data/campus-dataset.json';
import { Building, Floor, NodeItem, EdgeItem, AccessPoint, NavigationLog } from '../types';

let buildings: Building[] = [...dataset.buildings];
let floors: Floor[] = [...dataset.floors];
let nodes: NodeItem[] = [...dataset.nodes] as NodeItem[];
let edges: EdgeItem[] = [...dataset.edges] as EdgeItem[];
let accessPoints: AccessPoint[] = [...dataset.accessPoints];
let navigationLogs: NavigationLog[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    fromNodeId: 'b1-f0-n1',
    fromNodeName: 'Main Entrance A',
    toNodeId: 'b1-f2-n4',
    toNodeName: 'Grand Seminar Hall',
    isAccessible: true,
    success: true,
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    fromNodeId: 'b1-f0-n5',
    fromNodeName: 'CSE Software Lab 1',
    toNodeId: 'b2-f1-n2',
    toNodeName: 'Central Campus Library',
    isAccessible: false,
    success: true,
  },
];

const pathfindingService = new PathfindingService(nodes, edges, floors);
const knnClassifier = new IndoorKNNClassifier(nodes, accessPoints);

export const getBuildings = (req: Request, res: Response) => {
  res.json({ success: true, data: buildings });
};

export const getFloors = (req: Request, res: Response) => {
  const { buildingId } = req.query;
  if (buildingId) {
    const filtered = floors.filter((f) => f.buildingId === buildingId);
    return res.json({ success: true, data: filtered });
  }
  res.json({ success: true, data: floors });
};

export const getNodes = (req: Request, res: Response) => {
  const { floorId, buildingId, search } = req.query;
  let result = [...nodes];

  if (floorId) {
    result = result.filter((n) => n.floorId === floorId);
  } else if (buildingId) {
    const floorIds = floors.filter((f) => f.buildingId === buildingId).map((f) => f.id);
    result = result.filter((n) => floorIds.includes(n.floorId));
  }

  if (search) {
    const q = (search as string).toLowerCase();
    result = result.filter(
      (n) => n.name.toLowerCase().includes(q) || n.type.toLowerCase().includes(q) || (n.category && n.category.toLowerCase().includes(q))
    );
  }

  res.json({ success: true, data: result });
};

export const getEdges = (req: Request, res: Response) => {
  res.json({ success: true, data: edges });
};

export const computeRoute = (req: Request, res: Response) => {
  const { fromNodeId, toNodeId, accessibleOnly } = req.body;

  if (!fromNodeId || !toNodeId) {
    return res.status(400).json({ success: false, error: 'fromNodeId and toNodeId are required' });
  }

  const isAccessible = Boolean(accessibleOnly);
  const route = pathfindingService.findShortestPath(fromNodeId, toNodeId, isAccessible);

  const fromNode = nodes.find((n) => n.id === fromNodeId);
  const toNode = nodes.find((n) => n.id === toNodeId);

  // Log navigation attempt
  if (fromNode && toNode) {
    navigationLogs.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      fromNodeId,
      fromNodeName: fromNode.name,
      toNodeId,
      toNodeName: toNode.name,
      isAccessible,
      success: route !== null,
    });
  }

  if (!route) {
    return res.status(444).json({
      success: false,
      error: 'No valid route found between selected points given current accessibility constraints.',
    });
  }

  res.json({ success: true, data: route });
};

export const simulatePositioning = (req: Request, res: Response) => {
  const { targetNodeId, noiseLevel } = req.body;

  const targetNode = nodes.find((n) => n.id === targetNodeId) || nodes[0];
  
  // Generate live simulated RSSI scan with noise
  const liveScan: Record<string, number> = {};
  const noise = noiseLevel ?? 2.5;

  accessPoints.forEach((ap) => {
    const sameFloor = ap.floorId === targetNode.floorId;
    const floorPenalty = sameFloor ? 0 : 25;
    const dist = Math.max(Math.hypot(targetNode.x - ap.x, targetNode.y - ap.y) / 10, 0.5);
    const baseRssi = -40 - 10 * 2.5 * Math.log10(dist) - floorPenalty;
    const gNoise = (Math.random() - 0.5) * noise * 2;
    liveScan[ap.mac] = Math.max(-95, Math.min(-30, Math.round(baseRssi + gNoise)));
  });

  const prediction = knnClassifier.predict(liveScan, 3);
  const predictedNode = nodes.find((n) => n.id === prediction.predictedNodeId);

  res.json({
    success: true,
    data: {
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
    },
  });
};

export const getAccuracyReport = (req: Request, res: Response) => {
  const report = knnClassifier.evaluateModel(nodes, accessPoints, 3);
  res.json({ success: true, data: report });
};

export const getLogs = (req: Request, res: Response) => {
  res.json({ success: true, data: navigationLogs.slice(0, 50) });
};

export const addNode = (req: Request, res: Response) => {
  const newNode: NodeItem = {
    id: `node-${Date.now()}`,
    floorId: req.body.floorId || 'b1-f0',
    name: req.body.name || 'New Custom Room',
    type: req.body.type || 'room',
    x: req.body.x || 300,
    y: req.body.y || 300,
    isAccessible: req.body.isAccessible ?? true,
    category: req.body.category || 'General',
  };

  nodes.push(newNode);
  pathfindingService.updateGraph(nodes, edges, floors);
  res.json({ success: true, data: newNode });
};

export const addEdge = (req: Request, res: Response) => {
  const newEdge: EdgeItem = {
    id: `edge-${Date.now()}`,
    fromNodeId: req.body.fromNodeId,
    toNodeId: req.body.toNodeId,
    distanceMeters: Number(req.body.distanceMeters) || 15,
    walkTimeSeconds: Number(req.body.walkTimeSeconds) || 12,
    isAccessible: req.body.isAccessible ?? true,
    type: req.body.type || 'corridor',
  };

  edges.push(newEdge);
  pathfindingService.updateGraph(nodes, edges, floors);
  res.json({ success: true, data: newEdge });
};
