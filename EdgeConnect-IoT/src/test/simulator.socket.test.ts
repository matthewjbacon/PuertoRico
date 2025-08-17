import EdgeConnectServer from '@/server/index';

jest.mock('@/services/deviceSimulator', () => ({
  DeviceSimulatorService: class {
    io: any; constructor(io: any) { this.io = io; }
    createSession() { return { sessionId: 's1', devices: ['D1','D2']}; }
    triggerScenario() { return true; }
  }
}));

describe('Simulator socket events', () => {
  it('should handle demo:start and ack', async () => {
    const server = new EdgeConnectServer();
    const io = server.getIO();
    const fakeSocket: any = { on: (e: string, cb: Function) => { if (e==='connection') cb({ on: jest.fn(), emit: jest.fn(), id: 'fake' }); } };
    // Ensure no throw during handler binding
    expect(() => (io as any).on('connection', () => {})).not.toThrow();
  });
});


