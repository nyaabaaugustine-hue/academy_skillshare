/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import EnquiryButton from "./enquiry-popup";
import { upcomingTrainings as fallbackTrainings } from "../lib/upcoming-trainings";

function Card({ item }) {
  const date = item.id && item.date ? item.date : "Date to be announced";

  return (
    <article className="upcoming-card">
      <div className="upcoming-card-media">
        <img src={item.image} alt={item.title} loading="lazy" />
        <span className="upcoming-card-type">{item.type}</span>
      </div>
      <div className="upcoming-card-body">
        <div className="upcoming-card-meta">
          <span>{date}</span>
          <span>{item.duration}</span>
          <span>{item.format}</span>
        </div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <EnquiryButton
          className="button button-primary upcoming-card-btn"
          enquiryType="Programmes and courses"
          programme={`${item.title} (${item.type === "BOOTCAMP" ? "Bootcamp" : "Training"})`}
          title={`Ask about ${item.title}`}
          description={`Ask our team about current dates and registration details for ${item.title}.`}
        >
          Ask about this training <span aria-hidden="true" className="arrow">↗</span>
        </EnquiryButton>
      </div>
    </article>
  );
}

export default function UpcomingTrainings({ trainings }) {
  const base = trainings && trainings.length > 0 ? trainings : fallbackTrainings;
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (reduceMotion) return undefined;
    const track = trackRef.current;
    if (!track) return undefined;
    let raf = 0;
    let last = 0;
    let offset = 0;
    const speed = 28; // px per second, slow/premium

    const step = (ts) => {
      if (!last) last = ts;
      const dt = (ts - last) / 1000;
      last = ts;
      if (!paused && !document.hidden && document.body.dataset.enquiryOpen !== "true") {
        offset += speed * dt;
        const half = track.scrollWidth / 2;
        if (half > 0 && offset >= half) offset -= half;
        track.style.transform = `translate3d(${-offset}px,0,0)`;
      }
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [paused, reduceMotion]);

  const items = [...base, ...base];

  return (
    <section className="upcoming-section" id="upcoming-trainings">
      <div className="section-wrap">
        <div className="upcoming-heading">
          <div>
            <div className="eyebrow"><span />TRAININGS &amp; BOOTCAMPS</div>
            <h2>Learn by doing. <span>Grow by building.</span></h2>
            <p>
              Browse training and bootcamp options, and ask our team about current dates and registration.
            </p>
          </div>
          <div className="upcoming-heading-note">Ask us about schedules</div>
        </div>
      </div>

      <div
        className="upcoming-marquee"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div className="upcoming-track" ref={trackRef}>
          {items.map((item, i) => (
            <div
              className="upcoming-slide"
              key={`${item.title}-${i}`}
              aria-hidden={i >= base.length ? "true" : undefined}
              inert={i >= base.length ? "" : undefined}
            >
              <Card item={item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
