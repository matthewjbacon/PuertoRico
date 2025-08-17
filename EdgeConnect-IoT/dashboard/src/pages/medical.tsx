import React from 'react';
import dynamic from 'next/dynamic';
const MedicalLogisticsDashboard = dynamic(() => import('@/components/dashboards/MedicalLogisticsDashboard'), { ssr: false });

export default function Page() {
  return <MedicalLogisticsDashboard />;
}


