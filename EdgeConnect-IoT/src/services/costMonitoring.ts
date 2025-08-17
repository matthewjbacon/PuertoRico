import { Pool } from 'pg';
import { config } from '@/config';
import { logger as rootLogger } from '@/utils/logger';
import { v4 as uuidv4 } from 'uuid';

export interface UsageMetric {
  tenantId: string;
  metricType: 'telemetry_points' | 'telemetry_bytes' | 'storage_bytes' | 'active_devices';
  value: number;
  period: Date; // daily
}

export class CostMonitoringService {
  private pool: Pool;
  private logger = rootLogger.child('cost-monitoring');

  constructor() {
    const pg = config.get<any>('database.postgres');
    this.pool = new Pool({
      host: pg.host,
      port: pg.port,
      database: pg.database,
      user: pg.username,
      password: pg.password,
      ssl: pg.ssl ? { rejectUnauthorized: false } : undefined,
      max: pg.pool?.max ?? 10,
    });
  }

  public async recordUsage(metric: UsageMetric): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(
        `INSERT INTO usage_metrics (id, tenant_id, metric_type, value, period)
         VALUES ($1, $2, $3, $4, $5)`,
        [uuidv4(), metric.tenantId, metric.metricType, metric.value, metric.period]
      );
    } finally {
      client.release();
    }
  }

  public async getUsage(tenantId: string, start: Date, end: Date): Promise<any> {
    const client = await this.pool.connect();
    try {
      const res = await client.query(
        `SELECT metric_type, SUM(value) AS total
         FROM usage_metrics
         WHERE tenant_id = $1 AND period BETWEEN $2 AND $3
         GROUP BY metric_type`,
        [tenantId, start, end]
      );
      return res.rows.reduce((acc: any, r) => ({ ...acc, [r.metric_type]: Number(r.total) }), {});
    } finally {
      client.release();
    }
  }

  public async generateReport(tenantId: string, month: string): Promise<any> {
    const [year, mon] = month.split('-').map(Number);
    const start = new Date(Date.UTC(year, mon - 1, 1));
    const end = new Date(Date.UTC(year, mon, 0));
    const usage = await this.getUsage(tenantId, start, end);
    const currency = process.env.BILLING_CURRENCY || 'USD';
    const pricing = {
      telemetry_points: 0.000001, // per point
      telemetry_bytes: 0.0000002, // per byte
      storage_bytes: 0.00000005, // per byte-month
      active_devices: 0.5, // per device per month
    };
    const cost = (
      (usage.telemetry_points || 0) * pricing.telemetry_points +
      (usage.telemetry_bytes || 0) * pricing.telemetry_bytes +
      (usage.storage_bytes || 0) * pricing.storage_bytes +
      (usage.active_devices || 0) * pricing.active_devices
    );
    return { usage, cost: Number(cost.toFixed(4)), currency, pricing };
  }

  public async optimize(tenantId: string): Promise<any> {
    // Simple heuristics-based recommendations
    return {
      recommendations: [
        { id: 'retention', text: 'Reduce telemetry retention from 90 to 60 days to save ~15%', impact: 'medium', savingsEstimate: '15%' },
        { id: 'batching', text: 'Batch telemetry uploads to reduce network egress by ~10%', impact: 'low', savingsEstimate: '10%' },
        { id: 'sampling', text: 'Lower high-frequency sensors from 1s to 5s to save ~30%', impact: 'high', savingsEstimate: '30%' },
      ],
    };
  }
}

export const costMonitoringService = new CostMonitoringService();
export default CostMonitoringService;


