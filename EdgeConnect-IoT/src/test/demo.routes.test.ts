import request from 'supertest';
import EdgeConnectServer from '@/server/index';

// Mock simulator to avoid MQTT and timers
class FakeSimulator {
  static sessions: Record<string, any> = {};
  io: any;
  constructor(io: any) { this.io = io; }
  createSession(config?: any, devicesPerVertical?: number) {
    const id = 'session-1';
    const devices = ['DEV_A', 'DEV_B'];
    FakeSimulator.sessions[id] = { id, devices, config, startedAt: new Date(), online: true };
    return { sessionId: id, devices };
  }
  triggerScenario(sessionId: string, scenario: string) { return !!FakeSimulator.sessions[sessionId]; }
  getStatus(sessionId: string) { return FakeSimulator.sessions[sessionId] || null; }
  stopSession(sessionId: string) { delete FakeSimulator.sessions[sessionId]; }
}

jest.mock('@/services/deviceSimulator', () => ({ DeviceSimulatorService: FakeSimulator }));

describe('Demo routes', () => {
  let app: any;

  beforeAll(() => {
    const server = new EdgeConnectServer();
    app = server.getApp();
  });

  it('should start a demo session', async () => {
    const res = await request(app).post('/api/v1/demo/start').send({ config: { intervalMs: 1000 }, devicesPerVertical: 2 });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.sessionId).toBeDefined();
  });

  it('should trigger a demo scenario and fetch status', async () => {
    const start = await request(app).post('/api/v1/demo/start').send({});
    const sid = start.body.data.sessionId;
    const scen = await request(app).post(`/api/v1/demo/${sid}/scenario`).send({ scenario: 'medical_temperature_alert' });
    expect(scen.status).toBe(200);
    const status = await request(app).get(`/api/v1/demo/${sid}/status`);
    expect(status.status).toBe(200);
    expect(status.body.data.id).toBe(sid);
  });
});


