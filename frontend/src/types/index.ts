export type NodeType =
  | 'room'
  | 'lab'
  | 'office'
  | 'stairs'
  | 'elevator'
  | 'entrance'
  | 'POI'
  | 'restroom'
  | 'intersection';

export interface Building {
  id: string;
  name: string;
  description: string;
}

export interface Floor {
  id: string;
  buildingId: string;
  level: number;
  name: string;
  svgMapUrl: string;
}

export interface NodeItem {
  id: string;
  floorId: string;
  name: string;
  type: NodeType;
  x: number;
  y: number;
  isAccessible: boolean;
  category?: string;
}

export interface EdgeItem {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  distanceMeters: number;
  walkTimeSeconds: number;
  isAccessible: boolean;
  type: 'corridor' | 'stairs' | 'elevator' | 'ramp' | 'walkway';
}

export interface StepInstruction {
  stepNumber: number;
  instruction: string;
  distanceMeters: number;
  nodeId: string;
  floorId: string;
  type: 'start' | 'walk' | 'turn_left' | 'turn_right' | 'elevator' | 'stairs' | 'arrive';
}

export interface RouteResult {
  path: NodeItem[];
  totalDistanceMeters: number;
  totalWalkTimeSeconds: number;
  floorsInvolved: string[];
  usesElevator: boolean;
  usesStairs: boolean;
  isAccessible: boolean;
  instructions: StepInstruction[];
}

export interface PositioningSimulationResult {
  simulatedTargetNode: NodeItem;
  predictedNode: NodeItem;
  confidence: number;
  topCandidates: Array<{
    nodeId: string;
    name: string;
    floorId: string;
    probability: number;
  }>;
  rssiScan: Record<string, number>;
}

export interface ModelAccuracyReport {
  totalSamples: number;
  top1Accuracy: number;
  top3Accuracy: number;
  averageDistanceError: number;
}

export interface NavigationLog {
  id: string;
  timestamp: string;
  fromNodeId: string;
  fromNodeName: string;
  toNodeId: string;
  toNodeName: string;
  isAccessible: boolean;
  success: boolean;
}
