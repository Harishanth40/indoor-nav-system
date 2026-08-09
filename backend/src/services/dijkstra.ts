import { NodeItem, EdgeItem, RouteResult, StepInstruction, Floor } from '../types';

interface GraphEdge {
  targetNodeId: string;
  distance: number;
  walkTime: number;
  edge: EdgeItem;
}

export class PathfindingService {
  private nodesMap: Map<string, NodeItem> = new Map();
  private floorsMap: Map<string, Floor> = new Map();
  private adjacencyList: Map<string, GraphEdge[]> = new Map();

  constructor(nodes: NodeItem[], edges: EdgeItem[], floors: Floor[]) {
    this.updateGraph(nodes, edges, floors);
  }

  public updateGraph(nodes: NodeItem[], edges: EdgeItem[], floors: Floor[]) {
    this.nodesMap.clear();
    this.floorsMap.clear();
    this.adjacencyList.clear();

    nodes.forEach((n) => this.nodesMap.set(n.id, n));
    floors.forEach((f) => this.floorsMap.set(f.id, f));

    nodes.forEach((n) => this.adjacencyList.set(n.id, []));

    edges.forEach((edge) => {
      const fromList = this.adjacencyList.get(edge.fromNodeId);
      const toList = this.adjacencyList.get(edge.toNodeId);

      if (fromList) {
        fromList.push({
          targetNodeId: edge.toNodeId,
          distance: edge.distanceMeters,
          walkTime: edge.walkTimeSeconds,
          edge,
        });
      }

      if (toList) {
        toList.push({
          targetNodeId: edge.fromNodeId,
          distance: edge.distanceMeters,
          walkTime: edge.walkTimeSeconds,
          edge,
        });
      }
    });
  }

  public findShortestPath(
    fromNodeId: string,
    toNodeId: string,
    accessibleOnly = false
  ): RouteResult | null {
    const startNode = this.nodesMap.get(fromNodeId);
    const endNode = this.nodesMap.get(toNodeId);

    if (!startNode || !endNode) return null;

    const distances: Map<string, number> = new Map();
    const previousNodes: Map<string, string> = new Map();
    const previousEdges: Map<string, EdgeItem> = new Map();
    const unvisited: Set<string> = new Set();

    this.nodesMap.forEach((_, id) => {
      distances.set(id, Infinity);
      unvisited.add(id);
    });

    distances.set(fromNodeId, 0);

    while (unvisited.size > 0) {
      // Pick unvisited node with smallest distance
      let currentId: string | null = null;
      let smallestDist = Infinity;

      unvisited.forEach((id) => {
        const d = distances.get(id) ?? Infinity;
        if (d < smallestDist) {
          smallestDist = d;
          currentId = id;
        }
      });

      if (!currentId || smallestDist === Infinity) break;
      if (currentId === toNodeId) break; // Destination reached

      unvisited.delete(currentId);

      const neighbors = this.adjacencyList.get(currentId) || [];
      neighbors.forEach(({ targetNodeId, distance, edge }) => {
        if (!unvisited.has(targetNodeId)) return;

        // Skip non-accessible edges if accessibility mode is enabled
        if (accessibleOnly && !edge.isAccessible) return;

        const alt = (distances.get(currentId!) ?? Infinity) + distance;
        if (alt < (distances.get(targetNodeId) ?? Infinity)) {
          distances.set(targetNodeId, alt);
          previousNodes.set(targetNodeId, currentId!);
          previousEdges.set(targetNodeId, edge);
        }
      });
    }

    if (distances.get(toNodeId) === Infinity) {
      return null; // No valid path found
    }

    // Reconstruct path
    const path: NodeItem[] = [];
    let curr: string | undefined = toNodeId;

    while (curr) {
      const node = this.nodesMap.get(curr);
      if (node) path.unshift(node);
      curr = previousNodes.get(curr);
    }

    // Calculate total stats
    let totalDistance = 0;
    let totalWalkTime = 0;
    let usesElevator = false;
    let usesStairs = false;
    const floorsSet = new Set<string>();

    for (let i = 0; i < path.length - 1; i++) {
      const edge = previousEdges.get(path[i + 1].id);
      if (edge) {
        totalDistance += edge.distanceMeters;
        totalWalkTime += edge.walkTimeSeconds;
        if (edge.type === 'elevator') usesElevator = true;
        if (edge.type === 'stairs') usesStairs = true;
      }
      floorsSet.add(path[i].floorId);
    }
    floorsSet.add(path[path.length - 1].floorId);

    // Generate turn-by-turn instructions
    const instructions = this.generateInstructions(path);

    return {
      path,
      totalDistanceMeters: Math.round(totalDistance),
      totalWalkTimeSeconds: Math.round(totalWalkTime),
      floorsInvolved: Array.from(floorsSet),
      usesElevator,
      usesStairs,
      isAccessible: accessibleOnly || !usesStairs,
      instructions,
    };
  }

