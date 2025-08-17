import request from 'supertest';
import EdgeConnectServer from '@/server/index';

jest.mock('@/services/costMonitoring', () => ({
  costMonitoringService: {
    getUsage: jest.fn(async () => ({ telemetry_points: 100, telemetry_bytes: 10000 })),
    generateReport: jest.fn(async () => ({ usage: { telemetry_points: 100 }, cost: 1.2, currency: 'USD' })),
    optimize: jest.fn(async () => ({ recommendations: [{ id: 'retention', text: 'Reduce retention', impact: 'medium', savingsEstimate: '15%' }] })),
  }
}));

describe('Billing routes', () => {
  let app: any;

  beforeAll(() => {
    const server = new EdgeConnectServer();
    app = server.getApp();
  });

  it('should return usage', async () => {
    const res = await request(app).get('/api/v1/billing/usage/tenant-1');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.telemetry_points).toBe(100);
  });

  it('should return report', async () => {
    const res = await request(app).get('/api/v1/billing/reports/tenant-1?month=2024-08');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.cost).toBeDefined();
  });

  it('should return optimization recommendations', async () => {
    const res = await request(app).get('/api/v1/billing/optimize/tenant-1');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.recommendations).toBeDefined();
  });
});


