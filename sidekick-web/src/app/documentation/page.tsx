 "use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Globe,
  Menu,
  X,
  MousePointerClick,
  Puzzle,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Image from "next/image";

const navigation = [
  { id: "overview", label: "Overview" },
  { id: "getting-started", label: "Getting started" },
  { id: "track-an-email", label: "Track an email" },
  { id: "understand-results", label: "Understand the results" },
  { id: "privacy", label: "Privacy & accuracy" },
  { id: "manage-data", label: "Manage your data" },
  { id: "troubleshooting", label: "Troubleshooting" },
];

export default function DocumentationPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [sidebarOpen]);

  return (
    <div className="min-h-[calc(100vh-9rem)] bg-background text-body">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-10">
        <button
          type="button"
          onClick={() => setSidebarOpen((open) => !open)}
          aria-expanded={sidebarOpen}
          aria-controls="documentation-navigation"
          className="flex w-full items-center gap-2 rounded-md border border-border bg-surface px-3 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted lg:hidden"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          Documentation menu
        </button>

        <button
          type="button"
          aria-label="Close documentation navigation"
          onClick={() => setSidebarOpen(false)}
          className={`fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden ${
            sidebarOpen
              ? "opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        />

        <aside
          id="documentation-navigation"
          className={`fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] transform overflow-y-auto border-r border-border bg-surface p-4 shadow-xl transition-transform duration-300 lg:sticky lg:top-24 lg:z-auto lg:h-fit lg:w-auto lg:max-w-none lg:self-start lg:translate-x-0 lg:overflow-visible lg:rounded-md lg:border lg:p-3 lg:shadow-none ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <p className="text-xs font-semibold uppercase tracking-wider text-caption">
              Navigate
            </p>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close documentation navigation"
              className="rounded-md p-1 text-caption transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <nav
            aria-label="Documentation navigation"
            className="rounded-md border border-border bg-surface p-3"
          >
            <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-caption">
              On this page
            </p>
            <ul className="space-y-1">
              {navigation.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setSidebarOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm text-caption transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <main className="min-w-0 space-y-10">
          <section id="overview" className="scroll-mt-24">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-primary">
                <Image
                            src="/favicon.ico"
                            alt="Sidekick"
                            width={32}
                            height={32}
                            className="h-8 w-8 rounded-md object-contain"
                          />
              </div>
              <h2 className="text-xl font-semibold text-headline">Overview</h2>
            </div>

            <div className="rounded-md border border-border bg-surface">
              <div className="grid gap-px overflow-hidden rounded-md bg-border sm:grid-cols-3">
                {[
                  {
                    icon: Puzzle,
                    title: "Chrome extension",
                    text: "Works directly inside Gmail compose.",
                    color: "text-secondary",
                  },
                  {
                    icon: UserRound,
                    title: "Google sign-in",
                    text: "Keeps tracking linked to your account.",
                    color: "text-primary",
                  },
                  {
                    icon: MousePointerClick,
                    title: "Open activity",
                    text: "Records opens and displays them in the dashboard.",
                    color: "text-tertiary",
                  },
                ].map(({ icon: Icon, title, text, color }) => (
                  <div key={title} className="bg-surface p-5">
                    <Icon className={`h-5 w-5 ${color}`} />
                    <h3 className="mt-3 text-sm font-semibold text-headline">
                      {title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-caption">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="getting-started" className="scroll-mt-24">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-secondary">
                <Globe className="h-4 w-4" />
              </div>
              <h2 className="text-xl font-semibold text-headline">
                Getting started
              </h2>
            </div>

            <div className="space-y-3">
              {[
                {
                  number: "1",
                  title: "Install the Sidekick extension",
                  text:
                    "Load the extension in Chrome, then pin it beside the address bar for quick access.",
                },
                {
                  number: "2",
                  title: "Open Gmail",
                  text:
                    "Start or open a compose window at mail.google.com. The extension can only track supported Gmail compose dialogs.",
                },
                {
                  number: "3",
                  title: "Sign in with Google",
                  text:
                    "Open the Sidekick popup and choose Sign in. Complete Google authentication in the opened tab.",
                },
              ].map((step) => (
                <div
                  key={step.number}
                  className="flex gap-4 rounded-md border border-border bg-surface p-4 sm:p-5"
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                    {step.number}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-headline">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-caption">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="track-an-email" className="scroll-mt-24">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-tertiary">
                <MousePointerClick className="h-4 w-4" />
              </div>
              <h2 className="text-xl font-semibold text-headline">
                Track an email
              </h2>
            </div>

            <div className="rounded-md border border-border bg-surface p-5 sm:p-6">
              <ol className="space-y-5">
                {[
                  "Compose an email and add at least one recipient.",
                  "Open the Sidekick popup and select Track email.",
                  "Keep tracking enabled while you review or edit the draft.",
                  "Send the email from Gmail using the Send button or Ctrl/Cmd + Enter.",
                  "Open the Dashboard or Emails page to see the new tracked item.",
                ].map((instruction, index) => (
                  <li key={instruction} className="flex gap-3 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="leading-6">
                      <span className="font-medium text-headline">
                        {index + 1}.
                      </span>{" "}
                      {instruction}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:brightness-95"
                >
                  Open dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/emails"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  View tracked emails
                </Link>
              </div>
            </div>
          </section>

          <section id="understand-results" className="scroll-mt-24">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-primary">
                <Search className="h-4 w-4" />
              </div>
              <h2 className="text-xl font-semibold text-headline">
                Understand the results
              </h2>
            </div>

            <div className="overflow-hidden rounded-md border border-border bg-surface">
              <div className="grid grid-cols-3 border-b border-border bg-muted/60 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-caption">
                <span>Status</span>
                <span>Meaning</span>
                <span>Where to check</span>
              </div>
              {[
                ["Draft", "Tracking has been created but the email is not sent.", "Extension popup"],
                ["Sent", "Gmail send was detected and reported.", "Emails page"],
                ["Opened", "The recipient loaded the tracking pixel.", "Dashboard"],
              ].map(([status, meaning, location]) => (
                <div
                  key={status}
                  className="grid grid-cols-3 gap-2 border-b border-border px-4 py-4 text-sm last:border-0"
                >
                  <span className="font-medium text-headline">{status}</span>
                  <span className="text-caption">{meaning}</span>
                  <span className="text-caption">{location}</span>
                </div>
              ))}
            </div>
          </section>

          <section id="privacy" className="scroll-mt-24">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-primary">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h2 className="text-xl font-semibold text-headline">
                Privacy & accuracy
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-border bg-surface p-5">
                <h3 className="text-sm font-semibold text-headline">
                  Recipient privacy
                </h3>
                <p className="mt-2 text-sm leading-6 text-caption">
                  Only use tracking when you have an appropriate relationship
                  with the recipient and follow applicable notification,
                  consent, and email laws.
                </p>
              </div>
              <div className="rounded-md border border-border bg-surface p-5">
                <h3 className="text-sm font-semibold text-headline">
                  Open indicators are not guarantees
                </h3>
                <p className="mt-2 text-sm leading-6 text-caption">
                  Image-blocking clients, privacy proxies, preview panes, and
                  link or text-based email modes can prevent or delay open
                  detection.
                </p>
              </div>
            </div>
          </section>

          <section id="manage-data" className="scroll-mt-24">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-destructive">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h2 className="text-xl font-semibold text-headline">
                Manage your data
              </h2>
            </div>
            <div className="rounded-md border border-border bg-surface p-5 sm:p-6">
              <ul className="space-y-4 text-sm leading-6 text-caption">
                <li>
                  <strong className="text-headline">Delete one tracked email:</strong>{" "}
                  on the Emails page, use the trash button for that row and
                  confirm. Sidekick removes the tracking record and its open
                  history. The original message in Gmail is not deleted.
                </li>
                <li>
                  <strong className="text-headline">Disconnect Google:</strong>{" "}
                  use Settings → Connected Accounts. You can also revoke access
                  from your Google Account.
                </li>
                <li>
                  <strong className="text-headline">Delete your account:</strong>{" "}
                  use Settings → Danger Zone to remove your Sidekick account
                  and associated tracking data.
                </li>
              </ul>
              <p className="mt-5 border-t border-border pt-4 text-sm leading-6 text-caption">
                Learn more in the{" "}
                <Link
                  href="/privacy-policy"
                  className="font-medium text-link hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </section>

          <section id="troubleshooting" className="scroll-mt-24">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-secondary">
                <Code2 className="h-4 w-4" />
              </div>
              <h2 className="text-xl font-semibold text-headline">
                Troubleshooting
              </h2>
            </div>

            <div className="divide-y divide-border rounded-md border border-border bg-surface">
              {[
                [
                  "The extension cannot find my compose window",
                  "Refresh Gmail and open one new compose dialog. Keep the Sidekick popup open and retry.",
                ],
                [
                  "I am not signed in",
                  "Choose Sign in in the popup and complete Google authentication. If sign-in does not finish, close the auth tab and retry.",
                ],
                [
                  "A sent email is missing",
                  "Confirm that you sent the email with Sidekick tracking enabled, then refresh the Emails page.",
                ],
                [
                  "The open count did not change",
                  "The recipient may block remote images or use a privacy proxy. Open tracking is an indicator, not a definitive read receipt.",
                ],
              ].map(([question, answer]) => (
                <details key={question} className="group px-5 py-4">
                  <summary className="cursor-pointer list-none text-sm font-medium text-headline marker:hidden">
                    <span className="flex items-center justify-between gap-4">
                      {question}
                      <span className="text-lg leading-none text-caption transition-transform group-open:rotate-45">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 pr-8 text-sm leading-6 text-caption">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
