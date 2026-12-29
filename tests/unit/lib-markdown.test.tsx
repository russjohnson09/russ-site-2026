import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Markdown, readMarkdown } from "@/lib/markdown";

describe("readMarkdown", () => {
  it("parses frontmatter data and the markdown body", () => {
    const doc = readMarkdown("latex-test.md");
    expect(doc.data.title).toBe("LaTeX Test");
    expect(doc.body).toContain("$$");
  });

  it("returns an empty body for a frontmatter-only file", () => {
    const doc = readMarkdown("links.md");
    expect(doc.body.trim()).toBe("");
    expect(Array.isArray(doc.data.links)).toBe(true);
  });

  it("throws when the file does not exist", () => {
    expect(() => readMarkdown("does-not-exist.md")).toThrow();
  });
});

describe("Markdown", () => {
  it("renders headings and paragraphs", () => {
    render(<Markdown source={"# Title\n\nSome text."} />);
    expect(
      screen.getByRole("heading", { name: "Title" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Some text.")).toBeInTheDocument();
  });

  it("renders inline math through katex", () => {
    const { container } = render(<Markdown source={"$a^2$"} />);
    expect(container.querySelector(".katex")).not.toBeNull();
  });

  it("renders display math through katex", () => {
    const { container } = render(
      <Markdown source={"$$\n\\frac{1}{2}\n$$"} />,
    );
    expect(container.querySelector(".katex-display")).not.toBeNull();
  });

  it("maps internal links to next/link and external links to anchors", () => {
    render(<Markdown source={"[home](/resume) [ext](https://x.com)"} />);
    expect(screen.getByRole("link", { name: "home" })).toHaveAttribute(
      "href",
      "/resume",
    );
    expect(screen.getByRole("link", { name: "ext" })).toHaveAttribute(
      "href",
      "https://x.com",
    );
  });

  it("ignores raw HTML embedded in the markdown", () => {
    const { container } = render(
      <Markdown source={"<script>alert(1)</script>"} />,
    );
    expect(container.querySelector("script")).toBeNull();
  });
});
