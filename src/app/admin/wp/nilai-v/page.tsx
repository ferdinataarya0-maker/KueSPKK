'use client';

import AdminLayout from '@/components/AdminLayout';
import { WpNilaiV } from '@/components/dss/CalcPages';

export default function Page() {
  return (
    <AdminLayout title="Nilai V & Ranking WP" breadcrumbs={[{ label: 'Admin', href: '/dashboard-admin' }, { label: 'Hitung WP' }, { label: 'Nilai V & Ranking WP' }]}>
      <WpNilaiV />
    </AdminLayout>
  );
}
