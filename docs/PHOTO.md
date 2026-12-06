# 루루 포토 스튜디오 설계서 (`photo.html`)

아이가 좋아하는 "셀카 찍기 → 꾸미기 → 이야기 만들기"를 영어 단어·문장·말하기로 엮는다.
1차(1·2장)를 먼저 만들고, 2차(3·4장)는 나중에 추가한다. **1차 완료** — `photo.html`, 데이터는 `shared/content.js` 의 `BOOKT`·`BOOKTITLE`·`PHOTOSAY`·`DECO`·`FRAMES`·`STKPACK`, 저장소는 `shared/photodb.js`.
**2차 완료** — 사진 미션·오늘의 한 장도 `photo.html` 에 있다. 데이터는 `shared/content.js` 의 `MCOLOR`·`MSHAPE`·`MHOME`·`missionOf`·`dailyMissions`·`DIARYT`·`diaryLine`·`PHOTOLINES2`, 그림일기 저장은 `lulu-photo` DB 버전 2의 `diary` 저장소.

## 목표
- 스티커 하나, 말풍선 하나마다 영어를 듣고 고른다 → 단어·문장을 직접 "써 보는" 경험
- 그림책 녹음으로 **자기 목소리로 영어를 말하고 다시 듣는** 경험 (마이크: GitHub Pages 에서는 사용 가능)
- 공부할수록 스티커·문장이 늘어나 학습 동기와 연결

## 화면 구성
```
포토 스튜디오 홈
 ├─ [사진 찍기 / 사진 고르기] → 꾸미기 화면
 ├─ 내 사진들 (꾸민 사진 목록)
 ├─ [그림책 만들기] → 그림책 편집 → 읽어 주기 / 녹음하기
 └─ 내 책장 (만든 그림책)
(2차) 사진 미션 · 오늘의 한 장
```

## 1장. 영어 스티커로 사진 꾸미기

### 사진 가져오기
- `<input type="file" accept="image/*" capture="user">` 를 기본으로 쓴다(안드로이드에서 가장 안정적, 카메라/갤러리 선택 가능). 
- 받은 사진은 캔버스로 긴 변 1280px 이하로 줄이고 JPEG(품질 0.85)로 저장.
- 패밀리 링크가 크롬의 카메라 권한을 막을 수 있다 → 실패 시 "부모님께 카메라 권한을 허락해 달라고 해요" 안내.

### 꾸미기
- 사진 위에 스티커를 올리고 손가락으로 **끌기·두 손가락 크기/회전**(포인터 이벤트 2개 추적). 한 손가락 대안으로 선택 후 [크게][작게][돌리기][지우기] 버튼도 둔다.
- 스티커 종류:
  1. **단어 스티커**: 배운 단어(`learned()`)의 그림 + 영어 단어 라벨. 붙일 때 루루 목소리로 단어를 읽음(`lulu|word` 클립 이미 있음).
  2. **캐릭터 꾸미기**: 루루 귀 머리띠, 분홍 안경, 왕관, 핍 고양이 귀, 볼터치, 반짝이(SVG로 직접 그림).
  3. **말풍선**: 배운 문장 중 짧은 것(레슨 `speak` 목록 + 아래 템플릿 문장). 붙일 때 그 문장을 읽음.
  4. **액자/배경 테두리**: 6종 정도.
- 스티커 잠금: 오늘까지 진행한 레슨의 단어만 열림. 게임 코인으로 사는 "특별 스티커팩"(GAME.md 상점과 연결).
- 저장 시 원본 사진 + 스티커 목록(JSON)으로 저장하고, 미리보기용 합성 이미지(긴 변 600px)도 함께 저장.
- 저장할 때마다 별/목소리 별은 주지 않는다(남용 방지). 대신 "하루 첫 작품" 에 별 1개 → `state.photo.firstByDay[date]`.

## 2장. 내 영어 그림책

### 만들기
- 꾸민 사진 3~4장을 골라 순서대로 페이지로 만든다. 페이지마다 문장 **빈칸 채우기**:

| 템플릿 | 빈칸 후보 |
|---|---|
| `This is me.` | (고정) |
| `I'm ___.` | happy, sad, sleepy, silly, scared, angry |
| `I like ___.` | cats, dogs, fish, pizza, ice cream, apples, books, music … (복수형/물질명사로 정리한 목록) |
| `I can ___!` | dance, sing, jump, swim, run, read, draw |
| `This is my ___.` | 배운 단어 중 사물(family, mom, dad, bag, hat, …) |
| `Look! A ___!` | 배운 단어 중 셀 수 있는 명사 |
| `The end. Bye-bye!` | (마지막 장 고정) |

- 빈칸 후보는 데이터로 관리(`shared/content.js` 에 `BOOKT` 추가). 문장 전체를 미리 녹음 음성으로 만든다(조합 수 수백 개 → 생성 10~20분). 
- 제목: "My Book" + 날짜, 또는 `___'s Book` 대신 `My Happy Book` 처럼 템플릿에서 고름(이름 녹음 안 함).

