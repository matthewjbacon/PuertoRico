import { v4 as uuidv4 } from 'uuid';
import { Server as SocketIOServer } from 'socket.io';
import { mqttClient } from '@/server/mqtt';
import { logger as rootLogger } from '@/utils/logger';
import { DeviceVertical, DeviceStatus } from '@/types';

type SimulationConfig = {
  intervalMs: number;
  offlineProbability: number;
  alertProbability: number;
};

interface SimulatedDevice {
  id: string;
  deviceId: string;
  vertical: DeviceVertical;
  isOnline: boolean;
  timer?: NodeJS.Timeout;
}

export class DeviceSimulatorService {
  private io: SocketIOServer;
  private logger = rootLogger.child('simulator');
  private sessions: Map<string, { id: string; devices: SimulatedDevice[]; config: SimulationConfig; startedAt: Date; }> = new Map();

  constructor(io: SocketIOServer) {
    this.io = io;
  }

  public createSession(config: Partial<SimulationConfig> = {}, devicesPerVertical = 3) {
    const sessionId = uuidv4();
    const finalConfig: SimulationConfig = {
      intervalMs: config.intervalMs ?? 2000,
      offlineProbability: config.offlineProbability ?? 0.05,
      alertProbability: config.alertProbability ?? 0.05,
    };

    const devices: SimulatedDevice[] = [];
    const verticals: DeviceVertical[] = [
      DeviceVertical.MEDICAL_LOGISTICS,
      DeviceVertical.PRECISION_AGRICULTURE,
      DeviceVertical.CRITICAL_INFRASTRUCTURE,
    ];
    for (const v of verticals) {
      for (let i = 0; i < devicesPerVertical; i++) {
        devices.push({ id: uuidv4(), deviceId: `${v}_${i}_${Date.now().toString(36)}`.toUpperCase(), vertical: v, isOnline: true });
      }
    }

    this.sessions.set(sessionId, { id: sessionId, devices, config: finalConfig, startedAt: new Date() });
    devices.forEach((d) => this.startDeviceLoop(sessionId, d));
    this.logger.info('Demo session created', { sessionId, devices: devices.length });
    return { sessionId, devices: devices.map(d => d.deviceId) };
  }

  public getStatus(sessionId: string) {
    const s = this.sessions.get(sessionId);
    if (!s) return null;
    return {
      sessionId: s.id,
      startedAt: s.startedAt,
      devices: s.devices.map(d => ({ deviceId: d.deviceId, vertical: d.vertical, online: d.isOnline })),
    };
  }

  public triggerScenario(sessionId: string, scenario: string) {
    const s = this.sessions.get(sessionId);
    if (!s) return false;
    switch (scenario) {
      case 'medical_temperature_alert':
        s.devices.filter(d => d.vertical === DeviceVertical.MEDICAL_LOGISTICS).slice(0, 1).forEach(d => this.emitMedicalTelemetry(d, true));
        return true;
      case 'agriculture_moisture_drop':
        s.devices.filter(d => d.vertical === DeviceVertical.PRECISION_AGRICULTURE).slice(0, 1).forEach(d => this.emitAgricultureTelemetry(d, true));
        return true;
      case 'infrastructure_vibration_spike':
        s.devices.filter(d => d.vertical === DeviceVertical.CRITICAL_INFRASTRUCTURE).slice(0, 1).forEach(d => this.emitInfrastructureTelemetry(d, true));
        return true;
      case 'network_outage':
        s.devices.forEach(d => d.isOnline = false);
        return true;
      default:
        return false;
    }
  }

  public stopSession(sessionId: string) {
    const s = this.sessions.get(sessionId);
    if (!s) return;
    s.devices.forEach(d => d.timer && clearInterval(d.timer));
    this.sessions.delete(sessionId);
  }

