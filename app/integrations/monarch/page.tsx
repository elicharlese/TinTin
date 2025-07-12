import { Metadata } from 'next';
import MonarchDashboard from '@/components/integrations/monarch-dashboard';

export const metadata: Metadata = {
  title: 'Monarch Integration - TinTin',
  description: 'Manage your multi-broker portfolio with Monarch integration',
};

export default function MonarchPage() {
  return <MonarchDashboard />;
}
