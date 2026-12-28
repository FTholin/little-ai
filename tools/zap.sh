#!/usr/bin/env bash
# Passive scan of the built game with OWASP ZAP. Any alert fails the scan,
# except those justified in tools/zap-exceptions.tsv.
set -euo pipefail

cd "$(dirname "$0")/.."
image=zaproxy/zap-stable@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c
port=4173

PORT=$port node tools/serve.mjs &
server=$!
trap 'kill "$server"' EXIT
curl --silent --fail --retry 10 --retry-connrefused --retry-delay 1 --output /dev/null "http://localhost:$port/"

docker run --rm --network host --volume "$PWD/tools:/zap/wrk:ro" "$image" \
  zap-baseline.py -t "http://localhost:$port/" -c zap-exceptions.tsv
