import React, { useEffect, useState } from 'react';
import axios from 'axios';

export const CostDashboard: React.FC<{ tenantId: string }> = ({ tenantId }) => {
  const [usage, setUsage] = useState<any>(null);
  const [report, setReport] = useState<any>(null);
  const [recs, setRecs] = useState<any>(null);

  useEffect(() => {
    const fetchAll = async () => {
      const base = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3001/api/v1';
      const [u, r, o] = await Promise.all([
        axios.get(`${base}/billing/usage/${tenantId}`),
        axios.get(`${base}/billing/reports/${tenantId}`),
        axios.get(`${base}/billing/optimize/${tenantId}`),
      ]);
      setUsage(u.data.data);
      setReport(r.data.data);
      setRecs(o.data.data);
    };
    fetchAll().catch(() => undefined);
  }, [tenantId]);

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-semibold text-indigo-600">Cost Monitoring</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded p-4">Current Usage: <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(usage, null, 2)}</pre></div>
        <div className="border rounded p-4">Monthly Report: <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(report, null, 2)}</pre></div>
        <div className="border rounded p-4">Recommendations: <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(recs, null, 2)}</pre></div>
      </div>
    </div>
  );
};

export default CostDashboard;


