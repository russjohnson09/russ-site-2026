# Rust to WebAssembly

`/apps/wasm-hello` renders output from a Rust library compiled to
`wasm32-unknown-unknown`.

## Layout

- `wasm/hello/` - cargo project (`crate-type = ["cdylib"]`). Exports
  plain functions (`add`) plus `hello_ptr`/`hello_len` so the host can
  read a string out of the module's linear memory. No wasm-bindgen -
  raw `extern "C"` exports keep the toolchain minimal.
- `scripts/build-wasm.sh` - compiles to
  `wasm/hello/target/.../release/wasm_hello.wasm` and copies it to
  `public/wasm/hello.wasm`. Auto-installs the rustup target; exits 0
  with a warning when `cargo` is unavailable.
- `public/wasm/` and `wasm/**/target/` are gitignored build output.
- `app/apps/wasm-hello/WasmDemo.tsx` - fetches `/wasm/hello.wasm`,
  instantiates it, decodes the string from `memory.buffer`. Shows an
  error message when the module was not built.

## Build wiring

`prebuild` in `package.json` runs `build:wasm` before every
`next build`:

- `vercel build` in the deploy/preview workflows invokes
  `npm run build`, so GitHub's ubuntu runner (Rust preinstalled)
  produces the .wasm before the deploy artifact is assembled. No
  workflow changes needed.
- `Dockerfile.test` (visual tests) has no cargo -> the script skips,
  `hello.wasm` 404s, and the page renders its error state. The
  `-linux.png` baselines for this page therefore capture the error
  state; local `-win32.png` baselines capture the live state.
- Local dev: `npm run build:wasm` once, or `npm run build`. `npm run
  dev` does not build wasm.

## When to switch to wasm-bindgen

The raw ptr+len ABI only suits flat data (strings, numbers). For
structs, closures, or JS<->Rust calls beyond trivial exports, switch
to `wasm-bindgen` + `wasm-pack build --target web` and import the
generated `pkg/` module instead of hand-marshalling memory.
