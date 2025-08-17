import { Client } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { config } from '@/config';
import { logger } from '@/utils/logger';

async function seed(): Promise<void> {
  const pgConfig = config.get<any>('database.postgres');
  const client = new Client({
    host: pgConfig.host,
    port: pgConfig.port,
    database: pgConfig.database,
    user: pgConfig.username,
    password: pgConfig.password,
    ssl: pgConfig.ssl ? { rejectUnauthorized: false } : undefined,
  });

  try {
    await client.connect();
    logger.info('Connected to Postgres for seeding');
    await client.query('BEGIN');

    // Seed tenant
    const tenantId = uuidv4();
    await client.query(
      'INSERT INTO tenants (id, name, domain) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [tenantId, 'Demo Tenant', 'demo.local']
    );

    // Seed devices for three verticals
    const devices = [
      { name: 'Medical Refrigerator Sensor', type: 'medical_sensor', vertical: 'medical_logistics' },
      { name: 'Field Soil Sensor', type: 'agriculture_sensor', vertical: 'precision_agriculture' },
      { name: 'Substation Voltage Monitor', type: 'infrastructure_sensor', vertical: 'critical_infrastructure' },
    ];

    for (const d of devices) {
      const id = uuidv4();
      await client.query(
        `INSERT INTO devices (
          id, device_id, name, type, vertical, status, tenant_id,
          metadata, capabilities, location, last_seen, firmware_version, hardware_version,
          is_active, version
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, NOW(), $11, $12,
          true, 1
        ) ON CONFLICT (device_id) DO NOTHING`,
        [
          id,
          `${d.vertical.slice(0,3).toUpperCase()}_${d.type.slice(0,3).toUpperCase()}_${Date.now().toString(36)}`,
          d.name,
          d.type,
          d.vertical,
          'provisioning',
          tenantId,
          JSON.stringify({ manufacturer: 'EdgeConnect', model: 'EC-1000', serialNumber: uuidv4() }),
          JSON.stringify([{ name: 'temperature_monitoring', version: '1.0', isEnabled: true }]),
          JSON.stringify({ latitude: 40.7128, longitude: -74.0060 }),
          '1.0.0',
          '1.0.0',
        ]
      );
    }

    await client.query('COMMIT');
    logger.info('Seed data inserted');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    logger.error('Seeding failed', error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

seed().catch((e) => {
  logger.error('Seed script error', e);
  process.exit(1);
});



