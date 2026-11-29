# 작업 규칙

- 앱은 `index.html` 하나에 모두 들어 있다(HTML·CSS·JS). 외부 라이브러리 없음.
- 수정 후 커밋 전에 반드시 `tools/release.sh` 를 실행해 `index.html`·`sw.js`·`version.json` 의 버전을 같은 값으로 올린다. 버전이 바뀌어야 아이 태블릿 앱이 새 버전을 받는다.
- 저장 데이터(localStorage `lulu-progress`, IndexedDB `lulu`)의 형식은 하위 호환을 유지한다. 기존 키를 지우거나 의미를 바꾸지 않는다.
- 화면 문구는 한국어(아이용은 쉬운 말), 영어 콘텐츠는 초등 2학년 수준.
- `main` 에 푸시하면 GitHub Pages 로 배포된다.
- `sw.js` 에 fetch 가로채기(respondWith)를 다시 넣지 않는다. 안드로이드 설치형 앱이 시작 화면에서 멈추는 문제가 있었다.
