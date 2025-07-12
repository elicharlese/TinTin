import { Metadata } from 'next';
import AutomationSettings from '@/components/integrations/automation-settings';

export const metadata: Metadata = {
  title: 'Automation Settings - TinTin',
  description: 'Configure automated budgeting, portfolio management, and investments',
};

export default function AutomationPage() {
  return <AutomationSettings />;
}
