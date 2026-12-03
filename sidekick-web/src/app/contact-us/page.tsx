import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  LifeBuoy,
  MessageCircle,
  ShieldQuestion,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us · Sidekick",
  description: "Get help with Sidekick email tracking and share project feedback.",
};

const supportOptions = [
  {
    icon: BookOpen,
    title: "Setup and how-to help",
    description:
      "Find steps for installing Sidekick, tracking a Gmail draft, and reading open activity.",
    link: "/documentation",
    linkText: "Browse the documentation",
    color: "text-secondary",
  },
  {
    icon: MessageCircle,
    title: "Bug reports and feedback",
    description:
      "Share a reproducible issue or suggest an improvement in the project issue tracker.",
    link: "https://github.com/rj-roy/sidekick-tracker/issues",
    linkText: "Open GitHub issues",
    color: "text-primary",
    external: true,
  },
  {
    icon: ShieldQuestion,
    title: "Privacy and tracking questions",
    description:
      "Learn what open tracking can and cannot tell you, and review the privacy guidance.",
    link: "/documentation#privacy",
    linkText: "Read privacy guidance",
    color: "text-tertiary",
  },
];

const commonQuestions = [
  {
    question: "Why is an email missing from my tracked list?",
    answer:
      "Make sure tracking was enabled in the Sidekick popup before sending. Then refresh the Emails page. The documentation has more troubleshooting steps.",
  },
  {
    question: "Why does an email show no opens?",
    answer:
      "Open tracking depends on the recipient's mail client loading images. Image blocking and privacy features can prevent or delay an open from being recorded.",
  },
  {
    question: "Where can I get installation help?",
    answer:
      "Visit the documentation for the setup steps and guidance on using the extension with Gmail.",
  },
];

export default function ContactUsPage() {
  return (
    <div className="min-h-[calc(100vh-9rem)] bg-background text-body">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
          <div className="mb-4 inline-flex items-center gap-2 rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-caption">
            <LifeBuoy className="h-3.5 w-3.5 text-primary" />
            Sidekick support
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-headline sm:text-4xl">
            How can we help?
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-caption">
            Find answers about setting up Sidekick, tracking Gmail emails, or
            reporting a problem.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
        <section aria-labelledby="contact-options-heading">
          <div className="mb-5">
            <h2
              id="contact-options-heading"
              className="text-xl font-semibold text-headline"
            >
              Choose a support option
            </h2>
            <p className="mt-1 text-sm text-caption">
              Start with the option that best matches what you need.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {supportOptions.map(
              ({
                icon: Icon,
                title,
                description,
                link,
                linkText,
                color,
                external,
              }) => (
                <article
                  key={title}
                  className="flex flex-col rounded-md border border-border bg-surface p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted">
                    <Icon className={`h-4 w-4 ${color}`} />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-headline">
                    {title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-caption">
                    {description}
                  </p>
                  {external ? (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-link hover:underline"
                    >
                      {linkText}
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link
                      href={link}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-link hover:underline"
                    >
                      {linkText}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </article>
              ),
            )}
          </div>
        </section>

        <section
          aria-labelledby="common-questions-heading"
          className="mt-10 rounded-md border border-border bg-surface"
        >
          <div className="border-b border-border px-5 py-4 sm:px-6">
            <h2
              id="common-questions-heading"
              className="text-lg font-semibold text-headline"
            >
              Common questions
            </h2>
            <p className="mt-1 text-sm text-caption">
              Quick answers to common tracking questions.
            </p>
          </div>
          <div className="divide-y divide-border">
            {commonQuestions.map(({ question, answer }) => (
              <details key={question} className="group px-5 py-4 sm:px-6">
                <summary className="cursor-pointer list-none text-sm font-medium text-headline">
                  <span className="flex items-center justify-between gap-4">
                    {question}
                    <span className="text-lg leading-none text-caption transition-transform group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-caption">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-8 flex flex-col gap-4 rounded-md border border-border bg-muted/50 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-headline">
              Need help using Sidekick?
            </h2>
            <p className="mt-1 text-sm text-caption">
              The documentation walks through setup and troubleshooting.
            </p>
          </div>
          <Link
            href="/documentation"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:brightness-95"
          >
            Visit documentation
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}
