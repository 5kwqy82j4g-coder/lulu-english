#!/usr/bin/env bash
# 새 버전 번호를 넣어 배포용 파일을 만듭니다. 사용: tools/release.sh
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(TZ=Asia/Seoul date +%Y%m%d-%H%M%S)
sed -i -E "s/const APP_VERSION='[^']*'/const APP_VERSION='$V'/" index.html
sed -i -E "s/const VERSION='[^']*'/const VERSION='$V'/" sw.js
printf '{"v":"%s"}\n' "$V" > version.json
echo "version $V"
