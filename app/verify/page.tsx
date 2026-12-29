"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { verifyEmail } from "@/lib/api";
import { AuthCard, linkClass, Message, useHashToken } from "../auth/ui";

// Target of the {HOST}/verify#token link in the welcome email.
export default function VerifyPage() {
  const token = useHashToken();
  const [state, setState] = useState<"working" | "ok" | "fail">("working");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    verifyEmail(token)
      .then(() => setState("ok"))
      .catch((err) => {
        setState("fail");
        setError(err instanceof Error ? err.message : "Verification failed");
      });
  }, [token]);

  return (
    <AuthCard title="Email verification">
      {!token ? (
        <Message
          kind="error"
          text="No verification token in this link - open it from the email again."
        />
      ) : state === "working" ? (
        <p className="text-sm text-neutral-600">Verifying your email...</p>
      ) : state === "ok" ? (
        <>
          <p className="text-sm text-green-600">Email verified. You can log in now.</p>
          <Link className={linkClass} href="/login">
            Go to login
          </Link>
        </>
      ) : (
        <Message kind="error" text={error} />
      )}
    </AuthCard>
  );
}
