import { SiteFooter, SiteHeader } from "../../components/site-chrome";

export const metadata = {
  title: "Child Safeguarding | SkillBridge Academy",
  description: "How SkillBridge Academy protects children and young people.",
};

export default function ChildSafeguardingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="inner-hero about-hero">
          <div className="inner-hero-content">
            <div className="eyebrow"><span />SAFEGUARDING</div>
            <h1>Child <em>Safeguarding.</em></h1>
            <p>Keeping children and young people safe is central to everything we do.</p>
          </div>
        </section>

        <section className="inner-content section-wrap" style={{ maxWidth: 820 }}>
          <article style={{ marginBottom: 24 }}>
            <h2>Our commitment</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              SkillBridge Academy works with children and young people aged 8-17. We are
              committed to providing a safe, respectful, and supportive environment in
              all our programmes, online and in person.
            </p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Safe digital environment</h2>
            <ul className="ip-check-list">
              <li><span>No chat, social features, or links out of the learner app.</span></li>
              <li><span>No advertising and no in-app purchases.</span></li>
              <li><span>Guardian view is read-only; learners cannot reach editing screens from it.</span></li>
              <li><span>Error messages are written for beginners and contain no technical paths.</span></li>
              <li><span>Learner code runs on the device with time and output limits.</span></li>
            </ul>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Staff and volunteers</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              All staff and volunteers who work with children are expected to follow our
              safeguarding standards, including appropriate background checks where
              required by local law.
            </p>
          </article>

          <article style={{ marginBottom: 24 }}>
            <h2>Reporting a concern</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
              If you have a safeguarding concern, contact us immediately at
              support@skillbridgeacademy.tech. We take all concerns seriously and will
              respond promptly.
            </p>
          </article>
        </section>
      </main>
      <SiteFooter showMap={false} />
    </>
  );
}
