"use client";

const IMG = "https://res.cloudinary.com/ea91sdts/image/upload/v1795290743/robot_ai_button_tight_transparent.png";
const HREF = "/app/index.html?v=2#/ai-tutor";

export default function AiFloatingButton() {
  return (
    <div className="ai-fab-wrap">
      <a
        href={HREF}
        className="ai-fab"
        aria-label="Open SkillBridge AI tutor"
        title="Open SkillBridge AI tutor"
      >
        <span className="ai-fab-ring" aria-hidden="true" />
        <span className="ai-fab-ring ai-fab-ring-delay" aria-hidden="true" />
        <span className="ai-fab-glow" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element -- small fixed external Cloudinary asset; next/image remote patterns not needed */}
        <img src={IMG} alt="" width="72" height="72" className="ai-fab-img" />
        <span className="ai-fab-badge" aria-hidden="true">AI</span>
      </a>
    </div>
  );
}
