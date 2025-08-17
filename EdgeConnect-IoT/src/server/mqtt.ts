import mqtt, { MqttClient } from 'mqtt';
import { config } from '@/config';
import { logger as rootLogger } from '@/utils/logger';

const logger = rootLogger.child('mqtt');

let client: MqttClient | null = null;

function initMqtt(): void {
  try {
    const finalUrl = config.get<string>('mqtt.brokerUrl');
    client = mqtt.connect(finalUrl, {
      clientId: config.get<string>('mqtt.clientId'),
      username: config.get<string>('mqtt.username'),
      password: config.get<string>('mqtt.password'),
      reconnectPeriod: 2000,
    });

    client.on('connect', () => {
      logger.info('Connected to MQTT broker', { url: finalUrl });
      client?.subscribe(['devices/+/telemetry', 'devices/+/status'], (err) => {
        if (err) logger.error('MQTT subscribe error', err);
      });
    });

    client.on('message', async (topic, payload) => {
      try {
        const parts = topic.split('/');
        const deviceId = parts[1];
        const type = parts[2];
        const data = JSON.parse(payload.toString());

        if (type === 'telemetry') {
          const { telemetryService } = await import('@/services/telemetry-service');
          await telemetryService.ingest({ deviceId, ...data });
        } else if (type === 'status') {
          const { deviceService } = await import('@/services/device-service');
          await deviceService.updateDeviceStatus(deviceId, data.status, data.metadata);
        }
      } catch (error) {
        logger.error('MQTT message handling error', error, { topic });
      }
    });

    client.on('error', (error) => logger.error('MQTT error', error));
    client.on('reconnect', () => logger.info('MQTT reconnecting'));
    client.on('close', () => logger.info('MQTT connection closed'));

    // Bridge realtime events to MQTT topics
    try {
      const { realtime } = require('@/server/realtime');
      realtime.on('device:created', (evt: any) => client?.publish('dashboard/device_update', JSON.stringify({ action: 'created', device: evt.device })));
      realtime.on('device:updated', (evt: any) => client?.publish('dashboard/device_update', JSON.stringify({ action: 'updated', device: evt.device })));
      realtime.on('device:deleted', (evt: any) => client?.publish('dashboard/device_update', JSON.stringify({ action: 'deleted', device: evt.device })));
      realtime.on('device:status_changed', (evt: any) => client?.publish('dashboard/status_change', JSON.stringify({ deviceId: evt.device.id, status: evt.device.status })));
    } catch {}
  } catch (error) {
    logger.error('Failed to initialize MQTT client', error);
  }
}

initMqtt();

export { client as mqttClient };



