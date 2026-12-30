import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("splash page", () => {
  it("renders the under-construction banner", () => {
    render(<Home />);
    expect(screen.getByText("UNDER CONSTRUCTION")).toBeInTheDocument();
  });

  it("renders the hero from markdown", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { name: "Russell Johnson" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Senior Software Engineer")).toBeInTheDocument();
    expect(screen.getByText("Farmington Hills, MI")).toBeInTheDocument();
  });

  it("renders nav links", () => {
    render(<Home />);
    expect(
      screen.getByRole("link", { name: "Resume" }),
    ).toHaveAttribute("href", "/resume");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("renders CTA links: internal, external, and mailto", () => {
    render(<Home />);
    expect(
      screen.getByRole("link", { name: "View Resume" }),
    ).toHaveAttribute("href", "/resume");

    const linkedIn = screen.getByRole("link", { name: "LinkedIn" });
    expect(linkedIn).toHaveAttribute("target", "_blank");
    expect(linkedIn).toHaveAttribute("rel", "noopener noreferrer");

    const email = screen.getByRole("link", { name: "Email" });
    expect(email).toHaveAttribute("href", "mailto:russjohnson09@gmail.com");
    expect(email).not.toHaveAttribute("target");
  });

  it("renders the about section", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { name: "About" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/B\.A\. in Mathematics/),
    ).toBeInTheDocument();
  });

  it("renders the highlight cards", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { name: "What I Do" }),
    ).toBeInTheDocument();
    for (const title of ["APIs & Integrations", "Infrastructure", "Frontend"]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
  });

  it("renders the footer", () => {
    render(<Home />);
    expect(screen.getByText(/\(c\) 2026 Russell Johnson/)).toBeInTheDocument();
  });
});
