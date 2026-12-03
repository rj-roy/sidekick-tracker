import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/shared/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy · Sidekick",
  description:
    "Learn what information Sidekick processes when you use its Gmail email tracking features.",
};

const sectionClass = "space-y-3";
const headingClass = "text-lg font-semibold text-headline";
const paragraphClass = "text-sm leading-7 text-caption";
const listClass = "list-disc space-y-2 pl-5 text-sm leading-7 text-caption";

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 3, 2026"
    >
      <p className={paragraphClass}>
        This page describes Sidekick&apos;s web app, browser extension, and
        planned Gmail API integration. Sidekick adds a tracking pixel to an
        email draft when you choose to track it, then records requests for that
        pixel. Email tracking is not a guaranteed read receipt;
        recipients&apos; mail services and privacy settings affect what can be
        detected.
      </p>

      <section className={sectionClass} aria-labelledby="info-we-process">
        <h2 id="info-we-process" className={headingClass}>
          Information we process
        </h2>
        <ul className={listClass}>
          <li>
            <strong className="text-headline">Account information:</strong>{" "}
            Google account identifiers and profile information such as your
            name, email address, and profile image, used for sign-in and your
            account.
          </li>
          <li>
            <strong className="text-headline">Google authorization data:</strong>{" "}
            OAuth tokens and granted scope information used to maintain your
            connected Google account. Stored tokens are encrypted by the
            backend.
          </li>
          <li>
            <strong className="text-headline">Email tracking details:</strong>{" "}
            for an email you choose to track, the extension can read the
            compose subject and recipient addresses. When the email is reported
            as sent, Sidekick stores the subject, recipients, send time, and
            message identifier when provided. The email body is not sent to
            Sidekick by this tracking workflow.
          </li>
          <li>
            <strong className="text-headline">Gmail API metadata:</strong>{" "}
            after you connect Google and authorize the Gmail feature, Sidekick
            will access metadata only for messages you choose to track:
            Gmail&apos;s message and thread identifiers, sender, recipients,
            subject, and sent date. This is used to associate the sent message
            with its Sidekick tracking record and show its status. Sidekick
            does not use this feature to read message bodies or attachments, or
            to send, modify, label, or delete Gmail messages.
          </li>
          <li>
            <strong className="text-headline">Pixel open events:</strong>{" "}
            timestamp, IP address, user-agent string, and derived browser,
            operating-system, and mobile indicators when a tracking pixel is
            requested. The pixel token is stored as a hash with tracking
            records.
          </li>
          <li>
            <strong className="text-headline">Session and security data:</strong>{" "}
            session identifiers (stored as hashes), session timestamps, IP
            address, user-agent information, and security events used to
            authenticate accounts, protect sessions, and limit abuse.
          </li>
        </ul>
      </section>

      <section className={sectionClass} aria-labelledby="how-we-use">
        <h2 id="how-we-use" className={headingClass}>
          How information is used
        </h2>
        <p className={paragraphClass}>
          Sidekick processes this information to sign you in, maintain your
          session, create and associate tracking pixels with your account,
          record pixel requests, display tracking activity, provide account
          settings, and protect the service from misuse. The current app does
          not use tracking information to serve advertising.
        </p>
        <p className={paragraphClass}>
          The browser extension interacts with the Gmail compose interface to
          insert a tracking pixel and detect when a tracked draft is sent. When
          the Gmail API integration is enabled, Gmail metadata will be used
          only to associate messages you chose to track with those tracking
          records and display the corresponding information in Sidekick.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="google-limited-use">
        <h2 id="google-limited-use" className={headingClass}>
          Google API data and Limited Use
        </h2>
        <p className={paragraphClass}>
          The use of information received from Google Workspace APIs will
          adhere to the{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-link hover:underline"
          >
            Google API Services User Data Policy
          </a>
          , including its{" "}
          <a
            href="https://developers.google.com/workspace/workspace-api-user-data-developer-policy#limited_use_of_user_data"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-link hover:underline"
          >
            Limited Use requirements
          </a>
          .
        </p>
        <p className={paragraphClass}>
          Google user data is used only to provide or improve Sidekick
          features that are visible in the product and that you authorize.
          Sidekick does not sell Google user data, use it for advertising, or
          use it to create or train generalized AI or machine-learning models.
          People do not read Google user data unless you explicitly ask us to
          review specific data for support, it is necessary to address a
          security issue or abuse, or it is required by law. Service providers
          may process data only as needed to provide the authorized feature or
          for security and legal purposes.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="cookies">
        <h2 id="cookies" className={headingClass}>
          Cookies and local storage
        </h2>
        <p className={paragraphClass}>
          The web app uses essential cookies for sign-in, session continuity,
          CSRF protection, and the Google sign-in flow. The extension also
          stores draft tracking state in browser storage so it can associate a
          tracked draft with a later send event. These features are required
          for the service to work.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="sharing">
        <h2 id="sharing" className={headingClass}>
          When information is shared
        </h2>
        <p className={paragraphClass}>
          Sidekick does not make account or tracking information public. Data
          is processed by Google for authentication and by the hosting,
          database, and infrastructure providers configured for the service to
          operate. Those providers may process information on Sidekick&apos;s
          behalf. Information may also be disclosed when required by law or
          when necessary to protect the service, users, or others.
        </p>
        <p className={paragraphClass}>
          When an email recipient&apos;s mail client requests its tracking
          pixel, the request reaches Sidekick and the request details listed
          above are recorded.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="retention">
        <h2 id="retention" className={headingClass}>
          Retention and deletion
        </h2>
        <p className={paragraphClass}>
          Gmail metadata and tracking information for a tracked email is kept
          until you delete that tracked email from the Emails page. Deleting a
          tracked email removes its Sidekick tracking record and associated
          open-event history from the application database; it does not delete
          the original message from Gmail. Deleting your account removes your
          account and its associated sessions, connected Google account,
          tracked email records, and open-event records from the application
          database. Copies may remain temporarily in provider backups or
          operational logs, subject to their retention practices.
        </p>
        <p className={paragraphClass}>
          You can disconnect your Google account or use the account deletion
          control in settings. You can also revoke Sidekick&apos;s access from
          your Google Account settings.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="security">
        <h2 id="security" className={headingClass}>
          Security
        </h2>
        <p className={paragraphClass}>
          Sidekick uses measures such as encrypted storage for Google tokens,
          hashed session and tracking tokens, signed service requests, and
          session protections. No method of storage or transmission is
          completely secure, and Sidekick cannot guarantee absolute security.
        </p>
      </section>

      <section className={sectionClass} aria-labelledby="choices">
        <h2 id="choices" className={headingClass}>
          Your choices and contact
        </h2>
        <p className={paragraphClass}>
          You can stop tracking new emails by not enabling tracking in the
          extension, disconnect Google, delete an individual tracked email
          from the Emails page, or delete your account. You can also revoke
          Sidekick&apos;s access from your Google Account settings. For
          questions about this policy, use the{" "}
          <Link
            href="/contact-us"
            className="font-medium text-link hover:underline"
          >
            Contact Us
          </Link>{" "}
          page.
        </p>
      </section>

      <p className="border-t border-border pt-5 text-xs leading-6 text-caption">
        Sidekick may update this policy as the product changes. The current
        version will be posted on this page with its updated date.
      </p>
    </LegalPage>
  );
}
