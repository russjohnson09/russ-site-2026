import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("@/lib/api", () => ({
  login: vi.fn(),
  signup: vi.fn(),
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
  verifyEmail: vi.fn(),
  currentUser: vi.fn(),
  saveToken: vi.fn(),
  getToken: vi.fn(() => null),
  clearToken: vi.fn(),
  tokenFromHash: (h: string) => (h.startsWith("#") ? h.slice(1) : h),
}));

import {
  clearToken,
  currentUser,
  forgotPassword,
  getToken,
  login,
  resetPassword,
  saveToken,
  signup,
  verifyEmail,
} from "@/lib/api";
import LoginPage from "@/app/login/page";
import SignupPage from "@/app/signup/page";
import ForgotPage from "@/app/forgot/page";
import ResetPage from "@/app/reset/page";
import VerifyPage from "@/app/verify/page";
import AccountPage from "@/app/account/page";

function setHash(hash: string) {
  window.location.hash = hash;
}

function typeAndSubmit(
  fields: Record<string, string>,
  buttonName: string | RegExp,
) {
  for (const [label, value] of Object.entries(fields)) {
    fireEvent.change(screen.getByLabelText(label), {
      target: { value },
    });
  }
  fireEvent.click(screen.getByRole("button", { name: buttonName }));
}

beforeEach(() => {
  vi.clearAllMocks();
  setHash("");
});

