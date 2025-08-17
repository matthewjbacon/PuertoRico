import React, { useEffect } from 'react';
import { webSocketService } from '@/services/websocket.service';
import { useDashboardStore } from '@/store/dashboard.store';

export const InfrastructureDashboard: React.FC = () => {
  useEffect(() => {
    webSocketService.connect().catch(() => undefined);
    const onTelemetry = (d: any) => {
      useDashboardStore.getState().updateRealTimeData({ type: 'telemetry', timestamp: new Date(), data: d, source: 'websocket', metadata: {} });
    };
    webSocketService.getSocket()?.on('telemetry_data', onTelemetry);
    return () => webSocketService.disconnect();
  }, []);

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-semibold text-orange-600">Critical Infrastructure</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="rounded-lg border p-4">Asset Monitoring & Status</div>
        <div className="rounded-lg border p-4">Vibration Analysis & Trends</div>
        <div className="rounded-lg border p-4">Safety Protocol Compliance</div>
        <div className="rounded-lg border p-4">Predictive Maintenance Schedule</div>
        <div className="rounded-lg border p-4">EPA Reporting & Compliance</div>
      </div>
    </div>
  );
};

export default InfrastructureDashboard;


