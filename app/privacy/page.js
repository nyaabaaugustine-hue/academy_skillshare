import { SiteFooter, SiteHeader } from "../../components/site-chrome";

export const metadata = {
  title: "Privacy Policy | SkillBridge Academy",
  description: "How SkillBridge Academy collects, uses, shares and deletes data, including children's data, and how to delete your account.",
};

const muted = { color: "var(--muted)", lineHeight: 1.7 };

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="inner-hero about-hero">
          <div className="inner-hero-content">
            <div className="eyebrow"><span />LEGAL</div>
            <h1>Privacy <em>Policy.</em></h1>
            <p>Last updated: 2 December 2026. Applies to the SkillBridge Academy Android app and website.</p>
          </div>
        </section>

        <section className="inner-content section-wrap" style={{ maxWidth: 820 }}>
          <article style={{ marginBottom: 24 }}>
            <h2>Summary</h2>
            <ul className="ip-check-list">
              <li><span>SkillBridge Academy teaches Python to learners aged 8 to 17.</span></li>
              <li><span>You can use the app as a guest without an account. Guest drafts and progress stay on the device. Learners aged 8 to 12 can only use the app as a guest: no account, no email address and no notification token is created for them.</span></li>
              <li><span>If you create an account we collect your name and email address, plus your learning progress. A parent or guardian email address is collected only if you choose to add a parent login.</span></li>
              <li><span>We do not show advertising, we do not sell personal data, and we do not use advertising or analytics SDKs in the app.</span></li>
              <li><span>You can delete your account and its data at any time, in the app or on our <a href="/delete-account">account deletion page</a>.</span></li>
            </ul>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>What we collect, and why</h2>

            <h3>Account details (only if you create an account)</h3>
            <p style={muted}>Name, email address, password and account type (learner or parent/guardian). Learners may optionally add a parent or guardian email address; we then send that person an invitation and, if enabled, progress reports. Passwords are handled by our sign-in provider and are not readable by us.</p>

            <h3>Learning data</h3>
            <p style={muted}>Course steps completed, scores, attempts and timestamps are saved to your account so progress follows you across devices. When you tap Submit, the code you wrote is sent to our servers so it can be reviewed. Drafts, the offline submission queue and preferences are stored on your device.</p>

            <h3>Website leaderboard</h3>
            <p style={muted}>The app does not send anything to a leaderboard. Our staff may choose to feature top learners on the website leaderboard, showing only a short public name (for example a first name and initial) and a score, never a photo or an email address. Parents or guardians can ask us to remove a child from the leaderboard at any time.</p>

            <h3>AI tutor</h3>
            <p style={muted}>When a signed-in learner uses the online AI tutor, we send the questions they type, the recent conversation, their display name and a short summary of their progress (such as topics they find difficult) to our tutor service, which runs on Cloudflare Workers AI, to generate an answer. If the learner chooses to attach a screenshot, that image is also sent, after a confirmation. Do not include names, passwords or other private information. When not signed in or offline, a built-in tutor answers on the device and nothing is sent. Every online answer has a Report button. If you report an answer we store the reason you chose and a short excerpt of the answer (not your question, name or email) so our staff can review it.</p>

            <h3>Notifications</h3>
            <p style={muted}>We store a device notification token (Firebase Cloud Messaging, Google) so we can deliver announcements, and the announcement text and read status. Learning reminders are scheduled on your device.</p>

            <h3>Microphone</h3>
            <p style={muted}>If you tap the voice button and allow it, the app uses the microphone so your phone's speech recognition service (for example Google) can turn what you say into text. We do not record or store audio.</p>

            <h3>Photos</h3>
            <p style={muted}>The app only accesses a picture you choose yourself, such as a screenshot for the AI tutor.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>What we do not collect</h2>
            <p style={muted}>We do not collect phone numbers, home addresses, precise or approximate location, contacts, health or financial data, or advertising identifiers. The app contains no advertising and no in-app purchases.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Children</h2>
            <p style={muted}>SkillBridge Academy is designed for learners aged 8 to 17. The app asks for a learner's age band when it first opens. Learners aged 8 to 12 can only use the app as a guest: they cannot create an account, we do not collect their name or email address, no notification token is registered, and the online AI tutor is not available to them. Accounts are for learners aged 13 and over and for adults. A parent or guardian email address is optional and only used if a learner aged 13 or over adds a parent login, so a parent can follow progress and receive reports. A parent or guardian may contact us at any time to review, correct or delete a child's data. We do not use children's data for advertising, and we do not sell it.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Who we share data with</h2>
            <p style={muted}>We share data only with service providers that run the product, under their own privacy terms: Neon (database and sign-in), Vercel (website and API hosting), Cloudflare (AI tutor, security checks and optional cookieless website analytics), Google Firebase Cloud Messaging (notifications), Cloudinary (images and lesson video) and our email delivery provider (progress reports). Public leaderboard entries are visible to other learners. Learners may be shown links to Python documentation or YouTube videos by the tutor; these open outside the app and are governed by those sites' policies. We do not sell personal data.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Security</h2>
            <p style={muted}>Data is sent over encrypted (HTTPS) connections. The sign-in session is kept in the device's secure storage. Drafts and cached lessons saved on the device are not encrypted at rest, so anyone with access to an unlocked device could read them.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Retention and deleting your data</h2>
            <ul className="ip-check-list">
              <li><span><strong>Delete your account:</strong> in the app go to Settings, then Delete account. Or visit <a href="/delete-account">skillbridgeacademy.tech/delete-account</a>. This deletes your login, name, email, guardian email, course progress and notification registrations from our servers.</span></li>
              <li><span><strong>Clear local data:</strong> Settings, then Clear local data, removes drafts and the submission queue from the device.</span></li>
              <li><span><strong>Leaderboard and submitted code:</strong> email us and we will remove them. Submitted code is otherwise kept for as long as your school or programme requires.</span></li>
              <li><span>Some records may be kept for a short period in backups, or where the law requires, and are then deleted.</span></li>
            </ul>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Cookies (website)</h2>
            <p style={muted}>The website sets an HttpOnly session cookie when you sign in, and an HttpOnly admin cookie for staff. Cloudflare Turnstile may set cookies needed for verification. Cloudflare Web Analytics is cookieless. The Android app does not use advertising cookies.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Changes to this policy</h2>
            <p style={muted}>We may update this policy. The "Last updated" date will change when we do, and we will tell signed-in users about significant changes.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Contact</h2>
            <p style={muted}>Questions, or requests to access or delete data: support@skillbridgeacademy.tech</p>
          </article>
        </section>
      </main>
      <SiteFooter showMap={false} />
    </>
  );
}
