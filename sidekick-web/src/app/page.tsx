import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Mail,
  Puzzle,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

const FEATURES = [
  {
    title: "Track right from Gmail",
    description:
      "Pop open the extension, track your draft, and send like you normally would.",
    icon: Puzzle,
  },
  {
    title: "See opens, minus the guesswork",
    description:
      "Get a clear signal when someone opens your email, without digging through noise.",
    icon: Mail,
  },
  {
    title: "A dashboard that stays chill",
    description:
      "Your tracked emails, open status, and recent activity in one easy place.",
    icon: BarChart3,
  },
  {
    title: "Fast setup",
    description:
      "Sign in, install the flow into your routine, and you’re tracking in minutes.",
    icon: Zap,
  },
  {
    title: "Private and secure",
    description:
      "Signed requests, encrypted tokens, and session-based access keep things locked down.",
    icon: ShieldCheck,
  },
];

const STEPS = [
  {
    title: "Sign in with Google",
    description: "Connect your account so Sidekick knows where to send tracking data.",
  },
  {
    title: "Track before you send",
    description: "Drop a tracking pixel into your Gmail draft with one click.",
  },
  {
    title: "Get the “yep, they saw it” moment",
    description: "Check your dashboard when opens roll in. No refreshing your inbox.",
  },
];

const VIBES = [
  "No awkward follow-ups",
  "Made for Gmail",
  "Simple, not noisy",
];

export default function Home() {
  return (
    <div className="bg-background text-body">
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(31,136,61,0.12),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(9,105,218,0.10),transparent_30%)]" />
        <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center px-4 py-12 sm:px-8 sm:py-16">
          <div className="grid w-full items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-md border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-caption backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Email tracking, but make it friendly
              </span>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-headline sm:text-5xl lg:text-6xl">
                Send it. <span className="text-primary">Know</span> when they open it.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-body sm:text-lg">
                Sidekick Tracker gives you a simple heads-up when your Gmail emails get opened.
                No clutter, no creepy vibes — just the signal you actually care about.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="/auth/google/login"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Start tracking for free
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-md border border-border bg-background/80 px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Take a peek at the dashboard
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                {VIBES.map((vibe) => (
                  <div
                    key={vibe}
                    className="inline-flex items-center gap-2 rounded-md border border-border bg-background/70 px-3 py-2 text-xs text-caption"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                    {vibe}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-border bg-background/80 p-4 shadow-sm backdrop-blur sm:p-6">
              <div className="rounded-md border border-border bg-surface p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-caption">
                      Live activity
                    </p>
                    <p className="mt-1 text-lg font-semibold text-headline">
                      Your emails, doing their thing
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-primary">
                    <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                    Live
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {[
                    {
                      subject: "Proposal for redesign",
                      meta: "Opened 2m ago",
                      status: "Opened",
                    },
                    {
                      subject: "Quick follow-up",
                      meta: "Sent 18m ago",
                      status: "Sent",
                    },
                    {
                      subject: "Intro: Sidekick Tracker",
                      meta: "Opened 1h ago",
                      status: "Opened",
                    },
                  ].map((item) => (
                    <div
                      key={item.subject}
                      className="flex items-center justify-between gap-4 rounded-md border border-border bg-background px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-headline">
                          {item.subject}
                        </p>
                        <p className="mt-0.5 text-xs text-caption">{item.meta}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium ${
                          item.status === "Opened"
                            ? "bg-muted text-primary"
                            : "bg-muted text-secondary"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[
                    { label: "Tracked", value: "24" },
                    { label: "Opened", value: "16" },
                    { label: "Open rate", value: "67%" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-md border border-border bg-background p-3"
                    >
                      <p className="text-xs text-caption">{stat.label}</p>
                      <p className="mt-1 text-lg font-semibold text-headline">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-primary">Why people like it</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-headline sm:text-4xl">
            Less “did they see it?” energy.
          </h2>
          <p className="mt-3 text-base leading-7 text-caption">
            Sidekick keeps email tracking simple, useful, and out of your way.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-md border border-border bg-surface p-5 transition-colors hover:bg-muted/30"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted text-primary transition-transform group-hover:-translate-y-0.5">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-headline">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-caption">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-primary">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-headline sm:text-4xl">
              Three steps. That’s it.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className="rounded-md border border-border bg-background p-6"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                  {index + 1}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-headline">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-caption">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
        <div className="rounded-md border border-border bg-surface p-6 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-primary">Ready when you are</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-headline">
                Give your next email a little Sidekick.
              </h2>
              <p className="mt-3 text-base leading-7 text-caption">
                Sign in, track a draft, and get a friendly nudge when it gets opened.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href="/auth/google/login"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Get started
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-md border border-border bg-background px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                View dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}