'use client';

import AdminLayout from '@/components/AdminLayout';
import { WpVektorS } from '@/components/dss/CalcPages';

export default function Page() {
  return (
    <AdminLayout title="Vektor S (WP)" breadcrumbs={[{ label: 'Admin', href: '/dashboard-admin' }, { label: 'Hitung WP' }, { label: 'Vektor S' }]}>
      <WpVektorS />
    </AdminLayout>
  );
}
