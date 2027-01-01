#!/usr/bin/env bash
# 새 버전 번호를 넣어 배포용 파일을 만듭니다. 사용: tools/release.sh
# 화면 파일(index.html·photo.html·game.html·playground.html·classroom.html·camp.html·tower.html·escape.html·rts.html·subidae.html)이 부르는 shared/*.js·camp/*.js·tower/*.js·escape/*.js·rts/*.js·subidae/*.js 주소에도 같은 버전을 붙여, 옛 공용 파일이 캐시에 남지 않게 합니다.
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(TZ=Asia/Seoul date +%Y%m%d-%H%M%S)
sed -i -E "s/const APP_VERSION='[^']*'/const APP_VERSION='$V'/" index.html
for f in index.html photo.html game.html playground.html classroom.html camp.html tower.html escape.html rts.html subidae.html; do
  [ -f "$f" ] && sed -i -E "s#((shared|camp|tower|escape|rts|subidae)/[a-z]+\.js)\?v=[^\"]*\"#\1?v=$V\"#g" "$f"
done
sed -i -E "s/const VERSION='[^']*'/const VERSION='$V'/" sw.js
printf '{"v":"%s"}\n' "$V" > version.json
echo "version $V"
