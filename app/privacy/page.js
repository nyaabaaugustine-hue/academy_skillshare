import { SiteFooter, SiteHeader } from "../../components/site-chrome";

export const metadata = {
  title: "Privacy Policy | SkillBridge Academy",
  description: "How SkillBridge Academy handles your data: no personal information collected, learning data stays on your device.",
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
            <p>Last updated: 2 December 2026. How SkillBridge Academy handles your data.</p>
          </div>
        </section>

        <section className="inner-content section-wrap" style={{ maxWidth: 820 }}>
          <article style={{ marginBottom: 24 }}>
            <h2>Summary</h2>
            <ul className="ip-check-list">
              <li><span>The app does not collect personal information such as your name, email address, phone number, or location.</span></li>
              <li><span>Learning data (drafts, submissions, progress) stays on your device unless you choose to submit work.</span></li>
              <li><span>The app contains no ads, no analytics, and no crash-reporting SDKs.</span></li>
              <li><span>This policy also covers the SkillBridge Academy website, which uses a small number of third-party services (see Third parties and Cookies).</span></li>
              <li><span>There are no in-app purchases and no links out of the app.</span></li>
            </ul>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Information the app handles</h2>
            <h3>Stored on your device only</h3>
            <ul className="ip-check-list">
              <li><span>Draft code you type in the editor.</span></li>
              <li><span>Submitted code and a submission queue (queued while offline, sent when you reconnect).</span></li>
              <li><span>Exercise cache and your progress.</span></li>
              <li><span>Preferences such as theme, font size, and tab width.</span></li>
              <li><span>A randomly generated local identifier (learnerRef) used to label your progress. It is not derived from your identity or device.</span></li>
            </ul>
            <p style={{ ...muted, fontStyle: "italic", fontSize: 13, marginTop: 8 }}>
              These are stored in a local database and in standard app preferences on your device. They are not encrypted at rest; anyone with access to an unlocked device could read them.
            </p>
            <h3>Sent to our servers</h3>
            <p style={muted}>When you submit work, the app sends a submission payload containing only: submissionId, exerciseId, exerciseVersion, your code, and a timestamp. No personal data is included.</p>
            <h3>Notifications</h3>
            <p style={muted}>If your school or guardian sends announcements, the app receives them through Firebase Cloud Messaging. The app stores the announcement title, body, and read state so it can show them in the in-app inbox.</p>
            <h3>Microphone</h3>
            <p style={muted}>The app can use the microphone for speech-to-text input. Audio is processed for input only; it is not recorded or stored.</p>
            <h3>Guardian view</h3>
            <p style={muted}>A parent or guardian can view a read-only summary of a learner's progress. Editing is not available from that view.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Data we do not collect</h2>
            <p style={muted}>We do not collect names, email addresses, phone numbers, precise or approximate location, photos, videos, health data, financial data, or web browsing history. The app does not use advertising networks or analytics services. The website uses privacy-focused, cookieless page analytics (Cloudflare Web Analytics) when enabled.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Children</h2>
            <p style={muted}>SkillBridge Academy is designed for learners aged 8-17. We do not knowingly collect personal information from children. If you believe a child has provided personal information to us, contact us at the address below and we will delete it.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Third parties</h2>
            <p style={muted}>Firebase Cloud Messaging (Google) is used to deliver announcements. Google's privacy policy applies to that service. Cloudflare Web Analytics (website only) provides cookieless page-view counts when enabled. Cloudflare Turnstile (website only) protects forms from automated abuse. Cloudinary hosts images shown on the website. Google Maps is embedded on the contact page. Google Fonts are downloaded at build time and self-hosted; no runtime request to Google is made. Neon provides the database and learner authentication behind the website. No advertising networks are used.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Cookies</h2>
            <p style={muted}>The website sets an HttpOnly session cookie when you sign in to a learner account (Neon Auth) and an HttpOnly admin session cookie for staff. Cloudflare Turnstile may set cookies required for its verification. Cloudflare Web Analytics is cookieless and does not identify individual visitors. The learner app does not use cookies.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Your choices</h2>
            <ul className="ip-check-list">
              <li><span>Clear local data: Settings -&gt; Clear local data removes drafts, the submission queue, and the local learner reference in one action.</span></li>
              <li><span>Notifications: you can disable notifications for the app in your device settings.</span></li>
              <li><span>Microphone: you can revoke microphone permission in your device settings; speech-to-text will stop working but the rest of the app continues.</span></li>
            </ul>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Data retention</h2>
            <p style={muted}>Local data is retained until you clear it or uninstall the app. Submitted work is retained on our servers for as long as your school or programme requires; contact your school or the address below to request deletion.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Changes to this policy</h2>
            <p style={muted}>We may update this policy. The 'Last updated' date at the top will change when we do. Continued use of the app after a change means you accept the updated policy.</p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Contact</h2>
            <p style={muted}>Questions about this policy: support@skillbridgeacademy.tech</p>
          </article>
        </section>
      </main>
      <SiteFooter showMap={false} />
    </>
  );
}
