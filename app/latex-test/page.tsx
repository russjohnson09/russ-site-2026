import Link from "next/link";
import { readMarkdown } from "@/lib/markdown";

export default function LatexTest() {
  const doc = readMarkdown("latex-test.md");

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <Link
        href="/"
        className="text-sm text-neutral-500 hover:text-foreground dark:hover:text-neutral-300"
      >
        {"<- Home"}
      </Link>
      <h1 className="mt-4 text-3xl font-bold">
        {String(doc.data.title ?? "LaTeX Test")}
      </h1>
      <div
        className="prose prose-neutral mt-6 max-w-none dark:prose-invert"
        dangerouslySetInnerHTML={{ __html: doc.html }}
      />
    </main>
  );
}
