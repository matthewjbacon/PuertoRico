import { runUsageAggregationOnce } from '@/server/scheduler';

jest.mock('@/services/costMonitoring', () => ({
  costMonitoringService: {
    recordUsage: jest.fn(async () => undefined),
  }
}));

describe('Scheduler aggregation', () => {
  it('should aggregate and record usage', async () => {
    const fakePool: any = {
      connect: async () => ({
        query: async (sql: string) => {
          if (sql.includes('FROM devices')) return { rows: [{ tenant_id: 't1', cnt: 5 }] } as any;
          if (sql.includes('FROM telemetry')) return { rows: [{ tenant_id: 't1', bytes: 12345 }] } as any;
          return { rows: [] } as any;
        },
        release: () => undefined,
      }),
    };

    await runUsageAggregationOnce(fakePool);
    const { costMonitoringService } = require('@/services/costMonitoring');
    expect(costMonitoringService.recordUsage).toHaveBeenCalled();
  });
});


