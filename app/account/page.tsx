"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  clearToken,
  currentUser,
  getToken,
  type CurrentResponse,
} from "@/lib/api";
import { AuthCard, buttonClass, linkClass, Message } from "../auth/ui";

const noop = () => () => {};

function useApiToken(): string | null {
  return useSyncExternalStore(noop, getToken, () => null);
}

export default function AccountPage() {
  const token = useApiToken();
  const [user, setUser] = useState<CurrentResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    currentUser(token)
      .then(setUser)
      .catch(() => {
        clearToken();
        setError("Session expired - log in again");
      });
  }, [token]);

  function logout() {
    clearToken();
    setUser(null);
    setError("Not logged in");
  }

  return (
    <AuthCard title="Account">
      {user ? (
        <>
          <dl className="space-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="w-16 text-neutral-600">Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-16 text-neutral-600">Email</dt>
              <dd>{user.email}</dd>
            </div>
          </dl>
          <button className={buttonClass} onClick={logout}>
            Log out
          </button>
        </>
      ) : (
        <>
          <Message
            kind="error"
            text={error || (token ? "Loading..." : "Not logged in")}
          />
          <Link className={linkClass} href="/login">
            Log in
          </Link>
        </>
      )}
    </AuthCard>
  );
}
