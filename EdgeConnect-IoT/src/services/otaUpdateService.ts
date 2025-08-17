import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { config } from '@/config';
import { logger as rootLogger } from '@/utils/logger';

export class OTAUpdateService {
  private pool: Pool;
  private logger = rootLogger.child('ota');
  private storagePath: string = process.env.OTA_STORAGE_PATH || path.resolve('./firmware');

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
    if (!fs.existsSync(this.storagePath)) fs.mkdirSync(this.storagePath, { recursive: true });
  }

  public async createRelease(version: string, deviceTypes: string[], fileBuffer: Buffer, releaseNotes?: string) {
    const id = uuidv4();
    const fileName = `${version}-${Date.now()}.bin`;
    const filePath = path.join(this.storagePath, fileName);
    fs.writeFileSync(filePath, fileBuffer);
    const checksum = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    const client = await this.pool.connect();
    try {
      await client.query(
        `INSERT INTO firmware_releases (id, version, device_types, release_notes, file_path, checksum_sha256)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, version, deviceTypes, releaseNotes ?? null, filePath, checksum]
      );
      return { id, version, checksum };
    } finally { client.release(); }
  }

  public async scheduleUpdate(deviceId: string, firmwareReleaseId: string) {
    const id = uuidv4();
    const client = await this.pool.connect();
    try {
      await client.query(
        `INSERT INTO ota_update_jobs (id, device_id, firmware_release_id, status)
         VALUES ($1, $2, $3, 'scheduled')`,
        [id, deviceId, firmwareReleaseId]
      );
      return { id };
    } finally { client.release(); }
  }

  public async updateProgress(jobId: string, progress: number, status: string, errorMessage?: string) {
    const client = await this.pool.connect();
    try {
      await client.query(
        `UPDATE ota_update_jobs SET progress = $2, status = $3, error_message = $4, completed_at = CASE WHEN $3 IN ('completed','failed') THEN NOW() ELSE completed_at END WHERE id = $1`,
        [jobId, progress, status, errorMessage ?? null]
      );
    } finally { client.release(); }
  }
}

export const otaUpdateService = new OTAUpdateService();
export default OTAUpdateService;


