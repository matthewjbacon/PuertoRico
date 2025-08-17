import React, { useEffect } from 'react';
import { webSocketService } from '@/services/websocket.service';
import { useDashboardStore } from '@/store/dashboard.store';

export const AgricultureDashboard: React.FC = () => {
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
      <h2 className="text-2xl font-semibold text-green-600">Precision Agriculture</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="rounded-lg border p-4">Soil Conditions (Moisture, pH, Nutrients)</div>
        <div className="rounded-lg border p-4">Equipment Health & Predictive Maintenance</div>
        <div className="rounded-lg border p-4">Yield Optimization</div>
        <div className="rounded-lg border p-4">Weather & Irrigation Scheduling</div>
        <div className="rounded-lg border p-4">Sensor Map</div>
      </div>
    </div>
  );
};

export default AgricultureDashboard;


