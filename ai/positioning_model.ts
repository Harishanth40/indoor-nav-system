/**
 * AI-Based Indoor Positioning Engine (K-Nearest Neighbors Classifier)
 * 
 * Uses simulated Wi-Fi Access Point (AP) RSSI fingerprinting to infer current indoor location.
 * Implements log-distance path loss signal propagation model and Euclidean distance KNN classification.
 */

export interface AccessPoint {
  id: string;
  mac: string;
  name: string;
  floorId: string;
  x: number;
  y: number;
}

export interface NodeLocation {
  id: string;
  floorId: string;
  name: string;
  x: number;
  y: number;
}

export interface RSSIFingerprint {
  [apMac: string]: number; // Signal strength in dBm (typically -30 dBm to -95 dBm)
}

export interface FingerprintSample {
  nodeId: string;
  floorId: string;
  rssi: RSSIFingerprint;
}

export interface PredictionResult {
  predictedNodeId: string;
  predictedFloorId: string;
  confidence: number; // 0.0 to 1.0
  topCandidates: Array<{
    nodeId: string;
    distance: number;
    probability: number;
  }>;
}

export interface ModelAccuracyReport {
  totalSamples: number;
  top1Accuracy: number;
  top3Accuracy: number;
  averageDistanceError: number;
}

/**
 * Log-distance path loss signal propagation model
 * RSSI(d) = RSSI_1m - 10 * n * log10(d) + Noise
 */
export function calculateSimulatedRSSI(
  nodeX: number,
  nodeY: number,
  apX: number,
  apY: number,
  pathLossExponent = 2.5,
  rssiAtOneMeter = -40,
  noiseStdDev = 2.5
): number {
  const distance = Math.hypot(nodeX - apX, nodeY - apY) / 10; // Scale SVG coords to meters
  const dEffective = Math.max(distance, 0.5);
  
  // Deterministic signal decay
  const baseRSSI = rssiAtOneMeter - 10 * pathLossExponent * Math.log10(dEffective);
  
  // Gaussian Noise via Box-Muller transform
  const u1 = Math.random();
  const u2 = Math.random();
  const gaussianNoise = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2) * noiseStdDev;

  const rssi = Math.round(baseRSSI + gaussianNoise);
  return Math.max(-95, Math.min(-30, rssi)); // Clamp between -95 dBm and -30 dBm
}

export class IndoorKNNClassifier {
  private trainingDatabase: FingerprintSample[] = [];
  private nodesMap: Map<string, NodeLocation> = new Map();

  constructor(nodes: NodeLocation[], accessPoints: AccessPoint[], samplesPerNode = 10) {
    nodes.forEach((n) => this.nodesMap.set(n.id, n));
    this.generateFingerprintDatabase(nodes, accessPoints, samplesPerNode);
  }

  /**
   * Pre-computes the RSSI fingerprint map across all campus nodes
   */
  private generateFingerprintDatabase(
    nodes: NodeLocation[],
    accessPoints: AccessPoint[],
    samplesPerNode: number
  ) {
    this.trainingDatabase = [];

    nodes.forEach((node) => {
      // Filter APs on the same building/floor level for primary propagation
      const nodeFloor = node.floorId;

      for (let i = 0; i < samplesPerNode; i++) {
        const fingerprint: RSSIFingerprint = {};

        accessPoints.forEach((ap) => {
          // Attenuation penalty if AP is on a different floor
          const sameFloor = ap.floorId === nodeFloor;
          const floorPenalty = sameFloor ? 0 : 25; // 25 dBm signal drop through concrete floor slab

          const rssi = calculateSimulatedRSSI(node.x, node.y, ap.x, ap.y) - floorPenalty;
          fingerprint[ap.mac] = Math.max(-95, rssi);
        });

        this.trainingDatabase.push({
          nodeId: node.id,
          floorId: node.floorId,
          rssi: fingerprint,
        });
      }
    });
  }

