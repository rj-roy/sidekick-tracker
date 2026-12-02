'use client';

import { useRouter } from 'next/navigation';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { settingsApi } from '@/lib/settings/settings.client';

export default function DangerZoneSection() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    const confirmed = window.confirm(
      'Delete your account and all tracking data? This cannot be undone.',
    );
    if (!confirmed) return;

    setBusy(true);
    setError('');

    try {
      await settingsApi.deleteAccount();
      router.replace('/');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete account.');
      setBusy(false);
    }
  };

  return (
    <section id="danger" className="scroll-mt-24 rounded-md border border-destructive bg-surface p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <h2 className="text-lg font-semibold text-destructive">Danger Zone</h2>
          </div>
          <p className="mt-3 text-sm text-caption">
            Permanently delete your account and all associated telemetry records, open timestamps,
            link click data, and contact logs. This irreversible operation cannot be rolled back.
          </p>
          {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
        </div>
        <button
          onClick={handleDelete}
          disabled={busy}
          className="flex shrink-0 items-center gap-2 rounded-md bg-destructive px-5 py-2.5 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive disabled:opacity-60"
        >
          <Trash2 className="h-4 w-4" />
          {busy ? 'Deleting...' : 'Delete Account'}
        </button>
      </div>
    </section>
  );
}
