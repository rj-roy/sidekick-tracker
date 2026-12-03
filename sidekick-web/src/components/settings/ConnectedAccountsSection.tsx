'use client';

import { Inbox, Link2, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Badge from '../ui/Badge';
import SettingsSection from '../ui/SettingsSection';
import { settingsApi } from '@/lib/settings/settings.client';
import type { ConnectedAccount } from '@/types/settingsTypes';

const PROVIDERS = [
  {
    id: 'google',
    name: 'Google Workspace / Gmail',
    icon: Mail,
    iconClass: 'bg-muted text-primary',
    idleMeta: 'Connect your Gmail workspace to track outgoing mail',
  },
  {
    id: 'outlook',
    name: 'Microsoft Outlook 365',
    icon: Inbox,
    iconClass: 'bg-muted text-secondary',
    idleMeta: 'Connect Outlook or Exchange mailbox to track outgoing mail',
  },
] as const;

const byProvider = (accounts: ConnectedAccount[], provider: string) =>
  accounts.find((account) => account.provider === provider);

const syncedMeta = (account?: ConnectedAccount) => {
  if (!account?.connected) return undefined;
  const synced = account.updatedAt
    ? new Date(account.updatedAt).toLocaleString()
    : 'Synced recently';
  return account.email ? `${account.email} • ${synced}` : synced;
};

export default function ConnectedAccountsSection({
  initialAccounts,
}: {
  initialAccounts?: ConnectedAccount[];
}) {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>(
    initialAccounts ?? [
      { provider: 'google', connected: false },
      { provider: 'outlook', connected: false },
    ],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const connect = () => router.push('/auth/google/login');

  const disconnect = async (provider: string) => {
    setBusy(true);
    setError('');

    try {
      await settingsApi.disconnectAccount(provider);
      setAccounts((current) =>
        current.map((account) =>
          account.provider === provider
            ? { provider: account.provider, connected: false }
            : account,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not disconnect account.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SettingsSection
      id="integrations"
      title="Connected Accounts"
      subtitle="Manage third-party email providers connected to TrackMail."
    >
      {error && <p className="mb-4 text-xs text-destructive">{error}</p>}
      <div className="space-y-4">
        {PROVIDERS.map((provider) => {
          const Icon = provider.icon;
          const account = byProvider(accounts, provider.id);
          const connected = Boolean(account?.connected);
          const supported = provider.id === 'google';

          return (
            <div
              key={provider.id}
              className="flex flex-col gap-4 rounded-md border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${provider.iconClass}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-headline">{provider.name}</p>
                    {connected ? (
                      <Badge variant="teal" dot>Connected</Badge>
                    ) : (
                      <Badge variant="gray">Inactive</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-caption">
                    {syncedMeta(account) ?? provider.idleMeta}
                  </p>
                </div>
              </div>

              {connected ? (
                <button
                  disabled={!supported || busy}
                  onClick={() => disconnect(provider.id)}
                  className="self-start text-sm font-medium text-caption transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  disabled={!supported}
                  onClick={connect}
                  className="flex items-center gap-2 self-start rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
                >
                  <Link2 className="h-4 w-4" />
                  Connect
                </button>
              )}
            </div>
          );
        })}
      </div>
    </SettingsSection>
  );
}
