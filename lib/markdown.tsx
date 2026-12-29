import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export interface MarkdownFile {
  /** Parsed YAML frontmatter. */
  data: Record<string, unknown>;
  /** Raw markdown body (frontmatter stripped). */
  body: string;
}

/**
 * Reads a markdown file from the top-level `content/` directory.
 * Uses `fs.readFileSync`, which Next.js treats as a predictable value -
 * the page stays fully prerendered and Turbopack reloads on file changes.
 */
export function readMarkdown(fileName: string): MarkdownFile {
  const raw = fs.readFileSync(
    path.join(process.cwd(), "content", fileName),
    "utf-8",
  );
  const { data, content } = matter(raw);
  return { data, body: content };
}

/**
 * Renders a markdown string to React elements (no HTML string injection).
 * Raw HTML embedded in markdown is ignored rather than rendered.
 */
export function Markdown({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          a: ({ href, children }) =>
            href?.startsWith("/") ? (
              <Link href={href}>{children}</Link>
            ) : (
              <a href={href}>{children}</a>
            ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
