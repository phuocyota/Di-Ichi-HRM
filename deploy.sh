#!/usr/bin/env bash
set -euo pipefail
git pull
if [ -f package-lock.json ]; then
  pnpm import && pnpm install --frozen-lockfile --allow-build=esbuild --allow-build=canvas --config.strict-dep-builds=false
else
  pnpm install --allow-build=esbuild --allow-build=canvas --config.strict-dep-builds=false
fi
npm run build
