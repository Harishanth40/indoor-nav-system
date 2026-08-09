import { Router } from 'express';
import {
  getBuildings,
  getFloors,
  getNodes,
  getEdges,
  computeRoute,
  simulatePositioning,
  getAccuracyReport,
  getLogs,
  addNode,
  addEdge,
} from '../controllers/navigationController';

const router = Router();

router.get('/buildings', getBuildings);
router.get('/floors', getFloors);
router.get('/nodes', getNodes);
router.get('/edges', getEdges);

router.post('/route', computeRoute);
router.post('/positioning/simulate', simulatePositioning);
router.get('/positioning/accuracy', getAccuracyReport);

router.get('/admin/logs', getLogs);
router.post('/admin/nodes', addNode);
router.post('/admin/edges', addEdge);

export default router;
