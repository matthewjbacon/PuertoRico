import request from 'supertest';
import EdgeConnectServer from '@/server/index';

// Mock telemetry service to avoid DB
jest.mock('@/services/telemetry-service', () => ({
  telemetryService: {
    ingest: jest.fn(async () => undefined),
    getByDevice: jest.fn(async () => ([{ data_type: 'temperature', value: { v: 1 } }])),
  }
}));

describe('Telemetry routes', () => {
  let app: any;
  beforeAll(() => {
    const s = new EdgeConnectServer();
    app = s.getApp();
  });

  it('should ingest telemetry', async () => {
    const res = await request(app).post('/api/v1/telemetry/ingest').send({ deviceId: 'D1', dataType: 'temperature', value: 4.2, unit: 'celsius' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should get device telemetry', async () => {
    const res = await request(app).get('/api/v1/telemetry/device/D1');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});


