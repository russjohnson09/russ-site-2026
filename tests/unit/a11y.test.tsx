import { render } from "@testing-library/react";
import { describe, it, vi } from "vitest";
import { expectNoA11yViolations } from "../helpers";
import Home from "@/app/page";
import LatexTest from "@/app/latex-test/page";
import Resume from "@/app/resume/page";
import LoginPage from "@/app/login/page";
import WasmHelloPage from "@/app/apps/wasm-hello/page";
import { AuthCard, Field, Message } from "@/app/auth/ui";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {} }),
}));
vi.mock("@/lib/api", () => ({
  login: () => Promise.resolve({}),
  saveToken: () => {},
  tokenFromHash: (h: string) => h,
}));

describe("accessibility", () => {
  it("splash page has no violations", async () => {
    const { container } = render(<Home />);
    await expectNoA11yViolations(container);
  });

  it("latex-test page has no violations", async () => {
    const { container } = render(<LatexTest />);
    await expectNoA11yViolations(container);
  });

  it("resume page has no violations", async () => {
    const { container } = render(<Resume />);
    await expectNoA11yViolations(container);
  });

  it("login page has no violations", async () => {
    const { container } = render(<LoginPage />);
    await expectNoA11yViolations(container);
  });

  it("wasm-hello page has no violations", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        arrayBuffer: async () => new ArrayBuffer(0),
      })),
    );
    const { container } = render(<WasmHelloPage />);
    await expectNoA11yViolations(container);
  });

  it("auth primitives have no violations", async () => {
    const { container } = render(
      <AuthCard title="T">
        <Field label="Email">
          <input type="email" />
        </Field>
        <Message kind="error" text="err" />
      </AuthCard>,
    );
    await expectNoA11yViolations(container);
  });
});
