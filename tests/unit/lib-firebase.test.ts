import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const initializeApp = vi.fn((config: unknown) => ({ config }));
const getApp = vi.fn(() => ({ existing: true }));
const getApps = vi.fn((): unknown[] => []);
const getAuth = vi.fn((app: unknown) => ({ authFor: app }));
const getFirestore = vi.fn((app: unknown) => ({ firestoreFor: app }));

vi.mock("firebase/app", () => ({
  initializeApp,
  getApp,
  getApps,
}));
vi.mock("firebase/auth", () => ({ getAuth }));
vi.mock("firebase/firestore", () => ({ getFirestore }));

async function importLib() {
  return import("@/lib/firebase");
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  getApps.mockReturnValue([]);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getFirebaseApp", () => {
  it("initializes the app with default config values", async () => {
    const { getFirebaseApp } = await importLib();
    getFirebaseApp();
    expect(initializeApp).toHaveBeenCalledWith(
      expect.objectContaining({
        projectId: "russ-8bb71",
        databaseId: "(default)",
        authDomain: "russ-8bb71.firebaseapp.com",
      }),
    );
  });

  it("uses env overrides when set", async () => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_API_KEY", "env-key");
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "env-proj");
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_DATABASE_ID", "env-db");
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", "env-auth");
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET", "env-bucket");
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", "env-sender");
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_APP_ID", "env-app");
    const { getFirebaseApp } = await importLib();
    getFirebaseApp();
    expect(initializeApp).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: "env-key",
        projectId: "env-proj",
        databaseId: "env-db",
        authDomain: "env-auth",
        storageBucket: "env-bucket",
        messagingSenderId: "env-sender",
        appId: "env-app",
      }),
    );
  });

  it("reuses an already-initialized app", async () => {
    getApps.mockReturnValue([{}]);
    const { getFirebaseApp } = await importLib();
    expect(getFirebaseApp()).toEqual({ existing: true });
    expect(getApp).toHaveBeenCalled();
    expect(initializeApp).not.toHaveBeenCalled();
  });
});

describe("singletons", () => {
  it("returns a single auth instance", async () => {
    const { getFirebaseAuth } = await importLib();
    const a = getFirebaseAuth();
    expect(getFirebaseAuth()).toBe(a);
    expect(getAuth).toHaveBeenCalledTimes(1);
  });

  it("returns a single firestore instance", async () => {
    const { getFirebaseFirestore } = await importLib();
    const a = getFirebaseFirestore();
    expect(getFirebaseFirestore()).toBe(a);
    expect(getFirestore).toHaveBeenCalledTimes(1);
  });
});
