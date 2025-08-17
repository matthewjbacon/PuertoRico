import React, { useEffect, useMemo, useState } from 'react';
import { webSocketService } from '@/services/websocket.service';
import { useDashboardStore } from '@/store/dashboard.store';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceArea } from 'recharts';
import DemoControlPanel from '@/components/demo/DemoControlPanel';

export const MedicalLogisticsDashboard: React.FC = () => {
  useEffect(() => {
    webSocketService.connect().catch(() => undefined);
    const onTelemetry = (d: any) => {
      useDashboardStore.getState().updateRealTimeData({ type: 'telemetry', timestamp: new Date(), data: d, source: 'websocket', metadata: {} });
    };
    const onAlert = (a: any) => {
      useDashboardStore.getState().addAlert({ id: a.id, type: a.type, severity: a.severity, message: a.message, timestamp: new Date(), acknowledged: false, status: 'ACTIVE', source: 'system', metadata: {} } as any);
    };
    webSocketService.getSocket()?.on('telemetry_data', onTelemetry);
    webSocketService.getSocket()?.on('alert_triggered', onAlert);
    return () => webSocketService.disconnect();
  }, []);

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-semibold text-primary-600">Medical Logistics</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <DemoControlPanel />
        <div className="rounded-lg border p-4">
          <div className="mb-2 font-medium">Real-time Temperature (2-8°C)</div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <LineChart data={data.slice(-50)} margin={{ left: 12, right: 12, top: 10, bottom: 10 }}>
                <XAxis hide dataKey="time"/>
                <YAxis domain={[0, 20]} tickCount={5}/>
                <Tooltip formatter={(v) => `${v} °C`} labelFormatter={() => ''}/>
                <ReferenceArea y1={2} y2={8} fill="#10b981" fillOpacity={0.1} />
                <Line type="monotone" dataKey="value" stroke="#3b82f6" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border p-4">Chain of Custody Tracking</div>
        <div className="rounded-lg border p-4">Critical Alerts Panel</div>
        <div className="rounded-lg border p-4">FDA Compliance Reporting</div>
        <div className="rounded-lg border p-4">Temperature Trend Chart</div>
      </div>
    </div>
  );
};

export default MedicalLogisticsDashboard;


