import type { ReactNode } from "react";

type LegalPageProps = {
  title: string;
  updated: string;
  children: ReactNode;
};

export default function LegalPage({
  title,
  updated,
  children,
}: LegalPageProps) {
  return (
    <div className="min-h-[calc(100vh-9rem)] bg-background text-body">
      <header className="bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 pt-5">
          <p className="mb-3 text-sm font-medium text-primary">
            Sidekick · Legal
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-headline sm:text-4xl">
            {title}
          </h1>
          
          <p className="mt-5 text-xs text-caption">Last updated: {updated}</p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
        <article className="mx-auto max-w-7xl space-y-8 rounded-md border border-border bg-surface p-5 sm:p-8">
          {children}
        </article>
      </main>
    </div>
  );
}
