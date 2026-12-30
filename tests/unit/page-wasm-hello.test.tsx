import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import WasmDemo from "@/app/apps/wasm-hello/WasmDemo";
import WasmHelloPage from "@/app/apps/wasm-hello/page";

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubWasm(text: string) {
  const memory = { buffer: new ArrayBuffer(64) } as WebAssembly.Memory;
  const bytes = new TextEncoder().encode(text);
  new Uint8Array(memory.buffer).set(bytes);
  vi.stubGlobal("WebAssembly", {
    instantiate: vi.fn(async () => ({
      instance: {
        exports: {
          add: (a: number, b: number) => a + b,
          hello_ptr: () => 0,
          hello_len: () => bytes.length,
          memory,
        },
      },
    })),
  });
}

function stubFetchOk() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    })),
  );
}

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function flush() {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}

describe("WasmDemo", () => {
  it("renders the module string and add() result", async () => {
    stubWasm("hello from rust/wasm");
    stubFetchOk();
    render(<WasmDemo />);
    expect(
      await screen.findByText(/hello from rust\/wasm - add\(20, 22\) = 42/),
    ).toBeInTheDocument();
  });

  it("shows an error when the wasm file is not built", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        arrayBuffer: async () => new ArrayBuffer(0),
      })),
    );
    render(<WasmDemo />);
    expect(
      await screen.findByText(/not built - run npm run build:wasm/),
    ).toBeInTheDocument();
  });

  it("stringifies non-Error failures", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject("kaboom")),
    );
    render(<WasmDemo />);
    expect(await screen.findByText("kaboom")).toBeInTheDocument();
  });

  it("ignores the result after unmount", async () => {
    stubWasm("late");
    const d = deferred<Response>();
    vi.stubGlobal("fetch", vi.fn(async () => d.promise));
    const { unmount } = render(<WasmDemo />);
    unmount();
    d.resolve(
      new Response(new ArrayBuffer(8), { status: 200 }),
    );
    await flush();
    expect(screen.queryByText(/late/)).toBeNull();
  });

  it("ignores failures after unmount", async () => {
    const d = deferred<Response>();
    vi.stubGlobal("fetch", vi.fn(async () => d.promise));
    const { unmount } = render(<WasmDemo />);
    unmount();
    d.reject(new Error("late failure"));
    await flush();
    expect(screen.queryByText(/late failure/)).toBeNull();
  });
});

describe("wasm-hello page", () => {
  it("renders the heading and back link", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        arrayBuffer: async () => new ArrayBuffer(0),
      })),
    );
    render(<WasmHelloPage />);
    expect(
      screen.getByRole("heading", { name: "Rust to WebAssembly" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "<- Home" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
