'use client';

import { AlertTriangle, Bell, CreditCard, Menu, Plug, Shield, Target, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const MENU = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'tracking', label: 'Tracking Preferences', icon: Target },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'billing', label: 'Billing & Plan', icon: CreditCard },
  { id: 'security', label: 'Security', icon: Shield },
];

export default function SettingsSidebar() {
  const [activeId, setActiveId] = useState('profile');
  const [open, setOpen] = useState(false);

  const select = (id: string) => {
    setActiveId(id);
    setOpen(false);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <div>
      <div className="sticky top-4 z-30 mb-4 lg:static lg:z-auto lg:mb-0">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls="settings-sidebar"
          className="flex w-full items-center justify-between rounded-md border border-border bg-surface px-3 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted lg:hidden"
        >
          <span className="flex items-center gap-2">
            <Menu className="h-4 w-4" />
            Settings menu
          </span>
          <span className="text-xs text-caption">{activeId}</span>
        </button>
      </div>

      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <nav
        id="settings-sidebar"
        className={`fixed inset-y-0 left-0 z-50 block w-[280px] max-w-[85vw] transform overflow-y-auto border-r border-border bg-surface p-4 shadow-xl transition-transform duration-300 ease-out lg:static lg:inset-auto lg:z-auto lg:h-auto lg:w-auto lg:max-w-none lg:translate-x-0 lg:overflow-visible lg:rounded-md lg:border lg:border-border lg:p-3 lg:shadow-none ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-caption">Navigate</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close settings menu"
            className="rounded-md p-1 text-caption transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="space-y-1">
          {MENU.map(({ id, label, icon: Icon }) => {
            const active = activeId === id;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={() => select(id)}
                  className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    active ? 'bg-muted text-foreground' : 'text-caption hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-foreground' : 'text-caption'}`} />
                  {label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="my-3 border-t border-border" />

        <a
          href="#danger"
          onClick={() => select('danger')}
          className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-muted"
        >
          <AlertTriangle className="h-4 w-4" />
          Danger Zone
        </a>
      </nav>
    </div>
  );
}
