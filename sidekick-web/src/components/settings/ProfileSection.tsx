'use client';

import { Check, ChevronDown, Upload } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import Badge from '../ui/Badge';
import SettingsSection from '../ui/SettingsSection';
import { settingsApi } from '@/lib/settings/settings.client';
import type { UserProfile } from '@/types/settingsTypes';

const LABEL = 'mb-1 block text-[11px] font-semibold uppercase tracking-wider text-caption';
const INPUT =
  'w-full border-b border-border bg-transparent pb-2 pt-1 text-sm text-foreground outline-none transition-colors focus:border-ring';

const TIMEZONES = ['Asia/Dhaka (GMT+6)', 'UTC (GMT+0)', 'America/New_York (GMT-5)', 'Europe/London (GMT+1)', 'Asia/Tokyo (GMT+9)'];
const LANGUAGES = ['English (US)', 'English (UK)', 'Deutsch', 'Français', '日本語'];

type FormState = {
  fullName: string;
  email: string;
  company: string;
  jobTitle: string;
  timezone: string;
  language: string;
  picture?: string | null;
};

const formFromProfile = (profile?: UserProfile): FormState => ({
  fullName: profile?.name ?? '',
  email: profile?.email ?? '',
  company: profile?.company ?? '',
  jobTitle: profile?.jobTitle ?? '',
  timezone: profile?.timezone ?? TIMEZONES[0],
  language: profile?.language ?? LANGUAGES[0],
  picture: profile?.picture,
});

export default function ProfileSection({ initialProfile }: { initialProfile?: UserProfile }) {
  const [savedProfile, setSavedProfile] = useState<UserProfile | undefined>(initialProfile);
  const [form, setForm] = useState<FormState>(() => formFromProfile(initialProfile));
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const update =
    (key: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type)) {
      setStatus('error');
      setMessage('Use a JPG, GIF, PNG, or WebP image.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setStatus('error');
      setMessage('Image must be 2MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, picture: String(reader.result) }));
      setStatus('idle');
      setMessage('');
    };
    reader.onerror = () => {
      setStatus('error');
      setMessage('Could not read that image.');
    };
    reader.readAsDataURL(file);
  };

  const handleCancel = () => {
    setForm(formFromProfile(savedProfile));
    setStatus('idle');
    setMessage('');
  };

  const handleSave = async () => {
    setStatus('saving');
    setMessage('');

    try {
      const updated = await settingsApi.updateProfile({
        name: form.fullName,
        email: form.email,
        company: form.company,
        jobTitle: form.jobTitle,
        timezone: form.timezone,
        language: form.language,
        picture: form.picture ?? null,
      });

      setSavedProfile(updated);
      setForm(formFromProfile(updated));
      setStatus('saved');
      setMessage('Profile saved.');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Could not save profile.');
    }
  };

  const avatar = typeof form.picture === 'string' ? form.picture : undefined;
  const initial = (form.fullName || form.email || 'U').trim().charAt(0).toUpperCase();

  return (
    <SettingsSection
      id="profile"
      title="Profile"
      subtitle="Update your photo and personal details."
      action={<Badge variant="indigo">ID: {savedProfile?.id ?? 'TM-88491'}</Badge>}
    >
      <div className="flex flex-wrap items-center gap-5">
        <div className="relative">
          {avatar ? (
            <Image src={avatar} alt="Profile" width={56} height={56} unoptimized className="h-14 w-14 rounded-full object-cover ring-4 ring-muted" />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground ring-4 ring-muted">
              {initial}
            </span>
          )}
          <span className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-secondary" />
        </div>
        <div>
          <div className="flex items-center gap-4">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="hidden" onChange={handleFile} />
            <button onClick={() => fileRef.current?.click()} className="flex items-center gap-2 rounded-md bg-muted px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted">
              <Upload className="h-4 w-4" />
              Upload new
            </button>
            <button onClick={() => setForm((prev) => ({ ...prev, picture: null }))} className="text-sm font-medium text-caption transition-colors hover:text-foreground">
              Remove
            </button>
          </div>
          <p className="mt-2 text-xs text-caption">
            JPG, GIF or PNG. Max size 2MB. Recommended dimensions 256×256px.
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-2">
        <div>
          <label htmlFor="fullName" className={LABEL}>Full Name</label>
          <input id="fullName" className={INPUT} value={form.fullName} onChange={update('fullName')} />
        </div>
        <div>
          <label htmlFor="email" className={LABEL}>Email Address</label>
          <input id="email" type="email" className={INPUT} value={form.email} onChange={update('email')} />
        </div>
        <div>
          <label htmlFor="company" className={LABEL}>Company (Optional)</label>
          <input id="company" className={INPUT} value={form.company} onChange={update('company')} />
        </div>
        <div>
          <label htmlFor="jobTitle" className={LABEL}>Job Title (Optional)</label>
          <input id="jobTitle" className={INPUT} value={form.jobTitle} onChange={update('jobTitle')} />
        </div>
        <div>
          <label htmlFor="timezone" className={LABEL}>Timezone</label>
          <div className="relative">
            <select id="timezone" className={`${INPUT} appearance-none pr-8`} value={form.timezone} onChange={update('timezone')}>
              {TIMEZONES.map((tz) => <option key={tz}>{tz}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-1 top-1.5 h-4 w-4 text-caption" />
          </div>
        </div>
        <div>
          <label htmlFor="language" className={LABEL}>Language</label>
          <div className="relative">
            <select id="language" className={`${INPUT} appearance-none pr-8`} value={form.language} onChange={update('language')}>
              {LANGUAGES.map((lang) => <option key={lang}>{lang}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-1 top-1.5 h-4 w-4 text-caption" />
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-end gap-4">
        {message && (
          <p className={`mr-auto text-xs ${status === 'error' ? 'text-destructive' : 'text-caption'}`}>
            {message}
          </p>
        )}
        <button onClick={handleCancel} className="text-sm font-medium text-caption transition-colors hover:text-foreground">
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={status === 'saving'}
          className="flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary disabled:opacity-60"
        >
          <Check className="h-4 w-4" />
          {status === 'saving' ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </SettingsSection>
  );
}
