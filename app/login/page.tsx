"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { login, saveToken } from "@/lib/api";
import { AuthCard, buttonClass, Field, inputClass, linkClass, Message } from "../auth/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await login(email, password);
      saveToken(res.token);
      router.push("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Log in">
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
        <Field label="Password">
          <input
            className={inputClass}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </Field>
        <Message kind="error" text={error} />
        <button className={buttonClass} disabled={busy}>
          {busy ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="text-sm text-neutral-600">
        <Link className={linkClass} href="/forgot">
          Forgot your password?
        </Link>
      </p>
      <p className="text-sm text-neutral-600">
        No account?{" "}
        <Link className={linkClass} href="/signup">
          Sign up
        </Link>
      </p>
    </AuthCard>
  );
}
