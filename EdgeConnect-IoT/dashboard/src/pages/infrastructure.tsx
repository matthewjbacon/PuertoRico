import React from 'react';
import dynamic from 'next/dynamic';
const InfrastructureDashboard = dynamic(() => import('@/components/dashboards/InfrastructureDashboard'), { ssr: false });

export default function Page() {
  return <InfrastructureDashboard />;
}