### 읽기·녹음
- [루루가 읽어 줘요]: 페이지를 넘기며 문장 음성 재생 + 한국어 자막.
- [내가 읽어요]: 페이지마다 녹음 버튼 → `MediaRecorder`(audio/webm;codecs=opus, 안 되면 기본값)로 녹음, 최대 10초. 다시 듣기/다시 녹음.
  - 페이지 녹음 1개마다 목소리 별 +1 (그 책·그 페이지 처음 한 번만).
  - 마이크 권한 실패 시 "말했어요!" 버튼으로 대체(기존 방식).
- [내 목소리로 듣기]: 녹음한 목소리로 책 전체 재생.

### 내 책장
- 만든 책 표지 목록. 부모님 메뉴(잠금 뒤)에서 [이미지로 저장](페이지들을 세로로 이어 붙인 PNG, `<a download>`), [지우기].
- 가장 최근 책 표지가 **루루의 방 액자**에 걸림(`index.html` 방 장면에 작은 액자 그림 추가, 클릭 시 포토 스튜디오 열기).

## 3장. (2차) 사진 미션 — 집 안 영어 보물찾기
- 루루: "Find something red!", "Take a picture of a cup!" 같은 미션. 미션 단어는 그날 레슨 단어 + 색깔·모양.
- 찍으면 단어 스티커가 자동으로 붙고 별 +1 (하루 3개까지). 정답 판정은 하지 않는다(아이를 믿음).
- 새 음성: `Find something ___!`, `Take a picture of a ___!`, `Great job! You found ___!` 등.
- **구현**: 하루 미션 3개 = 색깔 1(`Find something red!`) · 모양 1(`Find a circle!`) · 물건 1(`Take a picture of a cup!`). 날짜로 정해져 하루 동안 같다(`dailyMissions(날짜, 레슨)`). 물건은 그날 레슨 단어 중 집에서 찾을 수 있는 것(`MHOME`), 없으면 지금까지 배운 것.
- 찍기(뒤 카메라)·고르기 → 단어 스티커가 오른쪽 아래에 붙은 사진이 바로 [내 사진들]에 저장 → 성공 화면(`Great job! You found something red!`) → [더 꾸미기]로 꾸미기 화면(저장 후 미션 화면으로 돌아옴).
- 3개를 다 하면 "하나 더" 미션(별 없음, [다른 미션]으로 바꾸기). 사진에는 `mission: 미션 id` 가 붙는다.
- 기록: `state.photo.mission = {날짜: [미션 id …(3개까지)]}` (id: `c:red`, `s:circle`, `o:cup`).

## 4장. (2차) 오늘의 한 장 — 영어 그림일기
- 하루 한 장: 사진 + 문장 한 줄(`Today I'm ___.`, `Today I ___.` 템플릿) + 원하면 녹음.
- 달력 형태로 모아 보기.
- **구현**: [오늘의 한 장 쓰기] → 사진 찍기/고르기/내 사진에서 고르기 → 문장 틀(`Today I'm ___.` 8개, `Today I ___.` 15개, 과거형 짧은 구) → [일기 완성!]. 쓴 날 별 +1(`state.photo.diary = {날짜: true}`).
- 보기 화면: 루루가 읽어 줘요 / 내가 읽어요(녹음 10초, 날짜마다 처음 한 번 목소리 별 +1, `voiced` 키 `diary날짜_0`) / 내 목소리로 듣기 / 오늘 것만 [고치기](문장이 바뀌면 녹음은 지움).
- 달력: 달 넘기기, 쓴 날은 사진이 칸에 보이고 누르면 다시 보기. 부모님 메뉴에서 일기 지우기, 일기에 쓴 사진은 일기를 먼저 지워야 지울 수 있음.
- IndexedDB `lulu-photo` 버전 2: `diary` 저장소 `{id: 날짜, created, photoId, tpl, slot, rec: Blob|null}`.
- `photo.html#mission`, `photo.html#diary` 로 바로 열 수 있다.

## 데이터 저장
- **사진·녹음은 태블릿 안에만**: IndexedDB `lulu-photo`(별도 DB). 저장소/서버로 보내지 않는다.
  - `photos`: `{id, created, w, h, jpeg: Blob, thumb: Blob, stickers:[{kind, key, x, y, s, r}]}` (좌표는 0~1 비율)
  - `books`: `{id, created, title, pages:[{photoId, tpl, slot}], rec:{[pageIndex]: Blob}}`
- `lulu-progress`(state) 에는 가벼운 기록만: `state.photo = {firstByDay:{date:true}, books:n, voiced:{bookId_page:true}}` → `clean`·`merge`·백업 코드에 반영.
- 백업 코드에는 사진이 들어가지 않는다 → 부모님 메뉴 안내 문구 추가.
- 저장 공간: 사진 200장(약 60MB) 넘으면 오래된 것부터 지우라는 안내.

## 개인정보
- 사진·목소리는 기기 밖으로 나가지 않는다. 외부 라이브러리·CDN 없이 구현.
- 이미지 저장(내보내기)은 부모님 메뉴에서만.

## 확인 목록
- 사진 가져오기(파일 선택으로 테스트 이미지 주입), 스티커 끌기/크기/회전/지우기, 저장 후 다시 열기
- 그림책 만들기 → 루루가 읽기(녹음 클립 재생, 기기 음성 대체 0건) → 녹음(Playwright `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream`)
- 체험 모드에서 저장 안 됨, 태블릿·휴대폰 화면 크기
