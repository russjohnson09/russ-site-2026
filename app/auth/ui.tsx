// Shared bits for the auth pages - one narrow card, neutral palette,
// matching the landing page's styling.
"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { tokenFromHash } from "@/lib/api";

const noop = () => () => {};

/** URL-fragment token (/reset#token, /verify#token). SSR-safe: "" until hydrated. */
export function useHashToken(): string {
  return useSyncExternalStore(
    noop,
    () => tokenFromHash(window.location.hash),
    () => "",
  );
}

export const inputClass =
  "w-full rounded border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-blue-500";

export const buttonClass =
  "rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";

export const linkClass = "text-blue-600 hover:underline";

export function AuthCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-md px-6 py-12">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <div className="mt-6 space-y-4">{children}</div>
    </main>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-neutral-600">{label}</span>
      {children}
    </label>
  );
}

export function Message({
  kind,
  text,
}: {
  kind: "error" | "ok";
  text: string;
}) {
  if (!text) return null;
  return (
    <p className={kind === "error" ? "text-sm text-red-600" : "text-sm text-green-600"}>
      {text}
    </p>
  );
}
