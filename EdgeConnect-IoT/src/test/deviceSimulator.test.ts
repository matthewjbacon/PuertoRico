import { DeviceSimulatorService } from '@/services/deviceSimulator';

// Mock MQTT client
jest.mock('@/server/mqtt', () => ({ mqttClient: { publish: jest.fn(), subscribe: jest.fn(), on: jest.fn() } }));

describe('DeviceSimulatorService', () => {
  const io: any = { emit: jest.fn(), on: jest.fn() };

  it('creates a session and triggers medical alert scenario', () => {
    const sim = new DeviceSimulatorService(io);
    const session = sim.createSession({ intervalMs: 100000 }, 1); // large interval to avoid timer firing
    expect(session.sessionId).toBeDefined();
    expect(session.devices.length).toBeGreaterThan(0);

    const ok = sim.triggerScenario(session.sessionId, 'medical_temperature_alert');
    expect(ok).toBe(true);
    // Ensure telemetry and alerts were emitted
    const emits = (io.emit as jest.Mock).mock.calls.map((c) => c[0]);
    expect(emits).toContain('telemetry_data');
    expect(emits).toContain('alert_triggered');

    sim.stopSession(session.sessionId);
  });
});


