import React from 'react';
import Link from 'next/link';

type Role = 'viewer' | 'operator' | 'tenant_admin' | 'super_admin';

export const AppShell: React.FC<{ children: React.ReactNode; role?: Role }> = ({ children, role = 'operator' }) => {
  const nav = [
    { href: '/medical', label: 'Medical', roles: ['viewer','operator','tenant_admin','super_admin'] },
    { href: '/agriculture', label: 'Agriculture', roles: ['viewer','operator','tenant_admin','super_admin'] },
    { href: '/infrastructure', label: 'Infrastructure', roles: ['viewer','operator','tenant_admin','super_admin'] },
    { href: '/onboarding', label: 'Onboarding', roles: ['operator','tenant_admin','super_admin'] },
    { href: '/billing', label: 'Billing', roles: ['tenant_admin','super_admin'] },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="text-lg font-semibold">EdgeConnect IoT</div>
          <nav className="flex items-center gap-4">
            {nav.filter(n => (n.roles as Role[]).includes(role)).map(n => (
              <Link key={n.href} href={n.href} className="text-sm hover:text-primary-600">{n.label}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">{children}</main>
    </div>
  );
};

export default AppShell;


