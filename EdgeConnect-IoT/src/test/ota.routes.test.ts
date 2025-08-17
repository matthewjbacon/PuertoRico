import request from 'supertest';
import EdgeConnectServer from '@/server/index';

jest.mock('@/services/otaUpdateService', () => ({
  otaUpdateService: {
    createRelease: jest.fn(async (v, t, b, r) => ({ id: 'rel-1', version: v, checksum: 'abc123' })),
    scheduleUpdate: jest.fn(async (d, f) => ({ id: 'job-1' })),
  }
}));

describe('OTA routes', () => {
  let app: any;

  beforeAll(() => {
    const server = new EdgeConnectServer();
    app = server.getApp();
  });

  it('should create a release', async () => {
    const res = await request(app).post('/api/v1/ota/releases').send({ version: '1.0.1', deviceTypes: ['medical_sensor'], fileBase64: Buffer.from('test').toString('base64') });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeDefined();
  });

  it('should schedule an update job', async () => {
    const res = await request(app).post('/api/v1/ota/jobs').send({ deviceId: 'dev-1', firmwareReleaseId: 'rel-1' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeDefined();
  });
});


