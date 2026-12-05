import { SiteFooter, SiteHeader } from "../../components/site-chrome";
import DeleteAccountButton from "./DeleteAccountButton";

export const metadata = {
  title: "Delete your account | SkillBridge Academy",
  description: "How to delete your SkillBridge Academy account and the data we hold about you.",
};

const muted = { color: "var(--muted)", lineHeight: 1.7 };

export default function DeleteAccountPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="inner-hero about-hero">
          <div className="inner-hero-content">
            <div className="eyebrow"><span />ACCOUNT</div>
            <h1>Delete your <em>account.</em></h1>
            <p>SkillBridge Academy (Android app and website). Parents and guardians can do this for a child&apos;s account too.</p>
          </div>
        </section>

        <section className="inner-content section-wrap" style={{ maxWidth: 820 }}>
          <article style={{ marginBottom: 24 }}>
            <h2>In the app</h2>
            <p style={muted}>Open SkillBridge Academy, go to Settings, tap <strong>Delete account</strong> and confirm.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>On this website</h2>
            <p style={muted}>If you are signed in on this browser you can delete your account here.</p>
            <DeleteAccountButton />
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>By email</h2>
            <p style={muted}>
              Cannot sign in? Email <a href="mailto:support@skillbridgeacademy.tech?subject=Delete%20my%20account">support@skillbridgeacademy.tech</a> from
              the email address on the account (or, for a child, from the parent or guardian address we hold) with the subject
              &quot;Delete my account&quot;. We will confirm it is you and delete the account within 30 days.
            </p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>What is deleted</h2>
            <ul className="ip-check-list">
              <li><span>Your login, name and email address, and the parent or guardian email address.</span></li>
              <li><span>Your course progress, scores and attempts.</span></li>
              <li><span>Your AI tutor conversation history and bookmarks, saved code snippets and preferences.</span></li>
              <li><span>Your notifications, notification settings and registered devices.</span></li>
              <li><span>Your profile and your website leaderboard entry.</span></li>
            </ul>
            <p style={muted}>Leaderboard entries and code you submitted for review are removed on request by email. Backups are overwritten within 30 days. Deleting the app from your phone also removes drafts stored on the device.</p>
          </article>
        </section>
      </main>
      <SiteFooter showMap={false} />
    </>
  );
}
