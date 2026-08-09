# Technical Architecture Documentation

## System Topology & Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React SPA (Vite + Tailwind)
    participant API as Node.js Express REST API
    participant Path Engine as Dijkstra Pathfinding Service
    participant AI Engine as TypeScript KNN Classifier
    participant Dataset as Campus JSON Dataset

    User->>Frontend: Select Start & Destination Rooms
    Frontend->>API: POST /api/route {fromNodeId, toNodeId, accessibleOnly}
    API->>Path Engine: findShortestPath(fromNodeId, toNodeId, accessibleOnly)
    Path Engine->>Dataset: Read Nodes & Edges Graph
    Path Engine-->>API: Return Path, Distance, Walk Time & Turn Instructions
    API-->>Frontend: 200 OK JSON (RouteResult)
    Frontend->>Frontend: Render Animated Polyline Path on SVG Floor Map

    User->>Frontend: Click "Simulate My Location (AI)"
    Frontend->>API: POST /api/positioning/simulate {targetNodeId, noiseLevel}
    API->>AI Engine: predict(liveScan, k=3)
    AI Engine-->>API: Return Predicted Node & Confidence Score
    API-->>Frontend: 200 OK JSON (PredictionResult)
    Frontend->>Frontend: Highlight Predicted Node on SVG Map & Update Start Location
```

## Stack Summary
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express, TypeScript
- **Algorithms**: Dijkstra (Graph Pathfinding), K-Nearest Neighbors (Signal Space Machine Learning)
- **Deployment**: Vercel/Netlify (Frontend), Render/Railway (Backend)
