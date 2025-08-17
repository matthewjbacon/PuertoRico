import cron from 'node-cron';
import { Pool } from 'pg';
import { config } from '@/config';
import { logger as rootLogger } from '@/utils/logger';

const logger = rootLogger.child('scheduler');

export function initUsageSchedulers(): void {
  const pg = config.get<any>('database.postgres');
  const pool = new Pool({
    host: pg.host,
    port: pg.port,
    database: pg.database,
    user: pg.username,
    password: pg.password,
    ssl: pg.ssl ? { rejectUnauthorized: false } : undefined,
    max: pg.pool?.max ?? 10,
  });

  // Every hour: record active device count per tenant and approximate storage
  cron.schedule('0 * * * *', async () => {
    await runUsageAggregationOnce(pool);
  });
}

export default initUsageSchedulers;

export async function runUsageAggregationOnce(pool: Pool): Promise<void> {
  const client = await pool.connect();
  try {
    logger.info('Running hourly usage aggregation');
    const devices = await client.query(
      `SELECT tenant_id, COUNT(*) AS cnt FROM devices WHERE is_active = TRUE GROUP BY tenant_id`
    );
    const storage = await client.query(
      `SELECT d.tenant_id, COALESCE(SUM(length(t.value::text)),0) AS bytes
       FROM telemetry t JOIN devices d ON d.id = t.device_id
       WHERE t.timestamp >= NOW() - INTERVAL '30 days'
       GROUP BY d.tenant_id`
    );
    const today = new Date();
    const period = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    const { costMonitoringService } = await import('@/services/costMonitoring');

    await Promise.all([
      ...devices.rows.map((r: any) => costMonitoringService.recordUsage({ tenantId: r.tenant_id, metricType: 'active_devices', value: Number(r.cnt), period })),
      ...storage.rows.map((r: any) => costMonitoringService.recordUsage({ tenantId: r.tenant_id, metricType: 'storage_bytes', value: Number(r.bytes), period })),
    ]);
    logger.info('Hourly usage aggregation completed');
  } catch (error) {
    logger.error('Hourly usage aggregation failed', error);
  } finally {
    client.release();
  }
}


