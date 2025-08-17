import request from 'supertest';
import EdgeConnectServer from '@/server/index';

describe('Health Check', () => {
  let app: any;
  let server: any;

  beforeAll(async () => {
    const ecs = new EdgeConnectServer();
    app = ecs.getApp();
    server = ecs.getServer();
  });

  afterAll(async () => {
    if (server && server.close) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('GET /health should return healthy', async () => {
    const res = await request(app).get('/health').expect(200);
    expect(res.body.status).toBe('healthy');
  });
});


