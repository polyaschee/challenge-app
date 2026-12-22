#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/Applications/ChatGPT.app/Contents/Resources:$PATH"
if ! curl -fsS http://127.0.0.1:4789/status >/dev/null 2>&1; then
  node server.mjs &
  server=$!
  trap 'kill "$server" 2>/dev/null' EXIT
  sleep 1
fi
open http://127.0.0.1:4789/
if [[ -n "$server" ]]; then wait "$server"; fi
