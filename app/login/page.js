"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { SiteFooter, SiteHeader } from "../../components/site-chrome";
import {
  EmailNotVerifiedError,
  loginAccount,
  resendEmailVerification,
  verifyEmailAndSignIn,
} from "../../lib/web-auth";
import { learnerAppUrl } from "../../lib/learner-app-url";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [step, setStep] = useState("credentials");
  const [code, setCode] = useState("");

  const message = (err, fallback) => (err instanceof Error ? err.message : fallback);

  async function onSubmit(event) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    setInfo("");
    try {
      await loginAccount(email, password);
      router.push(learnerAppUrl);
      router.refresh();
    } catch (err) {
      if (err instanceof EmailNotVerifiedError) {
        // Do not dead-end: mail a fresh code and move to the code step.
        try {
          await resendEmailVerification(email);
          setInfo(`Your email is not verified yet. We sent a 6-digit code to ${email.trim()}.`);
        } catch (sendErr) {
          setInfo("Your email is not verified yet. Press Resend code to get a 6-digit code.");
          setError(message(sendErr, "We could not send the code."));
        }
        setCode("");
        setStep("verify");
        setStatus("idle");
        return;
      }
      setError(message(err, "Could not sign in. Please try again."));
      setStatus("error");
    }
  }

  async function onVerify(event) {
    event.preventDefault();
    if (status === "verifying") return;
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setStatus("verifying");
    setError("");
    try {
      await verifyEmailAndSignIn(email, code, password);
      router.push(learnerAppUrl);
      router.refresh();
    } catch (err) {
      setError(message(err, "Verification failed. Please try again."));
      setStatus("idle");
    }
  }

  async function onResend() {
    setStatus("resending");
    setError("");
    setInfo("");
    try {
      await resendEmailVerification(email);
      setInfo("A new code was sent. Use the latest code in your inbox.");
    } catch (err) {
      setError(message(err, "Could not resend the code."));
    } finally {
      setStatus("idle");
    }
  }

  function backToSignIn() {
    setStep("credentials");
    setCode("");
    setError("");
    setInfo("");
    setStatus("idle");
  }

  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <section className="auth-shell">
          <div className="auth-card">
            <span className="eyebrow"><span />LEARNER SIGN IN</span>
            <h1>Welcome back</h1>
            <p className="auth-copy">
              Sign in to continue your learning journey with SkillBridge Academy.
            </p>
            <div className="auth-intro-video">
              <video
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="auto"
                poster=""
                aria-label="SkillBridge Academy introduction video"
              >
                <source src="/videos/skillbridge-intro.mp4" type="video/mp4" />
                <source src="https://res.cloudinary.com/dx1nrew3h/video/upload/v1794677999/nnnnewww_jl1qzc.mp4" type="video/mp4" />
              </video>
            </div>

            {step === "credentials" ? (
            <form className="school-form auth-form" onSubmit={onSubmit}>
              <div className="form-field form-field-wide">
                <label htmlFor="login-email">Email address</label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  maxLength={200}
                />
              </div>
              <div className="form-field form-field-wide">
                <div className="auth-label-row">
                  <label htmlFor="login-password">Password</label>
                  <Link href="/forgot-password" className="auth-inline-link">Forgot password?</Link>
                </div>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {status === "error" ? (
                <p className="form-note form-note-error form-field-wide" role="alert">{error}</p>
              ) : null}

              <div className="form-field-wide auth-actions">
                <button type="submit" className="button button-primary" disabled={status === "sending"}>
                  {status === "sending" ? "Signing in…" : "Sign in"}
                </button>
              </div>
              <p className="form-note form-field-wide" style={{ marginTop: 4 }}>Need help? Email <a href="mailto:support@skillbridgeacademy.tech">support@skillbridgeacademy.tech</a></p>
            </form>
            ) : (
            <form className="school-form auth-form" onSubmit={onVerify}>
              <div className="form-field form-field-wide">
                <label htmlFor="login-code">6-digit verification code</label>
                <input
                  id="login-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="\d{6}"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  required
                  autoFocus
                />
              </div>

              {info ? (
                <p className="form-note form-field-wide" role="status">{info}</p>
              ) : null}
              {error ? (
                <p className="form-note form-note-error form-field-wide" role="alert">{error}</p>
              ) : null}

              <div className="form-field-wide auth-actions">
                <button type="submit" className="button button-primary" disabled={status === "verifying"}>
                  {status === "verifying" ? "Verifying…" : "Verify and sign in"}
                </button>
                <button type="button" className="button" onClick={onResend} disabled={status === "resending" || status === "verifying"}>
                  {status === "resending" ? "Sending…" : "Resend code"}
                </button>
                <button type="button" className="button" onClick={backToSignIn} disabled={status === "verifying"}>
                  Use a different email
                </button>
              </div>
            </form>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
