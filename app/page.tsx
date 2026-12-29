import Link from "next/link";
import { readMarkdown } from "@/lib/markdown";

interface LinkItem {
  label: string;
  href: string;
  primary?: boolean;
}

interface HighlightItem {
  title: string;
  body: string;
}

function CtaLink({ link }: { link: LinkItem }) {
  const className = link.primary
    ? "rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:opacity-80"
    : "rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-medium transition hover:border-foreground dark:border-neutral-700";
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className={className}>
        {link.label}
      </Link>
    );
  }
  return (
    <a
      href={link.href}
      className={className}
      {...(link.href.startsWith("http")
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {link.label}
    </a>
  );
}

export default function Home() {
  const banner = readMarkdown("banner.md");
  const bannerText =
    banner.data.enabled === false ? "" : String(banner.data.text ?? "");
  const hero = readMarkdown("hero.md");
  const { name, role, location } = hero.data as {
    name?: string;
    role?: string;
    location?: string;
  };
  const links = (readMarkdown("links.md").data.links ?? []) as LinkItem[];
  const about = readMarkdown("about.md");
  const highlights = readMarkdown("highlights.md");
  const highlightItems = (highlights.data.items ?? []) as HighlightItem[];

  return (
    <>
      {bannerText && (
        <div className="border-b border-amber-500/40 bg-amber-300 text-center dark:bg-amber-500/15">
          <p className="py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-amber-950 dark:text-amber-300">
            {bannerText}
          </p>
        </div>
      )}
      <main className="mx-auto w-full max-w-4xl px-6">
        <header className="flex items-center justify-between py-6 text-sm">
          <span className="font-semibold tracking-tight">{name}</span>
          <nav className="flex items-center gap-6 text-neutral-600 dark:text-neutral-400">
            <Link href="/resume" className="transition hover:text-foreground">
              Resume
            </Link>
            <Link href="/login" className="transition hover:text-foreground">
              Sign in
            </Link>
          </nav>
        </header>

        <section className="flex min-h-[70svh] flex-col justify-center py-16">
          <p className="font-mono text-sm uppercase tracking-widest text-neutral-500">
            {location}
          </p>
          <h1 className="mt-4 text-5xl font-bold tracking-tight sm:text-7xl">
            {name}
          </h1>
          <p className="mt-3 text-xl font-medium text-blue-600 sm:text-2xl dark:text-blue-400">
            {role}
          </p>
          <div
            className="prose prose-neutral mt-6 max-w-xl text-lg dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: hero.html }}
          />
          <div className="mt-10 flex flex-wrap gap-3">
            {links.map((link) => (
              <CtaLink key={link.href} link={link} />
            ))}
          </div>
        </section>

        <section className="border-t border-neutral-200 py-16 dark:border-neutral-800">
          <h2 className="text-2xl font-semibold tracking-tight">
            {String(about.data.title ?? "")}
          </h2>
          <div
            className="prose prose-neutral mt-4 max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: about.html }}
          />
        </section>

        <section className="border-t border-neutral-200 py-16 dark:border-neutral-800">
          <h2 className="text-2xl font-semibold tracking-tight">
            {String(highlights.data.title ?? "")}
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {highlightItems.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-neutral-200 p-6 dark:border-neutral-800"
              >
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-neutral-200 py-8 text-sm text-neutral-500 dark:border-neutral-800">
          (c) 2026 {name}
        </footer>
      </main>
    </>
  );
}
