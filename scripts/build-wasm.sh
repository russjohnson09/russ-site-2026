#!/usr/bin/env bash
# Compile wasm/hello -> public/wasm/hello.wasm.
# Skips (exit 0) where cargo is unavailable so plain `next build`
# still works in environments without a Rust toolchain.
set -euo pipefail

if ! command -v cargo >/dev/null 2>&1; then
  echo "build-wasm: cargo not found, skipping wasm build"
  exit 0
fi

if ! rustup target list --installed | grep -q '^wasm32-unknown-unknown$'; then
  rustup target add wasm32-unknown-unknown
fi

cargo build \
  --manifest-path wasm/hello/Cargo.toml \
  --target wasm32-unknown-unknown \
  --release

mkdir -p public/wasm
cp wasm/hello/target/wasm32-unknown-unknown/release/wasm_hello.wasm \
  public/wasm/hello.wasm
echo "build-wasm: wrote public/wasm/hello.wasm"
