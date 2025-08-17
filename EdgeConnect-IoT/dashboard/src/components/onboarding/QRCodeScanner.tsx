import React from 'react';

export const QRCodeScanner: React.FC<{ onScan: (payload: string) => void }> = ({ onScan }) => {
  return (
    <div className="p-4 border rounded">
      <div className="mb-2">QR Code Scanner (placeholder)</div>
      <button className="px-3 py-2 border rounded" onClick={() => onScan('SN123456789|EC-1000|temperature_monitoring')}>Simulate Scan</button>
    </div>
  );
};

export default QRCodeScanner;


