import React from 'react';
import dynamic from 'next/dynamic';
const AgricultureDashboard = dynamic(() => import('@/components/dashboards/AgricultureDashboard'), { ssr: false });

export default function Page() {
  return <AgricultureDashboard />;
}


