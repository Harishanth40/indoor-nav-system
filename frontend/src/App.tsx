import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { SVGFloorMap } from './features/map/SVGFloorMap';
import { NavigationSidebar } from './features/navigation/NavigationSidebar';
import { PositioningModal } from './features/positioning/PositioningModal';
import { AdminDashboard } from './features/admin/AdminDashboard';
import { Building, Floor, NodeItem, EdgeItem, RouteResult } from './types';
import { fetchBuildings, fetchFloors, fetchNodes, calculateRoute } from './lib/api';
import dataset from '../../data/campus-dataset.json';

export function App() {
  const [buildings, setBuildings] = useState<Building[]>(dataset.buildings as Building[]);
  const [floors, setFloors] = useState<Floor[]>(dataset.floors as Floor[]);
  const [nodes, setNodes] = useState<NodeItem[]>(dataset.nodes as NodeItem[]);
  const [edges, setEdges] = useState<EdgeItem[]>(dataset.edges as EdgeItem[]);

  const [activeFloorId, setActiveFloorId] = useState<string>('b1-f0');
  const [fromNodeId, setFromNodeId] = useState<string | null>('b1-f0-n1');
  const [toNodeId, setToNodeId] = useState<string | null>('b1-f2-n4');
  const [isAccessible, setIsAccessible] = useState<boolean>(false);

  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isPositioningModalOpen, setIsPositioningModalOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [predictedNodeId, setPredictedNodeId] = useState<string | null>(null);

  useEffect(() => {
    fetchBuildings().then(setBuildings);
    fetchFloors().then(setFloors);
    fetchNodes().then(setNodes);
  }, []);

  useEffect(() => {
    if (fromNodeId && toNodeId) {
      handleCalculateRoute();
    }
  }, []);

  const handleCalculateRoute = async () => {
    if (!fromNodeId || !toNodeId) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const route = await calculateRoute(fromNodeId, toNodeId, isAccessible);
      setRouteResult(route);
      
      const startNode = nodes.find((n) => n.id === fromNodeId);
      if (startNode) {
        setActiveFloorId(startNode.floorId);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to compute route');
      setRouteResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectNodeOnMap = (node: NodeItem) => {
    if (!fromNodeId || (fromNodeId && toNodeId)) {
      setFromNodeId(node.id);
      setToNodeId(null);
      setRouteResult(null);
    } else {
      setToNodeId(node.id);
    }
  };

  const handleConfirmSimulatedLocation = (predictedId: string) => {
    setPredictedNodeId(predictedId);
    setFromNodeId(predictedId);
    const predNode = nodes.find((n) => n.id === predictedId);
    if (predNode) {
      setActiveFloorId(predNode.floorId);
    }
  };

  const handleResetRoute = () => {
    setFromNodeId(null);
    setToNodeId(null);
    setRouteResult(null);
    setPredictedNodeId(null);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
      
      {/* Top Header */}
      <Navbar
        onOpenPositioningModal={() => setIsPositioningModalOpen(true)}
        onToggleAdmin={() => setIsAdminOpen((prev) => !prev)}
        isAdminOpen={isAdminOpen}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden p-3 gap-3">
        
        {/* Left Control Sidebar */}
        <NavigationSidebar
          nodes={nodes}
          buildings={buildings}
          floors={floors}
          fromNodeId={fromNodeId}
          toNodeId={toNodeId}
          onSelectFromNode={(id) => setFromNodeId(id || null)}
          onSelectToNode={(id) => setToNodeId(id || null)}
          isAccessible={isAccessible}
          onToggleAccessible={() => setIsAccessible((prev) => !prev)}
          onCalculateRoute={handleCalculateRoute}
          routeResult={routeResult}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onResetRoute={handleResetRoute}
        />

        {/* Center Interactive SVG Map Engine */}
        <section className="flex-1 h-full min-h-[500px]">
          <SVGFloorMap
            buildings={buildings}
            floors={floors}
            activeFloorId={activeFloorId}
            onSelectFloor={setActiveFloorId}
            nodes={nodes}
            currentLocationNodeId={fromNodeId}
            destinationNodeId={toNodeId}
            routeResult={routeResult}
            onSelectNode={handleSelectNodeOnMap}
            predictedNodeId={predictedNodeId}
          />
        </section>

      </main>

      {/* Positioning Modal */}
      <PositioningModal
        isOpen={isPositioningModalOpen}
        onClose={() => setIsPositioningModalOpen(false)}
        nodes={nodes}
        onConfirmLocation={handleConfirmSimulatedLocation}
      />

      {/* Admin Dashboard */}
      <AdminDashboard
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        nodes={nodes}
        edges={edges}
        floors={floors}
        buildings={buildings}
      />

    </div>
  );
}

export default App;
