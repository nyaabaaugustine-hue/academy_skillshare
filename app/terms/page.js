import { SiteFooter, SiteHeader } from "../../components/site-chrome";

export const metadata = {
  title: "Terms of Use | SkillBridge Academy",
  description: "Terms of use for the SkillBridge Academy website and learner app.",
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="inner-hero about-hero">
          <div className="inner-hero-content">
            <div className="eyebrow"><span />LEGAL</div>
            <h1>Terms of <em>Use.</em></h1>
            <p>Last updated: 2 December 2026.</p>
          </div>
        </section>

        <section className="inner-content section-wrap" style={{ maxWidth: 820 }}>
          <article style={{ marginBottom: 24 }}>
            <h2>Using the site and app</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              SkillBridge Academy provides educational content and a learner app for young
              people. By using the site or app you agree to use them for learning and not
              to misuse, disrupt, or attempt to gain unauthorised access to them.
            </p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Learner accounts and content</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              Learners are responsible for the code they write and submit. Submitted work
              may be reviewed by teachers or programme staff. Do not submit personal
              information or content that is not your own.
            </p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Acceptable use of the code editor</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              The app runs learner code on the device with time and output limits. It is a
              learning tool, not a secure environment. Do not attempt to bypass these
              limits or use the app to run code intended to harm a device or network.
            </p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Intellectual property</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              Course materials and site content are owned by SkillBridge Academy and its
              partners. You may use them for personal learning. You may not copy or
              redistribute them for commercial use without permission.
            </p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Availability</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              We aim to keep the site and app available but cannot guarantee uninterrupted
              service. Features may change as the product develops.
            </p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Contact</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              Questions about these terms: support@skillbridgeacademy.tech.
            </p>
          </article>
        </section>
      </main>
      <SiteFooter showMap={false} />
    </>
  );
}
