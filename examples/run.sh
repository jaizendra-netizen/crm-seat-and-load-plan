#!/bin/sh
# Made-up seat and record counts, for illustration only.
set -e
cd "$(dirname "$0")/.."
bun run src/cli.ts --seats 4 --records 20000 --billing annual
bun run src/cli.ts --seats 12 --records 300000 --billing monthly
