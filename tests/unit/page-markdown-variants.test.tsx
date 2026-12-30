import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const overrides = vi.hoisted(() => ({
  files: {} as Record<
    string,
    { data: Record<string, unknown>; body: string }
  >,
}));

vi.mock("@/lib/markdown", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/lib/markdown")>();
  return {
    ...mod,
    readMarkdown: (name: string) =>
      overrides.files[name] ?? mod.readMarkdown(name),
  };
});

import Home from "@/app/page";
import LatexTest from "@/app/latex-test/page";

function override(
  name: string,
  data: Record<string, unknown>,
  body = "",
) {
  overrides.files[name] = { data, body };
}

describe("splash page markdown variants", () => {
  it("hides the banner when disabled", () => {
    override("banner.md", { enabled: false, text: "UNDER CONSTRUCTION" });
    render(<Home />);
    expect(screen.queryByText("UNDER CONSTRUCTION")).not.toBeInTheDocument();
    delete overrides.files["banner.md"];
  });

  it("hides the banner when text is missing", () => {
    override("banner.md", { enabled: true });
    render(<Home />);
    expect(screen.queryByText("UNDER CONSTRUCTION")).not.toBeInTheDocument();
    delete overrides.files["banner.md"];
  });

  it("tolerates missing frontmatter everywhere", () => {
    for (const f of ["banner.md", "hero.md", "links.md", "about.md", "highlights.md"]) {
      override(f, {});
    }
    render(<Home />);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("");
    for (const f of ["banner.md", "hero.md", "links.md", "about.md", "highlights.md"]) {
      delete overrides.files[f];
    }
  });
});

describe("latex-test markdown variants", () => {
  it("falls back to the default title", () => {
    override("latex-test.md", {}, "text only");
    render(<LatexTest />);
    expect(
      screen.getByRole("heading", { name: "LaTeX Test" }),
    ).toBeInTheDocument();
    delete overrides.files["latex-test.md"];
  });
});
