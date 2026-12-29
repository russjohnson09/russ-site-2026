"use client";

import Link from "next/link";
import { useState } from "react";
import { resetPassword } from "@/lib/api";
import { AuthCard, buttonClass, Field, inputClass, linkClass, Message, useHashToken } from "../auth/ui";

// Target of the {HOST}/reset#token link in the reset email. The token is
// a URL fragment - never sent to this site, only to the API.
export default function ResetPage() {
  const token = useHashToken();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <AuthCard title="Password updated">
        <p className="text-sm text-neutral-600">
          Your password was reset. You can log in with it now.
        </p>
        <Link className={linkClass} href="/login">
          Go to login
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Set a new password">
      {!token && (
        <Message kind="error" text="No reset token in this link - open it from the email again." />
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="New password">
          <input
            className={inputClass}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
          />
        </Field>
        <Field label="Confirm password">
          <input
            className={inputClass}
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
          />
        </Field>
        <Message kind="error" text={error} />
        <button className={buttonClass} disabled={busy || !token}>
          {busy ? "Updating..." : "Set password"}
        </button>
      </form>
    </AuthCard>
  );
}
