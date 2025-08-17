import { mqttClient } from '@/server/mqtt';
import { otaUpdateService } from '@/services/otaUpdateService';
import { logger as rootLogger } from '@/utils/logger';

const logger = rootLogger.child('ota-handler');

export function initOTAHandlers(): void {
  if (!mqttClient) return;

  mqttClient.subscribe('devices/+/ota/status', (err) => {
    if (err) logger.error('MQTT subscribe error for OTA status', err);
  });

  mqttClient.on('message', async (topic, payload) => {
    try {
      if (!topic.endsWith('/ota/status')) return;
      const parts = topic.split('/');
      const deviceId = parts[1];
      const msg = JSON.parse(payload.toString());
      // Expect { jobId, progress, status, errorMessage? }
      await otaUpdateService.updateProgress(msg.jobId, msg.progress, msg.status, msg.errorMessage);
    } catch (error) {
      logger.error('Failed to handle OTA status message', error, { topic });
    }
  });
}

export default initOTAHandlers;


