#!/bin/bash
# dev.sh — expo start with deterministic teardown.
# Ctrl+C, TERM, or this script exiting takes the whole tree (pnpm → expo →
# Metro) down with it; the port is released either way. The dev chain runs in
# its own process group so this script can kill it without touching its own parent.
perl -e 'setpgrp(0,0); exec @ARGV' pnpm --filter @clean-writer/app start &
CHILD=$!
trap 'kill -- -"$CHILD" 2>/dev/null || true' INT TERM EXIT
wait "$CHILD"
