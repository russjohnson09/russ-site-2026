import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LatexTest from "@/app/latex-test/page";
import Resume from "@/app/resume/page";

describe("latex-test page", () => {
  it("renders the title and rendered math", () => {
    const { container } = render(<LatexTest />);
    expect(
      screen.getByRole("heading", { name: "LaTeX Test" }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll(".katex").length).toBeGreaterThan(0);
    expect(
      container.querySelector(".katex-display"),
    ).not.toBeNull();
  });

  it("links back home", () => {
    render(<LatexTest />);
    expect(screen.getByRole("link", { name: "<- Home" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});

describe("resume page", () => {
  it("renders name, jobs, and skills", () => {
    render(<Resume />);
    expect(
      screen.getByRole("heading", { name: "Russell Johnson" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Senior Software Engineer - Credibly/),
    ).toBeInTheDocument();
    expect(screen.getByText("Kubernetes")).toBeInTheDocument();
  });

  it("has a back-home link and an external resume link", () => {
    render(<Resume />);
    expect(screen.getByRole("link", { name: "<- Home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(
      screen.getByRole("link", { name: /View original Google Doc/ }),
    ).toHaveAttribute("target", "_blank");
  });
});
