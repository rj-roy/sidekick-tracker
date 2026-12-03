'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import SettingsSection from '../ui/SettingsSection';
import ToggleRow from '../ui/ToggleRow';
import { settingsApi } from '@/lib/settings/settings.client';
import type { NotificationPreferences } from '@/types/settingsTypes';

const ROWS = [
  { key: 'desktop', title: 'Desktop notifications', description: 'Get a native browser toast immediately when an email is opened' },
  { key: 'dailyDigest', title: 'Daily summary email', description: 'Receive a compiled daily report of aggregate opens, clicks, and outreach KPIs' },
  { key: 'weeklyReport', title: 'Weekly performance report', description: 'Receive an analytical digest every Monday morning at 08:00 AM' },
  { key: 'clickAlerts', title: 'Click alerts', description: 'Notify in real-time when high-priority proposal or pricing links are clicked' },
] as const;

type Key = (typeof ROWS)[number]['key'];

const DEFAULT_PREFERENCES: NotificationPreferences = {
  desktop: true,
  dailyDigest: false,
  weeklyReport: true,
  clickAlerts: true,
};

export default function NotificationsSection({
  initialPreferences,
}: {
  initialPreferences?: NotificationPreferences;
}) {
  const [prefs, setPrefs] = useState<NotificationPreferences>(initialPreferences ?? DEFAULT_PREFERENCES);
  const [error, setError] = useState('');

  const toggle = (key: Key) => async (value: boolean) => {
    const previous = prefs[key];
    setPrefs((current) => ({ ...current, [key]: value }));
    setError('');

    try {
      const updated = await settingsApi.updatePreferences({
        notificationPreferences: { [key]: value } as Partial<NotificationPreferences>,
      });
      setPrefs(updated.notificationPreferences);
    } catch (err) {
      setPrefs((current) => ({ ...current, [key]: previous }));
      setError(err instanceof Error ? err.message : 'Could not save notification preferences.');
    }
  };

  return (
    <SettingsSection
      id="notifications"
      title="Notifications"
      subtitle="Select how and when you want to receive tracking updates."
      action={<SlidersHorizontal className="h-5 w-5 text-caption" />}
    >
      {error && <p className="mb-4 text-xs text-destructive">{error}</p>}
      <div className="space-y-6">
        {ROWS.map((row) => (
          <ToggleRow
            key={row.key}
            title={row.title}
            description={row.description}
            enabled={prefs[row.key]}
            onChange={toggle(row.key)}
          />
        ))}
      </div>
    </SettingsSection>
  );
}
