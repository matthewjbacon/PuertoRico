import React, { useState } from 'react';
import { startDemo, triggerScenario, getDemoStatus } from '@/services/api';

export const DemoControlPanel: React.FC = () => {
  const [session, setSession] = useState<{ sessionId: string; devices: string[] } | null>(null);
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const begin = async () => {
    setLoading(true);
    const s = await startDemo({ intervalMs: 1500, offlineProbability: 0.05, alertProbability: 0.1 }, 3);
    setSession(s);
    setLoading(false);
  };

  const scenario = async (name: string) => {
    if (!session) return;
    await triggerScenario(session.sessionId, name);
    const st = await getDemoStatus(session.sessionId);
    setStatus(st);
  };

  return (
    <div className="border rounded p-4 space-y-2">
      <div className="font-medium">Demo Control</div>
      {!session ? (
        <button className="px-3 py-2 border rounded" onClick={begin} disabled={loading}>{loading ? 'Starting...' : 'Start Demo'}</button>
      ) : (
        <div className="space-y-2">
          <div className="text-sm">Session: {session.sessionId}</div>
          <div className="flex flex-wrap gap-2">
            <button className="px-3 py-1 border rounded" onClick={() => scenario('medical_temperature_alert')}>Medical Temp Alert</button>
            <button className="px-3 py-1 border rounded" onClick={() => scenario('agriculture_moisture_drop')}>Agri Moisture Drop</button>
            <button className="px-3 py-1 border rounded" onClick={() => scenario('infrastructure_vibration_spike')}>Infra Vibration Spike</button>
            <button className="px-3 py-1 border rounded" onClick={() => scenario('network_outage')}>Network Outage</button>
          </div>
          <pre className="text-xs whitespace-pre-wrap">{status ? JSON.stringify(status, null, 2) : 'No status yet'}</pre>
        </div>
      )}
    </div>
  );
};

export default DemoControlPanel;


