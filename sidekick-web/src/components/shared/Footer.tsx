import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface px-4 py-5 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <p className="text-xs text-caption">
          © 2024 Sidekick Inc. All rights reserved. High-precision email
          analytics.
        </p>
        <div className="flex items-center gap-6">
          <a
            href="#"
            className="text-xs text-caption hover:text-foreground transition-colors"
          >
            System Status
          </a>
          <Link
            href="/privacy-policy"
            className="text-xs text-caption hover:text-foreground transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms-of-use"
            className="text-xs text-caption hover:text-foreground transition-colors"
          >
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}