describe("login page", () => {
  it("logs in, saves the token, and routes to /account", async () => {
    vi.mocked(login).mockResolvedValue({
      token: "jwt",
      pid: "p",
      name: "n",
      is_verified: true,
    });
    render(<LoginPage />);
    typeAndSubmit(
      { Email: "e@x.com", Password: "pw" },
      "Log in",
    );
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/account"));
    expect(login).toHaveBeenCalledWith("e@x.com", "pw");
    expect(saveToken).toHaveBeenCalledWith("jwt");
  });

  it("shows the error message on failure", async () => {
    vi.mocked(login).mockRejectedValue(new Error("bad creds"));
    render(<LoginPage />);
    typeAndSubmit({ Email: "e@x.com", Password: "pw" }, "Log in");
    expect(await screen.findByText("bad creds")).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("shows a generic error for non-Error rejections", async () => {
    vi.mocked(login).mockRejectedValue("nope");
    render(<LoginPage />);
    typeAndSubmit({ Email: "e@x.com", Password: "pw" }, "Log in");
    expect(await screen.findByText("Login failed")).toBeInTheDocument();
  });
});

describe("signup page", () => {
  it("shows the check-your-email view on success", async () => {
    vi.mocked(signup).mockResolvedValue();
    render(<SignupPage />);
    typeAndSubmit(
      { Name: "Russ", Email: "e@x.com", Password: "password1" },
      "Sign up",
    );
    expect(
      await screen.findByRole("heading", { name: "Check your email" }),
    ).toBeInTheDocument();
    expect(screen.getByText("e@x.com")).toBeInTheDocument();
    expect(signup).toHaveBeenCalledWith("Russ", "e@x.com", "password1");
  });

  it("shows the error on failure", async () => {
    vi.mocked(signup).mockRejectedValue(new Error("email taken"));
    render(<SignupPage />);
    typeAndSubmit(
      { Name: "R", Email: "e@x.com", Password: "password1" },
      "Sign up",
    );
    expect(await screen.findByText("email taken")).toBeInTheDocument();
  });

  it("shows a generic error for non-Error rejections", async () => {
    vi.mocked(signup).mockRejectedValue(42);
    render(<SignupPage />);
    typeAndSubmit(
      { Name: "R", Email: "e@x.com", Password: "password1" },
      "Sign up",
    );
    expect(await screen.findByText("Signup failed")).toBeInTheDocument();
  });
});

describe("forgot page", () => {
  it("shows the sent view on success", async () => {
    vi.mocked(forgotPassword).mockResolvedValue();
    render(<ForgotPage />);
    typeAndSubmit({ Email: "e@x.com" }, "Send reset link");
    expect(
      await screen.findByRole("heading", { name: "Check your email" }),
    ).toBeInTheDocument();
    expect(forgotPassword).toHaveBeenCalledWith("e@x.com");
  });

  it("shows the error on failure", async () => {
    vi.mocked(forgotPassword).mockRejectedValue(new Error("smtp down"));
    render(<ForgotPage />);
    typeAndSubmit({ Email: "e@x.com" }, "Send reset link");
    expect(await screen.findByText("smtp down")).toBeInTheDocument();
  });

  it("shows a generic error for non-Error rejections", async () => {
    vi.mocked(forgotPassword).mockRejectedValue(null);
    render(<ForgotPage />);
    typeAndSubmit({ Email: "e@x.com" }, "Send reset link");
    expect(await screen.findByText("Request failed")).toBeInTheDocument();
  });
});

describe("reset page", () => {
  it("warns and disables submit without a token", () => {
    render(<ResetPage />);
    expect(
      screen.getByText(/No reset token in this link/),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Set password" })).toBeDisabled();
  });

  it("rejects mismatched passwords", async () => {
    setHash("#tok");
    render(<ResetPage />);
    typeAndSubmit(
      { "New password": "password1", "Confirm password": "password2" },
      "Set password",
    );
    expect(await screen.findByText("Passwords do not match")).toBeInTheDocument();
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it("resets and shows the done view", async () => {
    setHash("#tok");
    vi.mocked(resetPassword).mockResolvedValue();
    render(<ResetPage />);
    typeAndSubmit(
      { "New password": "password1", "Confirm password": "password1" },
      "Set password",
    );
    expect(
      await screen.findByRole("heading", { name: "Password updated" }),
    ).toBeInTheDocument();
    expect(resetPassword).toHaveBeenCalledWith("tok", "password1");
  });

  it("shows the error on failure", async () => {
    setHash("#tok");
    vi.mocked(resetPassword).mockRejectedValue(new Error("expired token"));
    render(<ResetPage />);
    typeAndSubmit(
      { "New password": "password1", "Confirm password": "password1" },
      "Set password",
    );
    expect(await screen.findByText("expired token")).toBeInTheDocument();
  });

  it("shows a generic error for non-Error rejections", async () => {
    setHash("#tok");
    vi.mocked(resetPassword).mockRejectedValue({});
    render(<ResetPage />);
    typeAndSubmit(
      { "New password": "password1", "Confirm password": "password1" },
      "Set password",
    );
    expect(await screen.findByText("Reset failed")).toBeInTheDocument();
  });
});

describe("verify page", () => {
  it("warns without a token", () => {
    render(<VerifyPage />);
    expect(
      screen.getByText(/No verification token in this link/),
    ).toBeInTheDocument();
    expect(verifyEmail).not.toHaveBeenCalled();
  });

  it("verifies and shows success", async () => {
    setHash("#tok");
    vi.mocked(verifyEmail).mockResolvedValue();
    render(<VerifyPage />);
    expect(await screen.findByText(/Email verified/)).toBeInTheDocument();
    expect(verifyEmail).toHaveBeenCalledWith("tok");
  });

  it("shows the error on failure", async () => {
    setHash("#tok");
    vi.mocked(verifyEmail).mockRejectedValue(new Error("bad token"));
    render(<VerifyPage />);
    expect(await screen.findByText("bad token")).toBeInTheDocument();
  });

  it("shows a generic error for non-Error rejections", async () => {
    setHash("#tok");
    vi.mocked(verifyEmail).mockRejectedValue("x");
    render(<VerifyPage />);
    expect(await screen.findByText("Verification failed")).toBeInTheDocument();
  });
});

describe("account page", () => {
  it("shows not-logged-in without a token", () => {
    render(<AccountPage />);
    expect(screen.getByText("Not logged in")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
  });

  it("loads and shows the user, then logs out", async () => {
    vi.mocked(getToken).mockReturnValue("jwt");
    vi.mocked(currentUser).mockResolvedValue({
      pid: "p",
      name: "Russ",
      email: "e@x.com",
    });
    render(<AccountPage />);
    expect(await screen.findByText("Russ")).toBeInTheDocument();
    expect(screen.getByText("e@x.com")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(clearToken).toHaveBeenCalled();
    expect(await screen.findByText("Not logged in")).toBeInTheDocument();
  });

  it("clears the token when the session is expired", async () => {
    vi.mocked(getToken).mockReturnValue("jwt");
    vi.mocked(currentUser).mockRejectedValue(new Error("401"));
    render(<AccountPage />);
    expect(
      await screen.findByText("Session expired - log in again"),
    ).toBeInTheDocument();
    expect(clearToken).toHaveBeenCalled();
  });

  it("renders logged-out on the server", () => {
    const html = renderToString(<AccountPage />);
    expect(html).toContain("Not logged in");
  });
});
