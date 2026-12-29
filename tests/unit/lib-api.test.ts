import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearToken,
  currentUser,
  forgotPassword,
  getToken,
  login,
  resetPassword,
  saveToken,
  signup,
  tokenFromHash,
  verifyEmail,
} from "@/lib/api";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

function okJson(body: unknown) {
  return { ok: true, status: 200, json: async () => body };
}

function errJson(status: number, body: unknown) {
  return { ok: false, status, json: async () => body };
}

beforeEach(() => {
  fetchMock.mockReset();
  localStorage.clear();
});

describe("api endpoints", () => {
  it("signup posts to /api/auth/register with a JSON body", async () => {
    fetchMock.mockResolvedValue(okJson({}));
    await signup("n", "e@x.com", "pw");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.russjohnson09.com/api/auth/register");
    expect(init.method).toBe("POST");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(init.body)).toEqual({
      name: "n",
      email: "e@x.com",
      password: "pw",
    });
  });

  it("login returns the parsed response", async () => {
    fetchMock.mockResolvedValue(
      okJson({ token: "t", pid: "p", name: "n", is_verified: true }),
    );
    const res = await login("e@x.com", "pw");
    expect(res.token).toBe("t");
    const [url] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.russjohnson09.com/api/auth/login");
  });

  it("forgotPassword posts the email", async () => {
    fetchMock.mockResolvedValue(okJson({}));
    await forgotPassword("e@x.com");
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://api.russjohnson09.com/api/auth/forgot",
    );
  });

  it("resetPassword posts token + password", async () => {
    fetchMock.mockResolvedValue(okJson({}));
    await resetPassword("tok", "pw");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.russjohnson09.com/api/auth/reset");
    expect(JSON.parse(init.body)).toEqual({ token: "tok", password: "pw" });
  });

  it("verifyEmail GETs an encoded token path", async () => {
    fetchMock.mockResolvedValue(okJson({}));
    await verifyEmail("a/b c");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      "https://api.russjohnson09.com/api/auth/verify/a%2Fb%20c",
    );
    expect(init.method).toBe("GET");
    expect(init.headers["Content-Type"]).toBeUndefined();
  });

  it("currentUser sends the bearer token without a body", async () => {
    fetchMock.mockResolvedValue(
      okJson({ pid: "p", name: "n", email: "e@x.com" }),
    );
    const res = await currentUser("jwt");
    expect(res.email).toBe("e@x.com");
    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBe("Bearer jwt");
    expect(init.body).toBeUndefined();
  });
});

describe("error handling", () => {
  it("throws the response description when present", async () => {
    fetchMock.mockResolvedValue(
      errJson(400, { description: "bad request", error: "x" }),
    );
    await expect(login("e", "p")).rejects.toThrow("bad request");
  });

  it("falls back to the error field", async () => {
    fetchMock.mockResolvedValue(errJson(401, { error: "unauthorized" }));
    await expect(login("e", "p")).rejects.toThrow("unauthorized");
  });

  it("falls back to the HTTP status when the body is not JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => {
        throw new Error("not json");
      },
    });
    await expect(login("e", "p")).rejects.toThrow("HTTP 503");
  });

  it("falls back to the HTTP status when fields are missing", async () => {
    fetchMock.mockResolvedValue(errJson(500, {}));
    await expect(login("e", "p")).rejects.toThrow("HTTP 500");
  });
});

describe("token storage", () => {
  it("saves, reads, and clears the token", () => {
    expect(getToken()).toBeNull();
    saveToken("abc");
    expect(getToken()).toBe("abc");
    clearToken();
    expect(getToken()).toBeNull();
  });

  it("getToken returns null without a window", () => {
    vi.stubGlobal("window", undefined);
    expect(getToken()).toBeNull();
    vi.unstubAllGlobals();
    vi.stubGlobal("fetch", fetchMock);
  });
});

describe("API_URL", () => {
  it("uses NEXT_PUBLIC_API_URL when set", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://example.test");
    const { login: envLogin } = await import("@/lib/api");
    fetchMock.mockResolvedValue(okJson({}));
    await envLogin("e", "p");
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://example.test/api/auth/login",
    );
    vi.unstubAllEnvs();
  });
});

describe("tokenFromHash", () => {
  it("strips a leading #", () => {
    expect(tokenFromHash("#tok")).toBe("tok");
  });
  it("passes through a bare token", () => {
    expect(tokenFromHash("tok")).toBe("tok");
  });
});
