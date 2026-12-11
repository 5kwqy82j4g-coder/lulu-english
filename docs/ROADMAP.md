# 다음 작업 순서

새 세션에서 하나씩 진행한다. 각 세션은 이 파일과 해당 설계서, `CLAUDE.md` 를 먼저 읽는다.

| 순서 | 작업 | 설계서 | 결과물 |
|---|---|---|---|
| 0 ✅ | 공용 파일 분리 (1번 세션 시작 때 함께) | 아래 "0단계" | `shared/content.js`, `shared/chars.js`, `shared/voice.js`, `shared/state.js` |
| 1 ✅ | 루루 포토 스튜디오 1차: 사진 꾸미기 + 내 영어 그림책 | `docs/PHOTO.md` 1~2장 | `photo.html`, `shared/photodb.js` |
| 2 ✅ | 루루의 무한 계단 + 게임 티켓 | `docs/GAME.md` | `game.html` |
| 3 ✅ | 포토 스튜디오 2차: 사진 미션, 오늘의 한 장 | `docs/PHOTO.md` 3~4장 | `photo.html` 확장 |

## 0단계: 공용 파일 분리

지금은 앱 전체가 `index.html` 한 파일에 있다. 게임과 포토 스튜디오가 같은 단어·캐릭터·음성·기록을 쓰도록, 첫 세션 시작 때 공용 부분을 파일로 나눈다.

- `shared/content.js`: `WD`(단어: [끝소리, 그림, 뜻]), `LS`(40개 레슨), `PK`(주제 단어 팩), `mkLesson`, `mkReview`, `lessonForDay`, `learned`, `ICON`(그린 단어 그림 16개), `icon()`, `ROOM`, `IT`, `ITSAY`, `ACTS`, `TOG` 등 데이터와 순수 함수
- `shared/chars.js`: `face`, `chr`(루루·보보·핍), `girl`(나), `meLook`, `MEGL`·`MEOUT`·`MEHAIR`
- `shared/voice.js`: 녹음 음성 재생(`CLIPS`, `playClip`, `say`, `sayMany`, `hush`, `quiet`, 기기 음성 대체 `web`), 효과음 `chime`, 오디오 컨텍스트 `ac`
- `shared/state.js`: `lulu-progress` 읽기/쓰기, `clean`, `merge`, `save`(localStorage + IndexedDB `lulu` 이중 저장), 체험 모드(`sessionStorage lulu-test`)면 저장 안 함, `KID`(아이 이름, `lulu-name`)
- 각 파일은 `<script src="shared/…js"></script>` 로 불러온다(모듈 아님, 전역 함수 유지 — 기존 코드와 호환).
- 분리 후 `index.html` 의 기존 기능이 그대로 동작하는지 브라우저로 확인한다(레슨 7개 활동, 루루의 방, 부모님 메뉴, 체험 모드, 백업/복원).
- `tools/audio/extract.js` 가 문장을 `index.html` 에서 뽑으므로, 분리 후 `shared/*.js` 도 읽도록 고친다.
- `CLAUDE.md` 의 "앱은 index.html 하나" 규칙을 "공용은 shared/, 화면은 index.html·photo.html·game.html" 로 바꾼다.

## 0·1단계에서 정해진 것 (다음 세션 참고)
- 화면 스크립트는 `{ … }` 블록 안에 두고, 공용 값은 shared 의 전역(`state`, `save`, `say`, `hush`, `chime`, `TEST`, `TODAY`, `KID` 등)을 쓴다.
- 배경 음악이 있는 화면은 `duckHook=on=>…` 로 말할 때 음악을 줄인다(`shared/voice.js`).
- IndexedDB 되살리기는 `stateReady.then(바뀜=>…)` 로 받아 화면을 다시 그린다.
- 별: 화면별 별은 `state` 새 키로 세고 `index.html` 의 `total()` 에 더한다(사진 별은 `photoStars()`). 목소리 별은 `addVoiceRaw(n)`.
- 새 문장 음성은 `tools/audio/extract.js` 에 추가(데이터는 `shared/content.js`) → `gen.py` 로 없는 것만 생성.
- Playwright 확인은 `https://` 가짜 주소로 파일을 돌려주는 방식이 편하다(마이크는 보안 출처에서만 열림).

## 2단계에서 정해진 것 (다음 세션 참고)
- 배경 음악 엔진은 `shared/music.js` 로 옮겼다(`index.html`·`game.html`). 곡은 `SONGS`(home·sing·game), `musSong(이름)` 으로 바꾼다.
- 게임 데이터는 `state.game`(`cleanGame`·`merge`·`code()` 반영). 티켓은 `gameInfo()` 로 계산(저장 안 함). 설정 `settings.maxPlays` 는 0/3/6/9/99(무제한).
- 의상은 `shared/content.js` 의 `OUTFIT`, 그림은 `shared/chars.js` 의 `wearSvg`. `chr('me'|'lulu')` 가 장착 의상을 자동으로 함께 그린다(방·포토·게임 공통).
- 보스 계단 의상 조각 3개 → 아직 없는 가장 싼 의상 1개(`state.game.pieces`).

