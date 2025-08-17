import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { config } from '@/config';
import { logger as rootLogger } from '@/utils/logger';

export class TelemetryService {
  private pool: Pool;
  private logger = rootLogger.child('telemetry-service');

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
      idleTimeoutMillis: pg.pool?.idleTimeoutMillis ?? 30000,
    });
  }

  public async ingest(data: {
    deviceId: string;
    timestamp?: string | Date;
    dataType: string;
    value: any;
    unit?: string;
    quality?: string;
    location?: any;
    metadata?: any;
  }): Promise<void> {
    const client = await this.pool.connect();
    try {
      // Resolve device and tenant
      const devRes = await client.query('SELECT id, tenant_id FROM devices WHERE device_id = $1 LIMIT 1', [data.deviceId]);
      if (devRes.rows.length === 0) {
        this.logger.warn('Telemetry for unknown deviceId; skipping persist', { deviceId: data.deviceId });
        return;
      }
      const deviceRow = devRes.rows[0];

      // Insert telemetry
      const valueJson = JSON.stringify(data.value);
      await client.query(
        `INSERT INTO telemetry (id, device_id, timestamp, data_type, value, unit, quality, location, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          uuidv4(),
          deviceRow.id,
          data.timestamp ? new Date(data.timestamp) : new Date(),
          data.dataType,
          valueJson,
          data.unit ?? null,
          data.quality ?? null,
          data.location ? JSON.stringify(data.location) : null,
          data.metadata ? JSON.stringify(data.metadata) : null,
        ]
      );

      // Record usage metrics (telemetry points and bytes)
      try {
        const { costMonitoringService } = await import('@/services/costMonitoring');
        const today = new Date();
        const period = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
        await Promise.all([
          costMonitoringService.recordUsage({ tenantId: deviceRow.tenant_id, metricType: 'telemetry_points', value: 1, period }),
          costMonitoringService.recordUsage({ tenantId: deviceRow.tenant_id, metricType: 'telemetry_bytes', value: Buffer.byteLength(valueJson, 'utf8'), period }),
        ]);
      } catch (e) {
        this.logger.warn('Failed to record usage metrics (non-fatal)');
      }
    } finally {
      client.release();
    }
  }

  public async getByDevice(deviceId: string, limit: number = 100) {
    const client = await this.pool.connect();
    try {
      const res = await client.query(
        `SELECT t.* FROM telemetry t
         JOIN devices d ON d.id = t.device_id
         WHERE d.device_id = $1
         ORDER BY t.timestamp DESC
         LIMIT $2`,
        [deviceId, limit]
      );
      return res.rows;
    } finally {
      client.release();
    }
  }
}

export const telemetryService = new TelemetryService();

export default TelemetryService;



