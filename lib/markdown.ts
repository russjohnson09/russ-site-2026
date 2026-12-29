import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import markedKatex from "marked-katex-extension";

marked.use(markedKatex({ throwOnError: false, nonStandard: true }));

const CONTENT_DIR = path.join(process.cwd(), "content");

export interface MarkdownFile {
  /** Parsed YAML frontmatter. */
  data: Record<string, unknown>;
  /** Markdown body rendered to HTML. */
  html: string;
}

/**
 * Reads a markdown file from the top-level `content/` directory.
 * Uses `fs.readFileSync`, which Next.js treats as a predictable value -
 * the page stays fully prerendered and Turbopack reloads on file changes.
 */
export function readMarkdown(fileName: string): MarkdownFile {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, fileName), "utf-8");
  const { data, content } = matter(raw);
  return { data, html: marked.parse(content, { async: false }) };
}
