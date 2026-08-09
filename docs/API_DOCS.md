# REST API Reference Documentation

Base Server URL: `http://localhost:5000/api`

---

### 1. `GET /api/buildings`
Returns list of all registered campus buildings.

#### Response (200 OK)
```json
{
  "success": true,
  "data": [
    {
      "id": "b1",
      "name": "Building A (CSE & Academic Block)",
      "description": "Main academic building"
    }
  ]
}
```

---

### 2. `GET /api/floors?buildingId={id}`
Returns floor levels for a specific building or all buildings.

---

### 3. `GET /api/nodes?floorId={id}&search={query}`
Returns graph node vertices filtered by floor level or fuzzy text search.

---

### 4. `POST /api/route`
Computes shortest path between two nodes using Dijkstra's algorithm.

#### Request Body
```json
{
  "fromNodeId": "b1-f0-n1",
  "toNodeId": "b1-f2-n4",
  "accessibleOnly": false
}
```

#### Response (200 OK)
```json
{
  "success": true,
  "data": {
    "path": [...],
    "totalDistanceMeters": 95,
    "totalWalkTimeSeconds": 75,
    "floorsInvolved": ["b1-f0", "b1-f1", "b1-f2"],
    "usesElevator": true,
    "usesStairs": false,
    "isAccessible": true,
    "instructions": [...]
  }
}
```

---

### 5. `POST /api/positioning/simulate`
Generates a simulated Wi-Fi RSSI scan for a location and runs KNN inference.

#### Request Body
```json
{
  "targetNodeId": "b1-f0-n5",
  "noiseLevel": 2.5
}
```

#### Response (200 OK)
```json
{
  "success": true,
  "data": {
    "simulatedTargetNode": {...},
    "predictedNode": {...},
    "confidence": 0.92,
    "topCandidates": [...],
    "rssiScan": {
      "AP:B1:01": -45,
      "AP:B1:02": -38
    }
  }
}
```

---

### 6. `GET /api/positioning/accuracy`
Returns KNN model performance metrics against test split.

---

### 7. `GET /api/admin/logs`
Returns recent navigation attempt logs.
