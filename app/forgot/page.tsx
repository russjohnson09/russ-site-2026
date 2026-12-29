"use client";

import Link from "next/link";
import { useState } from "react";
import { forgotPassword } from "@/lib/api";
import { AuthCard, buttonClass, Field, inputClass, linkClass, Message } from "../auth/ui";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <AuthCard title="Check your email">
        <p className="text-sm text-neutral-600">
          If an account exists for{" "}
          <span className="font-medium text-neutral-800">{email}</span>, a
          reset link is on its way.
        </p>
        <Link className={linkClass} href="/login">
          Back to login
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset password">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email">
          <input
            className={inputClass}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </Field>
        <Message kind="error" text={error} />
        <button className={buttonClass} disabled={busy}>
          {busy ? "Sending..." : "Send reset link"}
        </button>
      </form>
      <p className="text-sm text-neutral-600">
        <Link className={linkClass} href="/login">
          Back to login
        </Link>
      </p>
    </AuthCard>
  );
}
