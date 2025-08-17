import request from 'supertest';
import EdgeConnectServer from '@/server/index';

jest.mock('@/services/predictiveAnalytics', () => ({
  predictiveAnalyticsService: { predictFailure: jest.fn(async (id) => ({ deviceId: id, riskLevel: 'low', probability: 0.6 })) }
}));

describe('Analytics routes', () => {
  let app: any;
  beforeAll(() => {
    const s = new EdgeConnectServer();
    app = s.getApp();
  });

  it('should predict failure', async () => {
    const res = await request(app).get('/api/v1/analytics/predict/dev-1');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.deviceId).toBe('dev-1');
  });
});


