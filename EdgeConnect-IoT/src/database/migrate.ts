import { Client } from 'pg';
import { config } from '@/config';
import { logger } from '@/utils/logger';

async function runMigrations(): Promise<void> {
  const pgConfig = config.get<any>('database.postgres');
  const client = new Client({
    host: pgConfig.host,
    port: pgConfig.port,
    database: pgConfig.database,
    user: pgConfig.username,
    password: pgConfig.password,
    ssl: pgConfig.ssl ? { rejectUnauthorized: false } : undefined,
  });

  const ddl = `
  CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    domain TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS devices (
    id UUID PRIMARY KEY,
    device_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    vertical TEXT NOT NULL,
    status TEXT NOT NULL,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    metadata JSONB NOT NULL,
    capabilities JSONB NOT NULL,
    location JSONB NOT NULL,
    last_seen TIMESTAMPTZ,
    firmware_version TEXT,
    hardware_version TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_devices_tenant ON devices(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_devices_status ON devices(status);

  CREATE TABLE IF NOT EXISTS telemetry (
    id UUID PRIMARY KEY,
    device_id UUID NOT NULL REFERENCES devices(id),
    timestamp TIMESTAMPTZ NOT NULL,
    data_type TEXT NOT NULL,
    value JSONB NOT NULL,
    unit TEXT,
    quality TEXT,
    location JSONB,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_telemetry_device_time ON telemetry(device_id, timestamp DESC);

  CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  );

  -- Device Simulations
  CREATE TABLE IF NOT EXISTS device_simulations (
    id UUID PRIMARY KEY,
    device_id UUID REFERENCES devices(id),
    is_active BOOLEAN DEFAULT TRUE,
    simulation_config JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  -- Cost Tracking
  CREATE TABLE IF NOT EXISTS usage_metrics (
    id UUID PRIMARY KEY,
    tenant_id UUID,
    metric_type VARCHAR(50),
    value BIGINT,
    period DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_usage_metrics_tenant_period ON usage_metrics(tenant_id, period);

  -- Predictive Models
  CREATE TABLE IF NOT EXISTS ml_models (
    id UUID PRIMARY KEY,
    vertical VARCHAR(50),
    device_type VARCHAR(100),
    model_data JSONB,
    accuracy DECIMAL(5,4),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  -- OTA Updates
  CREATE TABLE IF NOT EXISTS firmware_releases (
    id UUID PRIMARY KEY,
    version VARCHAR(50),
    device_types TEXT[],
    release_notes TEXT,
    file_path VARCHAR(255),
    checksum_sha256 VARCHAR(64),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS ota_update_jobs (
    id UUID PRIMARY KEY,
    device_id UUID REFERENCES devices(id),
    firmware_release_id UUID REFERENCES firmware_releases(id),
    status VARCHAR(50) DEFAULT 'scheduled',
    progress INTEGER DEFAULT 0,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error_message TEXT
  );
  `;

  try {
    await client.connect();
    logger.info('Connected to Postgres');
    await client.query('BEGIN');
    await client.query(ddl);
    await client.query('COMMIT');
    logger.info('Database migrations applied');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    logger.error('Migration failed', error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

runMigrations().catch((e) => {
  logger.error('Migration script error', e);
  process.exit(1);
});



