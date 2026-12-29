"use client";

import Link from "next/link";
import { useState } from "react";
import { signup } from "@/lib/api";
import { AuthCard, buttonClass, Field, inputClass, linkClass, Message } from "../auth/ui";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signup(name, email, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <AuthCard title="Check your email">
        <p className="text-sm text-neutral-600">
          Account created. We sent a verification link to{" "}
          <span className="font-medium text-neutral-800">{email}</span> - open
          it before logging in.
        </p>
        <Link className={linkClass} href="/login">
          Go to login
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Sign up">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Name">
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </Field>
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
        <Field label="Password">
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
        <Message kind="error" text={error} />
        <button className={buttonClass} disabled={busy}>
          {busy ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="text-sm text-neutral-600">
        Already have an account?{" "}
        <Link className={linkClass} href="/login">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
