import initOTAHandlers from '@/handlers/otaUpdateHandler';

describe('OTA MQTT handler', () => {
  it('subscribes and updates progress on OTA status messages', async () => {
    const subscribe = jest.fn((_t: string, cb: Function) => cb(null));
    const onHandlers: Record<string, Function> = {};
    const on = jest.fn((event: string, cb: Function) => { onHandlers[event] = cb; });

    jest.mock('@/server/mqtt', () => ({ mqttClient: { subscribe, on } }));
    const updateProgress = jest.fn(async () => undefined);
    jest.mock('@/services/otaUpdateService', () => ({ otaUpdateService: { updateProgress } }));

    // Re-require with mocks
    const { default: handler } = require('@/handlers/otaUpdateHandler');
    handler();

    expect(subscribe).toHaveBeenCalledWith('devices/+/ota/status', expect.any(Function));

    // Simulate MQTT message
    const payload = Buffer.from(JSON.stringify({ jobId: 'job-1', progress: 50, status: 'in_progress' }));
    if (onHandlers['message']) {
      await onHandlers['message']('devices/D1/ota/status', payload);
    }
    expect(updateProgress).toHaveBeenCalledWith('job-1', 50, 'in_progress', undefined);
  });
});