## 3단계에서 정해진 것 (다음 세션 참고)
- 포토 스튜디오 별 = 하루 첫 작품 + 사진 미션(하루 3개까지) + 그림일기 쓴 날 (`photoStars()`, `index.html` 의 `total()` 에 이미 더해짐).
- 녹음은 `photo.html` 의 `recStart(버튼, 안내id, 실패시, 끝나면(blob))` 하나로 그림책·그림일기가 같이 쓴다. 목소리 별은 `giveVoice(키)`.
- 꾸미기 화면은 `openEditor(사진, 새것?, 돌아갈 화면)` — 저장·나가기 후 돌아갈 화면을 정할 수 있다.
- `lulu-photo` DB 는 버전 2(`diary` 저장소 추가). 저장소를 더 만들면 버전을 올리고 `onupgradeneeded` 에 없을 때만 만든다.

## 집 넓히기 (나중에: 화장실·부엌 등)

루루의 방(`ROOM`)과 내 방(`MROOM`)은 방 이동 버튼으로 오간다. 새 방을 더할 때는 내 방과 같은 방식으로:
- `shared/content.js` 의 `/*ROOMFUN*/` 안에 물건 목록·그림·기본 위치·`ITACT` 대사, `ROOMGO` 에 떠날 때·도착할 때 대사를 넣는다.
- 기록은 새 키(예: `bathroom`)로 `clean`·`merge`·`code()` 에 추가. `index.html` 의 `roomScene`·`actRoom` 에서 `RL.room` 으로 나눈다.
- `tools/audio/extract.js` 에 새 대사를 넣고 음성을 다시 만든다.

## 루루의 놀이터 (`playground.html`, 완료)

미끄럼틀·그네(2개)·시소·모래놀이터. 놀이기구를 누르면 고른 친구가 걸어가서 타고 영어로 말하고, 보보가 설명한다. 둘이 같이 하는 것: 시소, 차례대로 미끄럼틀(My turn! / Your turn!), 같이 그네. 단어 보기(이름표 → 핍), 핍의 명령 놀이(6문제).
- 대사·단어·명령은 `shared/content.js` 의 `PGSAY`·`PGWORDS`·`PGCMD`. 놀이기구 동작은 `playground.html` 의 `DO` 에 하나씩 async 함수로.
- 기록은 저장하지 않는다(별·티켓 없음). 새 놀이기구를 더하면 그림 함수 + `DO` 항목 + 대사 + 음성.

## 루루의 교실 (`classroom.html`, 완료)

부엉이 선생님(owl, 목소리 af_sarah)과 반 친구들(보보·핍·코코 강아지 am_michael×1.25·모모 판다 af_sky×1.2·루루·나). 수업 = 아침 인사 → 출석(마지막에 아이가 🙋 Here!) → 퀴즈 6문제 → 칭찬 도장.
- 퀴즈 종류: 그림 보고 단어 고르기(What is this?), 듣고 그림 찾기(선생님이 단어를 말함), 첫 글자 고르기, 보보 말이 맞을까?(⭕❌, 틀리면 보보 도와주기). 단어는 오늘까지 배운 것만(게임과 같은 `wordsUpTo`).
- 대사는 `shared/content.js` 의 `CLS`, 새 캐릭터 그림은 `shared/chars.js` 의 `chrClass`. 선생님 음성은 모든 단어(`owl|단어`)를 미리 만들어 둠 — 단어를 더하면 같이 만든다.
- 기록: `state.school = {n: 도장 총수, d: 마지막 날짜, c: 그날 받은 수}` — 하루 3개까지.

## 공통 규칙 (세 작업 모두)

- 기록 형식은 하위 호환: 새 데이터는 `state` 에 새 키로만 추가하고 `clean`(검증)·`merge`(합치기)·백업 코드(`code()`)에 반영한다.
- 아이 이름은 코드·음성에 넣지 않는다(공개 저장소). 화면 표시는 `KID` 로.
- 영어 음성은 `tools/audio/README.md` 대로 Kokoro 로 미리 만든다. 캐릭터 목소리: 루루 af_heart×1.12, 보보 am_puck, 핍 af_kore×1.22, 나 af_bella×1.16. 아이용으로 천천히.
- 한국어는 자막(소리 없음).
- 메인 화면(`index.html`)에 새 화면으로 가는 큰 버튼을 추가한다. 화면 간 이동은 일반 링크(같은 출처라 기록 공유).
- 커밋 전 `tools/release.sh`. 서비스 워커는 쓰지 않는다.
- 부모님 체험 모드(`sessionStorage lulu-test`)에서는 모든 기능이 열리고 저장하지 않는다. 새 화면도 이를 따른다.
- 확인은 Playwright(크롬)로 태블릿 크기(820×1180)와 휴대폰 크기(390×844) 둘 다.
