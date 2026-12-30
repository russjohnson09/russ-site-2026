#!/usr/bin/env bash
set -euo pipefail

docker build -f Dockerfile.test -t russ-site-visual .
docker run --rm -v "$PWD/tests:/work/tests" russ-site-visual "$@"
