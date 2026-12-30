"use client";

import { useEffect, useState } from "react";

interface WasmExports {
  add: (a: number, b: number) => number;
  hello_ptr: () => number;
  hello_len: () => number;
  memory: WebAssembly.Memory;
}

export default function WasmDemo() {
  const [output, setOutput] = useState("loading wasm...");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/wasm/hello.wasm");
        // Consume the body before checking status - an abandoned body
        // keeps the request in-flight and hangs networkidle/keepalive.
        const bytes = await res.arrayBuffer();
        if (!res.ok) {
          throw new Error("hello.wasm not built - run npm run build:wasm");
        }
        const { instance } = await WebAssembly.instantiate(bytes);
        const { add, hello_ptr, hello_len, memory } =
          instance.exports as unknown as WasmExports;
        const text = new TextDecoder().decode(
          new Uint8Array(memory.buffer, hello_ptr(), hello_len()),
        );
        if (!cancelled) {
          setOutput(`${text} - add(20, 22) = ${add(20, 22)}`);
        }
      } catch (e) {
        if (!cancelled) {
          setOutput(e instanceof Error ? e.message : String(e));
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <p className="mt-6 rounded border border-neutral-300 p-4 font-mono text-sm dark:border-neutral-700">
      {output}
    </p>
  );
}
