import React, { useState } from 'react';
import { parseQR, createDevice } from '@/services/api';
import QRCodeScanner from '@/components/onboarding/QRCodeScanner';

type Step = 0|1|2|3|4|5|6;

const steps = ['Device Info','Vertical Config','Location','Capabilities','Security','Testing','Deployment'];

export const DeviceOnboardingWizard: React.FC = () => {
  const [step, setStep] = useState<Step>(0);
  const next = () => setStep((s) => (s < 6 ? ((s+1) as Step) : s));
  const prev = () => setStep((s) => (s > 0 ? ((s-1) as Step) : s));

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-semibold">Device Onboarding</h2>
      <div className="flex items-center gap-2">
        {steps.map((label, i) => (
          <div key={label} className={`px-3 py-1 rounded ${i===step? 'bg-primary-500 text-white':'bg-gray-100'}`}>{i+1}. {label}</div>
        ))}
      </div>
      <div className="border rounded p-4 min-h-[200px] space-y-3">
        <div>Step {step+1}: {steps[step]}</div>
        {step === 0 && (
          <div className="space-y-2">
            <QRCodeScanner onScan={async (payload) => {
              const parsed = await parseQR(payload);
              console.log('Parsed QR', parsed);
            }} />
          </div>
        )}
        {step === 6 && (
          <div className="space-y-2">
            <button
              className="px-3 py-2 border rounded"
              onClick={async () => {
                const sample = {
                  name: 'Onboarded Device',
                  type: 'medical_sensor',
                  vertical: 'medical_logistics',
                  location: { latitude: 40.7128, longitude: -74.0060 },
                  metadata: {
                    manufacturer: 'EdgeConnect',
                    model: 'EC-1000',
                    serialNumber: 'SN-' + Date.now(),
                    installationDate: new Date().toISOString(),
                    maintenanceSchedule: { maintenanceInterval: 86400, maintenanceType: 'preventive' },
                  },
                  capabilities: [ { name: 'temperature_monitoring', version: '1.0', parameters: { unit: 'celsius' }, isEnabled: true }],
                  firmwareVersion: '1.0.0',
                  hardwareVersion: '1.0.0',
                  tenantId: '00000000-0000-0000-0000-000000000001'
                };
                const res = await createDevice(sample);
                alert('Device onboarded: ' + res?.id);
              }}
            >Create Device</button>
          </div>
        )}
      </div>
      <div className="flex justify-between">
        <button onClick={prev} className="px-3 py-2 border rounded" disabled={step===0}>Back</button>
        <button onClick={next} className="px-3 py-2 border rounded" disabled={step===6}>Next</button>
      </div>
    </div>
  );
};

export default DeviceOnboardingWizard;


