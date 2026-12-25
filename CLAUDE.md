# 작업 규칙

- 공용은 `shared/`, 화면은 `index.html`·`photo.html`·`game.html`·`playground.html`·`classroom.html`. 외부 라이브러리 없음.
  - `camp.html`(+`camp/`)은 앱과 별개인 두 기기 협동 게임(`docs/CAMP.md`). `lulu-progress` 는 읽기만 하고 기록은 `lulu-camp` 에 둔다.
  - `tower.html`(+`tower/`)은 앱과 별개인 두 기기 협동 낮·밤 마당 지키기(`docs/TOWER.md`). 연결은 `camp/net.js` 를 함께 쓰고 `NET_ROOT` 로 방 번호 공간을 나눈다. 기록은 `lulu-tower` 에만 둔다(캐릭터 꾸미기 때문에 `lulu-progress` 는 읽기만).
  - `escape.html`(+`escape/`)은 앱과 별개인 두 기기 협동 방탈출 냥냥 콤비(`docs/ESCAPE.md`). 연결은 `camp/net.js` 를 함께 쓰고 `NET_ROOT='luluescape/v1/'`. 기록은 `lulu-escape` 에만 둔다. 퍼즐 규칙은 `escape/puz.js`(순수 함수, `node tools/escape-test.js` 로 시험).
  - `rts.html`(+`rts/`)은 앱과 별개인 두 기기 협동 전략 게임 냥냥 기지 대작전(`docs/RTS.md`). 연결은 `camp/net.js` 를 함께 쓰고 `NET_ROOT='lulurts/v1/'`. 기록은 `lulu-rts` 에만 둔다. 규칙은 `rts/sim.js`(진행 태블릿이 돌리는 시뮬레이션), 문제는 `rts/quiz.js`(초등 3학년).
  - `shared/content.js`(단어·레슨·그림·방 데이터와 순수 함수), `shared/chars.js`(캐릭터 그림), `shared/voice.js`(음성·효과음), `shared/music.js`(배경 음악 엔진, index·game), `shared/state.js`(기록 `lulu-progress`, 백업 코드, 아이 이름).
  - 모듈이 아닌 일반 `<script src="shared/…js?v=버전">` 로 부르고 함수·값은 전역이다. 순서: content → chars → voice → (music) → state → 화면 스크립트.
- 수정 후 커밋 전에 반드시 `tools/release.sh` 를 실행해 `index.html`·`sw.js`·`version.json` 의 버전과 화면 파일의 `shared/*.js?v=` 를 같은 값으로 올린다. 버전이 바뀌어야 아이 태블릿 앱이 새 버전을 받는다.
- 저장 데이터(localStorage `lulu-progress`, IndexedDB `lulu`)의 형식은 하위 호환을 유지한다. 기존 키를 지우거나 의미를 바꾸지 않는다.
- 화면 문구는 한국어(아이용은 쉬운 말), 영어 콘텐츠는 초등 2학년 수준.
- `main` 에 푸시하면 GitHub Pages 로 배포된다.
- `checklist/`(고양이 체크리스트)는 Lulu 와 별개 화면이다. 자기 폴더 범위의 `checklist/sw.js`(최신 파일 우선, 알림 클릭)만 쓰고, Lulu `index.html` 의 서비스 워커 해제는 `/checklist/` 범위를 건너뛴다. 기록은 localStorage `cat-checklist-v1`.
- `chaeknyang/`(책냥이 독서 기록)은 Lulu 와 별개인 독서 기록 앱이다. 자기 폴더 범위의 `chaeknyang/sw.js`(최신 파일 우선)만 쓰고, Lulu `index.html` 의 서비스 워커 해제는 `/chaeknyang/` 범위도 건너뛴다. 기록은 localStorage `chaeknyang-v1`, 사진·녹음은 IndexedDB `chaeknyang`. 아이 이름은 코드에 넣지 않는다(부모 메뉴에서 설정).
- `yeonpil/`(연필 삼총사, 연필 잡기 교정)은 Lulu 와 별개인 앱이다. 자기 폴더 범위의 `yeonpil/sw.js`(최신 파일 우선)만 쓰고, Lulu `index.html` 의 서비스 워커 해제는 `/yeonpil/` 범위도 건너뛴다. 기록은 localStorage `yeonpil-v1`. 거울 화면은 카메라를 화면에 비추기만 하고 저장·전송하지 않는다. 아이 이름은 코드에 넣지 않는다(부모 메뉴에서 설정).
- `sseuksseuk/`(쓱쓱 영어 미술관, 그림 따라 그리기+영어)은 Lulu 와 별개인 앱이다. 자기 폴더 범위의 `sseuksseuk/sw.js`(최신 파일 우선)만 쓰고, Lulu `index.html` 의 서비스 워커 해제는 `/sseuksseuk/` 범위도 건너뛴다. 기록은 localStorage `sseuksseuk-v1`, 그림·녹음은 IndexedDB `sseuksseuk`. 아이 이름은 코드에 넣지 않는다(부모 메뉴에서 설정).
- 서비스 워커를 다시 등록하지 않는다. `sw.js` 는 예전 기기 정리용(스스로 해제)이다. 안드로이드 설치형 앱이 두 번째 실행부터 시작 화면에서 멈추는 문제가 있었다.
- 영어 음성은 `audio/` 의 미리 만든 mp3(목록 `audio/index.json`, 키 `캐릭터|문장`)를 먼저 재생하고, 없으면 기기 음성으로 대체한다. 단어·이야기·문구를 바꾸면 `tools/audio/README.md` 대로 음성을 다시 만든다.
- 다음 작업(포토 스튜디오, 무한 계단 게임)은 `docs/ROADMAP.md` 순서와 `docs/PHOTO.md`·`docs/GAME.md` 설계서를 따른다.
