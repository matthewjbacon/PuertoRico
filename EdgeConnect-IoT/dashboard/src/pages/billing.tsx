import React from 'react';
import dynamic from 'next/dynamic';
const CostDashboard = dynamic(() => import('@/components/billing/CostDashboard'), { ssr: false });

export default function Page() {
  return <CostDashboard tenantId={process.env.NEXT_PUBLIC_TENANT_ID || 'default-tenant'} />;
}