  private generateInstructions(path: NodeItem[]): StepInstruction[] {
    const instructions: StepInstruction[] = [];
    if (path.length === 0) return instructions;

    let stepCounter = 1;

    instructions.push({
      stepNumber: stepCounter++,
      instruction: `Start at ${path[0].name}`,
      distanceMeters: 0,
      nodeId: path[0].id,
      floorId: path[0].floorId,
      type: 'start',
    });

    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1];
      const curr = path[i];
      const prevFloor = this.floorsMap.get(prev.floorId);
      const currFloor = this.floorsMap.get(curr.floorId);

      // Floor transition check
      if (prev.floorId !== curr.floorId) {
        const isElevator = curr.type === 'elevator' || prev.type === 'elevator';
        const verb = isElevator ? 'Take Elevator' : 'Take Stairs';
        const targetFloorName = currFloor ? currFloor.name : 'next floor';

        instructions.push({
          stepNumber: stepCounter++,
          instruction: `${verb} from ${prevFloor?.name || 'current floor'} to ${targetFloorName}`,
          distanceMeters: 15,
          nodeId: curr.id,
          floorId: curr.floorId,
          type: isElevator ? 'elevator' : 'stairs',
        });
        continue;
      }

      // Calculate directional turn if 3 consecutive nodes exist on same floor
      if (i > 1 && path[i - 2].floorId === curr.floorId) {
        const p0 = path[i - 2];
        const p1 = prev;
        const p2 = curr;

        const v1x = p1.x - p0.x;
        const v1y = p1.y - p0.y;
        const v2x = p2.x - p1.x;
        const v2y = p2.y - p1.y;

        // Cross product v1 x v2 = v1x*v2y - v1y*v2x
        const crossProduct = v1x * v2y - v1y * v2x;
        const dotProduct = v1x * v2x + v1y * v2y;
        const mag1 = Math.hypot(v1x, v1y);
        const mag2 = Math.hypot(v2x, v2y);

        if (mag1 > 0 && mag2 > 0) {
          const cosAngle = dotProduct / (mag1 * mag2);
          const dist = Math.round(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 10);

          if (cosAngle < 0.7) { // Turn detected (> 45 degree change)
            const turnType = crossProduct > 0 ? 'turn_right' : 'turn_left';
            const turnText = crossProduct > 0 ? 'Turn right' : 'Turn left';
            instructions.push({
              stepNumber: stepCounter++,
              instruction: `${turnText} near ${p1.name} towards ${p2.name} (${dist}m)`,
              distanceMeters: dist,
              nodeId: p2.id,
              floorId: p2.floorId,
              type: turnType,
            });
            continue;
          }
        }
      }

      // Straight walk step
      const dist = Math.round(Math.hypot(curr.x - prev.x, curr.y - prev.y) / 10);
      instructions.push({
        stepNumber: stepCounter++,
        instruction: `Walk ${dist}m straight to ${curr.name}`,
        distanceMeters: dist,
        nodeId: curr.id,
        floorId: curr.floorId,
        type: i === path.length - 1 ? 'arrive' : 'walk',
      });
    }

    return instructions;
  }
}
