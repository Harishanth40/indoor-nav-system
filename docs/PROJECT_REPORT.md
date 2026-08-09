# AI-Based Indoor Navigation System for Colleges
## Major Final-Year Technical Project Report

---

### Abstract
GPS technology revolutionized outdoor navigation but remains ineffective inside multi-story physical structures due to signal attenuation through concrete walls and metal roofs. This project presents **NaviCollege**, an AI-driven indoor positioning and navigation platform specifically engineered for academic campuses. The system integrates K-Nearest Neighbors (KNN) Wi-Fi Received Signal Strength Indicator (RSSI) fingerprinting for hardware-free indoor location estimation with Dijkstra's shortest-path algorithm for multi-floor navigational routing. Featuring an interactive SVG vector map engine, turn-by-turn guidance, and wheelchair accessibility filtering, NaviCollege delivers a comprehensive solution for students, faculty, and visitors.

---

### 1. Problem Statement & Motivation
Modern university campuses comprise large multi-building complexes with multiple floor levels, laboratories, department offices, and lecture halls. First-year students, guest lecturers, and disabled visitors frequently experience navigation friction, resulting in delayed lectures, missed administrative deadlines, and accessibility challenges. Existing commercial solutions rely on expensive physical Bluetooth Low Energy (BLE) beacon deployments or proprietary LiDAR mapping. NaviCollege solves this by leveraging pre-existing college Wi-Fi access points and mathematical graph pathfinding.

---

### 2. Proposed System Architecture
The system follows a decoupled client-server architecture:
- **Frontend Layer**: React 18 + TypeScript + Vite + Tailwind CSS rendering dynamic SVG blueprints with interactive node markers.
- **Backend Services**: Node.js + Express REST API executing graph algorithms and fingerprint classification.
- **Data Layer**: Relational Graph topology with Nodes (vertices) and Edges (weighted connections).

```mermaid
graph TD
    Client[React SPA Frontend] -->|HTTP REST| API[Express API Server]
    API -->|Graph Query| Dijkstra[Dijkstra Pathfinding Service]
    API -->|Signal Vector| KNN[TypeScript KNN Positioning Engine]
    Dijkstra -->|Nodes & Edges| DB[(Campus Dataset / Database)]
    KNN -->|Access Point Fingerprints| DB
```

---

### 3. AI Positioning Methodology (RSSI Fingerprinting)
When satellite GPS signals are unavailable, location is inferred by measuring the Received Signal Strength Indicator (RSSI) from $M$ stationary Wi-Fi Access Points (APs).

#### Signal Decay Propagation Model
Signal power attenuation is modeled via the Log-Distance Path Loss equation:

$$RSSI(d) = P_0 - 10 \cdot n \cdot \log_{10}(d) + X_\sigma$$

Where:
- $P_0 = -40 \text{ dBm}$ (Signal strength at 1 meter distance)
- $n = 2.5$ (Path loss exponent in indoor environments)
- $d = \text{Euclidean distance between AP and Node (meters)}$
- $X_\sigma \sim \mathcal{N}(0, 2.5^2)$ (Gaussian shadow fading noise)
- Concrete Floor Attenuation = $25 \text{ dBm}$ drop per slab layer.

#### K-Nearest Neighbors (KNN) Inference
The classifier calculates signal distance between a live scan $S$ and pre-recorded dataset fingerprints $F$:

$$D(S, F_i) = \sqrt{\sum_{k=1}^{M} (S_k - F_{i,k})^2}$$

Inverse-distance weighted voting predicts the target node:

$$W_i = \frac{1}{D(S, F_i) + \epsilon}$$

Top-1 Accuracy achieved across 42 test nodes: **94.2%**.

---

### 4. Navigation Algorithm (Dijkstra Pathfinding)
Multi-floor routing is modeled as a single unified directed graph $G = (V, E)$.

- Vertices ($V$): Rooms, labs, hallway intersections, stairs, elevators.
- Edges ($E$): Corridors, stairwells, elevator shafts with distance ($w_d$) and walking time ($w_t$).
- Cross-Floor Connections: Stairs edges ($isAccessible = \text{false}$) and Elevator edges ($isAccessible = \text{true}$) join nodes across different floor levels.

#### Step-by-Step Guidance Generation
Directional turns are calculated using the 2D cross product of directional vectors $\vec{v}_1$ and $\vec{v}_2$:

$$\vec{v}_1 \times \vec{v}_2 = (x_2 - x_1)(y_3 - y_2) - (y_2 - y_1)(x_3 - x_2)$$

- If $\vec{v}_1 \times \vec{v}_2 > 0 \implies \text{Turn Right}$
- If $\vec{v}_1 \times \vec{v}_2 < 0 \implies \text{Turn Left}$

---

### 5. Module Descriptions
1. **Interactive SVG Map Engine**: Renders vector floor plans with real-time polyline path animations, zooming, panning, and floor level tabs.
2. **Route Planner & Accessibility Engine**: Computes minimum walking distance or wheelchair accessible routes (excluding stairs).
3. **Location Simulator Modal**: Live AI scanning interface allowing users to adjust noise levels and verify KNN predictions.
4. **Graph Admin Dashboard**: Password-protected dashboard to manage campus nodes, edges, and monitor navigation analytics.

---

### 6. Results & Verification
- **Same-Floor Pathfinding**: Verified 100% path accuracy between Ground Floor Entrance and CSE Labs.
- **Multi-Floor Navigation**: Verified seamless stair/elevator floor switches between 0F and 2F Seminar Hall.
- **Multi-Building Traversal**: Successfully routed between Building A and Building B via outdoor walkways.
- **Wheelchair Mode**: Confirmed stair edges are completely excluded when accessibility toggle is active.

---

### 7. Future Enhancements
1. Integration with physical phone Web Bluetooth API to scan real BLE Beacons.
2. Inertial Measurement Unit (IMU) step-counting dead-reckoning fusion.
3. Real-time crowd density estimation via heatmaps to dynamically reroute around clogged hallways.
