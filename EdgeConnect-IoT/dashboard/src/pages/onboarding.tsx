import React from 'react';
import dynamic from 'next/dynamic';
const DeviceOnboardingWizard = dynamic(() => import('@/components/onboarding/DeviceOnboardingWizard'), { ssr: false });

export default function Page() {
  return <DeviceOnboardingWizard />;
}


