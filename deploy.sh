#!/usr/bin/env bash

set -euo pipefail

git pull
# Cài bằng pnpm (store dùng chung, tiết kiệm dung lượng); package-lock.json vẫn là nguồn chuẩn
pnpm import && pnpm install --frozen-lockfile --allow-build=esbuild --allow-build=canvas --config.strict-dep-builds=false
npm run build

nginx -t
systemctl reload nginx
