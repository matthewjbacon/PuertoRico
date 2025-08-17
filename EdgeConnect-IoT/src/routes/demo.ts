import express from 'express';
import { Server as SocketIOServer } from 'socket.io';
import { DeviceSimulatorService } from '@/services/deviceSimulator';

export function demoRoutesFactory(io: SocketIOServer): express.Router {
  const router = express.Router();
  const simulator = new DeviceSimulatorService(io);

  router.post('/start', (req, res) => {
    const { config, devicesPerVertical } = req.body || {};
    const session = simulator.createSession(config, devicesPerVertical ?? 3);
    res.json({ success: true, data: session, timestamp: new Date() });
  });

  router.post('/:sessionId/scenario', (req, res) => {
    const ok = simulator.triggerScenario(req.params.sessionId, req.body?.scenario);
    res.json({ success: ok, timestamp: new Date() });
  });

  router.get('/:sessionId/status', (req, res) => {
    const status = simulator.getStatus(req.params.sessionId);
    if (!status) return res.status(404).json({ success: false, error: 'NOT_FOUND' });
    res.json({ success: true, data: status, timestamp: new Date() });
  });

  return router;
}

export default demoRoutesFactory;


