import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3001/api/v1';

export const api = axios.create({ baseURL: API_BASE });

// Onboarding
export async function parseQR(qr: string) {
  const res = await api.post('/onboarding/parse-qr', { qr });
  return res.data.data;
}

export async function createDevice(payload: any) {
  const res = await api.post('/devices', payload);
  return res.data.data;
}

// Demo
export async function startDemo(config?: any, devicesPerVertical?: number) {
  const res = await api.post('/demo/start', { config, devicesPerVertical });
  return res.data.data as { sessionId: string; devices: string[] };
}

export async function triggerScenario(sessionId: string, scenario: string) {
  const res = await api.post(`/demo/${sessionId}/scenario`, { scenario });
  return res.data;
}

export async function getDemoStatus(sessionId: string) {
  const res = await api.get(`/demo/${sessionId}/status`);
  return res.data.data;
}


