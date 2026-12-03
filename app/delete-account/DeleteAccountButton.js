"use client";

import { useState } from "react";

/** Same-origin call: the browser sends the signed-in session cookie itself. */
export default function DeleteAccountButton() {
  const [state, setState] = useState("idle"); // idle | confirm | working | done | signedout | error

  async function remove() {
    setState("working");
    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ confirm: "DELETE" }),
        credentials: "same-origin",
      });
      if (response.status === 401) return setState("signedout");
      setState(response.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return <p role="status"><strong>Your account and its data have been deleted.</strong> You can close this page.</p>;
  }
  if (state === "signedout") {
    return <p role="alert">You are not signed in on this browser. <a href="/login">Sign in</a> and come back, or email support@skillbridgeacademy.tech from the address on your account.</p>;
  }
  return (
    <div>
      {state === "error" && (
        <p role="alert">We could not delete the account just now. Please try again, or email support@skillbridgeacademy.tech.</p>
      )}
      {state === "confirm" || state === "working" || state === "error" ? (
        <p>
          <button type="button" className="btn" onClick={remove} disabled={state === "working"}>
            {state === "working" ? "Deleting…" : "Yes, permanently delete my account"}
          </button>{" "}
          <button type="button" onClick={() => setState("idle")} disabled={state === "working"}>Cancel</button>
        </p>
      ) : (
        <button type="button" className="btn" onClick={() => setState("confirm")}>Delete my account</button>
      )}
    </div>
  );
}
