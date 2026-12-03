import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/shared/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Use · Sidekick",
  description:
    "Read the terms for using Sidekick email tracking and its browser extension.",
};

const sectionClass = "space-y-3";
const headingClass = "text-lg font-semibold text-headline";
const paragraphClass = "text-sm leading-7 text-caption";
const listClass = "list-disc space-y-2 pl-5 text-sm leading-7 text-caption";

export default function TermsOfUsePage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="December 3, 2026"
    >
      <p className={paragraphClass}>
        By accessing or using Sidekick, you agree to these terms. If you do not
        agree, do not use the service. “Sidekick” means the Sidekick website,
        dashboard, and browser extension and their email-tracking features.
      </p>

      <section className={sectionClass} aria-labelledby="using-sidekick">
        <h2 id="using-sidekick" className={headingClass}>
          Using Sidekick
        </h2>
        <p className={paragraphClass}>
          Sidekick lets you enable an email tracking pixel for a Gmail draft
          and view requests for that pixel. You are responsible for your
          account, keeping your sign-in credentials secure, and activity
          performed through your account.
        </p>
        <p className={paragraphClass}>
          You must use Sidekick only as permitted by applicable law and the
          terms that apply to your Google account, Gmail, and browser. You must
          be authorized to use the account and email you choose to track.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="tracking-responsibility">
        <h2 id="tracking-responsibility" className={headingClass}>
          Your responsibility when tracking email
        </h2>
        <p className={paragraphClass}>
          You are responsible for deciding whether tracking is appropriate for
          each message and for providing any notice or obtaining any consent
          required by law or your agreements with recipients. Do not use
          Sidekick to harass, deceive, unlawfully monitor, or violate another
          person&apos;s rights or privacy.
        </p>
        <ul className={listClass}>
          <li>Do not use the service to send unlawful or abusive messages.</li>
          <li>
            Do not attempt to bypass access controls, interfere with the
            service, or access another user&apos;s account or data.
          </li>
          <li>
            Do not rely on an open event as proof that a person read or
            understood a message.
          </li>
        </ul>
      </section>

      <section className={sectionClass} aria-labelledby="tracking-limitations">
        <h2 id="tracking-limitations" className={headingClass}>
          Tracking limitations
        </h2>
        <p className={paragraphClass}>
          Open tracking depends on a recipient&apos;s mail client requesting
          remote images. Image blocking, privacy proxies, automated previews,
          forwarding, caching, and other mail-client behavior can prevent,
          delay, or cause a pixel request. Sidekick does not guarantee that an
          open will be detected or that a detected request represents a human
          reading the message.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="google-services">
        <h2 id="google-services" className={headingClass}>
          Google API access and use
        </h2>
        <p className={paragraphClass}>
          If you connect Gmail, you authorize Sidekick to use the Gmail API to
          access metadata only for messages you choose to track, for the
          purpose of associating sent messages with your Sidekick tracking
          records and displaying tracking status. Sidekick does not use this
          feature to read message bodies or attachments, or to send, modify,
          label, or delete messages in Gmail. You may disconnect Google or
          revoke access at any time.
        </p>
        <p className={paragraphClass}>
          Your use of Google services remains subject to Google&apos;s terms
          and policies. The use of information received from Google Workspace
          APIs will adhere to the{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-link hover:underline"
          >
            Google API Services User Data Policy
          </a>
          , and the{" "}
          <a
            href="https://developers.google.com/workspace/workspace-api-user-data-developer-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-link hover:underline"
          >
            Google Workspace User Data and Developer Policy
          </a>
          , including Limited Use requirements. Sidekick does not sell Google
          user data, use it for advertising, or use it to train generalized AI
          or machine-learning models. Sidekick is not operated by or endorsed
          by Google.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="account-termination">
        <h2 id="account-termination" className={headingClass}>
          Account access and termination
        </h2>
        <p className={paragraphClass}>
          You can stop using Sidekick at any time, disconnect Google, or delete
          your account through the available settings. Sidekick may restrict or
          suspend access when reasonably necessary to protect the service,
          users, or comply with law. Account deletion removes associated
          application records as described in the{" "}
          <Link
            href="/privacy-policy"
            className="font-medium text-link hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="availability">
        <h2 id="availability" className={headingClass}>
          Service changes and availability
        </h2>
        <p className={paragraphClass}>
          Sidekick may change, suspend, or discontinue features to maintain,
          improve, or protect the service. We do not promise uninterrupted or
          error-free operation, or that stored information will always be
          available.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="disclaimer">
        <h2 id="disclaimer" className={headingClass}>
          Disclaimers and liability
        </h2>
        <p className={paragraphClass}>
          To the extent allowed by applicable law, Sidekick is provided “as
          is” and “as available,” without warranties of any kind. To the
          extent allowed by law, Sidekick and its contributors are not liable
          for indirect, incidental, special, consequential, or punitive
          damages, or for loss of data, revenue, or profits arising from your
          use of the service. Nothing in these terms excludes liability that
          cannot legally be excluded.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="changes-contact">
        <h2 id="changes-contact" className={headingClass}>
          Changes and contact
        </h2>
        <p className={paragraphClass}>
          These terms may be updated as Sidekick changes. The current version
          and its updated date will be posted here. Continued use after an
          update means you accept the revised terms to the extent allowed by
          law. For questions, visit{" "}
          <Link
            href="/contact-us"
            className="font-medium text-link hover:underline"
          >
            Contact Us
          </Link>
          .
        </p>
      </section>
    </LegalPage>
  );
}