  private startDeviceLoop(sessionId: string, device: SimulatedDevice) {
    const s = this.sessions.get(sessionId);
    if (!s) return;
    const { intervalMs, offlineProbability } = s.config;
    device.timer = setInterval(() => {
      if (Math.random() < offlineProbability) {
        device.isOnline = !device.isOnline;
        this.io.emit('status_change', { deviceId: device.deviceId, status: device.isOnline ? DeviceStatus.ONLINE : DeviceStatus.OFFLINE });
        return;
      }
      if (!device.isOnline) return;
      switch (device.vertical) {
        case DeviceVertical.MEDICAL_LOGISTICS:
          this.emitMedicalTelemetry(device);
          break;
        case DeviceVertical.PRECISION_AGRICULTURE:
          this.emitAgricultureTelemetry(device);
          break;
        case DeviceVertical.CRITICAL_INFRASTRUCTURE:
          this.emitInfrastructureTelemetry(device);
          break;
      }
    }, intervalMs);
  }

  private emitMedicalTelemetry(device: SimulatedDevice, forceAlert = false) {
    const tempNormal = 2 + Math.random() * 6;
    const temp = forceAlert ? 10 + Math.random() * 5 : (Math.random() < 0.05 ? 9 + Math.random() * 2 : tempNormal);
    const battery = 60 + Math.random() * 40;
    const payload = { deviceId: device.deviceId, dataType: 'temperature', value: Number(temp.toFixed(2)), unit: 'celsius' };
    this.io.emit('telemetry_data', payload);
    mqttClient?.publish(`devices/${device.deviceId}/telemetry`, JSON.stringify(payload));
    if (temp > 8.0) {
      this.io.emit('alert_triggered', { id: uuidv4(), type: 'temperature_violation', severity: 'high', message: 'Temperature out of FDA range', timestamp: new Date() });
    }
    this.io.emit('metric_update', { deviceId: device.deviceId, battery: Number(battery.toFixed(0)) });
  }

  private emitAgricultureTelemetry(device: SimulatedDevice, forceDrop = false) {
    const moistureNormal = 0.3 + Math.random() * 0.4; // 30%-70%
    const moisture = forceDrop ? 0.1 + Math.random() * 0.1 : (Math.random() < 0.05 ? 0.15 + Math.random() * 0.1 : moistureNormal);
    const ph = 5.5 + Math.random() * 2.0;
    const nutrients = { N: Math.random() * 100, P: Math.random() * 100, K: Math.random() * 100 };
    const payload = { deviceId: device.deviceId, dataType: 'soil_moisture', value: Number(moisture.toFixed(2)), unit: '%' };
    this.io.emit('telemetry_data', payload);
    mqttClient?.publish(`devices/${device.deviceId}/telemetry`, JSON.stringify(payload));
    if (moisture < 0.2) {
      this.io.emit('alert_triggered', { id: uuidv4(), type: 'low_soil_moisture', severity: 'medium', message: 'Irrigation recommended', timestamp: new Date() });
    }
    this.io.emit('metric_update', { deviceId: device.deviceId, ph: Number(ph.toFixed(2)), nutrients });
  }

  private emitInfrastructureTelemetry(device: SimulatedDevice, forceSpike = false) {
    const vibrationNormal = 0.5 + Math.random() * 1.0;
    const vibration = forceSpike ? 3 + Math.random() * 2 : (Math.random() < 0.05 ? 2 + Math.random() * 1 : vibrationNormal);
    const pressure = 50 + Math.random() * 50;
    const payload = { deviceId: device.deviceId, dataType: 'vibration', value: Number(vibration.toFixed(2)), unit: 'mm/s' };
    this.io.emit('telemetry_data', payload);
    mqttClient?.publish(`devices/${device.deviceId}/telemetry`, JSON.stringify(payload));
    if (vibration > 2.5) {
      this.io.emit('alert_triggered', { id: uuidv4(), type: 'vibration_spike', severity: 'high', message: 'Potential equipment failure risk', timestamp: new Date() });
    }
    this.io.emit('metric_update', { deviceId: device.deviceId, pressure: Number(pressure.toFixed(0)) });
  }
}

export default DeviceSimulatorService;


