import Link from "next/link";
import WasmDemo from "./WasmDemo";

export default function WasmHello() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <Link
        href="/"
        className="text-sm text-neutral-500 hover:text-foreground dark:hover:text-neutral-300"
      >
        {"<- Home"}
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Rust to WebAssembly</h1>
      <p className="mt-4 text-neutral-600 dark:text-neutral-400">
        The output below comes from a Rust cdylib compiled to
        wasm32-unknown-unknown at build time (scripts/build-wasm.sh). The
        browser fetches the .wasm module, and JavaScript reads the string
        out of the module&apos;s linear memory via exported pointer and
        length functions.
      </p>
      <WasmDemo />
    </main>
  );
}