  /**
   * Calculates Euclidean distance between two RSSI signal vectors
   */
  private computeSignalDistance(f1: RSSIFingerprint, f2: RSSIFingerprint): number {
    let sumSquaredDiff = 0;
    const allAPMacs = new Set([...Object.keys(f1), ...Object.keys(f2)]);

    allAPMacs.forEach((mac) => {
      const val1 = f1[mac] ?? -95;
      const val2 = f2[mac] ?? -95;
      sumSquaredDiff += Math.pow(val1 - val2, 2);
    });

    return Math.sqrt(sumSquaredDiff);
  }

  /**
   * Predicts node location from a live RSSI scan
   */
  public predict(liveScan: RSSIFingerprint, k = 3): PredictionResult {
    if (this.trainingDatabase.length === 0) {
      throw new Error('Classifier model not trained or empty database');
    }

    // Compute distance to all training fingerprints
    const distances = this.trainingDatabase.map((sample) => ({
      sample,
      dist: this.computeSignalDistance(liveScan, sample.rssi),
    }));

    // Sort by smallest signal distance
    distances.sort((a, b) => a.dist - b.dist);

    // Get top K nearest neighbors
    const neighbors = distances.slice(0, k);

    // Vote aggregation weighted by inverse distance (1 / (dist + 1e-5))
    const nodeScores: Record<string, number> = {};
    let totalScore = 0;

    neighbors.forEach(({ sample, dist }) => {
      const weight = 1 / (dist + 0.001);
      nodeScores[sample.nodeId] = (nodeScores[sample.nodeId] || 0) + weight;
      totalScore += weight;
    });

    // Format top candidates with probabilities
    const candidates = Object.entries(nodeScores)
      .map(([nodeId, score]) => ({
        nodeId,
        distance: distances.find((d) => d.sample.nodeId === nodeId)?.dist || 0,
        probability: score / totalScore,
      }))
      .sort((a, b) => b.probability - a.probability);

    const topMatch = candidates[0];
    const predictedNode = this.nodesMap.get(topMatch.nodeId);

    return {
      predictedNodeId: topMatch.nodeId,
      predictedFloorId: predictedNode?.floorId || 'b1-f0',
      confidence: Math.round(topMatch.probability * 100) / 100,
      topCandidates: candidates,
    };
  }

  /**
   * Evaluates KNN performance metrics against held-out test fingerprints
   */
  public evaluateModel(nodes: NodeLocation[], accessPoints: AccessPoint[], k = 3): ModelAccuracyReport {
    let top1Correct = 0;
    let top3Correct = 0;
    let totalDistanceError = 0;
    const testCountPerNode = 5;
    let totalTests = 0;

    nodes.forEach((node) => {
      for (let i = 0; i < testCountPerNode; i++) {
        totalTests++;
        // Generate test scan with higher noise (sigma = 4.0)
        const testScan: RSSIFingerprint = {};
        accessPoints.forEach((ap) => {
          const sameFloor = ap.floorId === node.floorId;
          const floorPenalty = sameFloor ? 0 : 25;
          const rssi = calculateSimulatedRSSI(node.x, node.y, ap.x, ap.y, 2.5, -40, 4.0) - floorPenalty;
          testScan[ap.mac] = Math.max(-95, rssi);
        });

        const res = this.predict(testScan, k);
        if (res.predictedNodeId === node.id) top1Correct++;
        if (res.topCandidates.some((c) => c.nodeId === node.id)) top3Correct++;

        const predictedNode = this.nodesMap.get(res.predictedNodeId);
        if (predictedNode && predictedNode.floorId === node.floorId) {
          const errorMeters = Math.hypot(node.x - predictedNode.x, node.y - predictedNode.y) / 10;
          totalDistanceError += errorMeters;
        } else {
          totalDistanceError += 15; // Penalty for floor misclassification
        }
      }
    });

    return {
      totalSamples: totalTests,
      top1Accuracy: Math.round((top1Correct / totalTests) * 1000) / 10,
      top3Accuracy: Math.round((top3Correct / totalTests) * 1000) / 10,
      averageDistanceError: Math.round((totalDistanceError / totalTests) * 10) / 10,
    };
  }
}
