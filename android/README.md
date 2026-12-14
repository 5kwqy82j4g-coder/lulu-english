# 고양이 체크리스트 (안드로이드 앱)

웹 체크리스트(`checklist/`)를 안드로이드 앱으로 만든 것. 앱이 꺼져 있어도
할 일 알림이 울리고, 어른이 정한 조건(계속 사용, 하루 총 사용, 밤 사용)이 되면
고양이 알림을 띄운다.

- 코드: Kotlin, 화면은 코드로 그림(XML 레이아웃 없음). `logic/` 은 안드로이드와 무관한 계산(단위 시험 있음).
- 사용 시간: '사용 정보 접근' 권한으로 기기 사용 기록을 읽어 계산. 화면이 켜져 있을 때만 1분마다 확인(포그라운드 서비스), 15분마다 지킴이 알람으로 다시 깨움.
- 기록: 기기 안 SharedPreferences 에만 저장. 인터넷 권한 없음.
- 빌드: `main` 에 `android/**` 가 바뀌면 `.github/workflows/cat-android.yml` 이 서명 안 된 APK 를 만든다. 서명은 저장소 밖에서 한다(키를 공개 저장소에 두지 않음).
- 기본 할 일 목록에 아이 이름을 넣지 않는다. 이름은 앱의 어른 설정에서 기기에만 저장한다.

## 소리

알림 소리 3개는 [SFX Kit by Wyzowl](https://www.npmjs.com/package/sfx-brain-kit) (CC0)의
`sting-playful-short`, `notification-success-ding-ding`, `celebration-popper` + `notification-success-sparkle`을
`app/src/main/res/raw/`에 ogg로 넣은 거예요. 앱이 소리를 직접 틀고, 알림 채널은 진동만 써요.

## 어른 설정과 아이 편집

- 할 일 목록, 아이 이름, 도장 진동은 체크리스트의 '할 일 고치기'에서 아이가 바꿔요.
- 어른 설정 버튼은 화면에 없어요. 맨 위 '오늘의 체크리스트' 글자를 3초 꾹 누르면 비밀번호를 물어요.
  비밀번호는 기기 안에 소금 친 SHA-256 해시로만 저장돼요.

## 업데이트

앱은 하루에 한 번쯤 `api.github.com`의 공개 릴리스 `cat-android`를 확인해요. 릴리스 설명에
`versionCode: N`, `versionName: 1.0.N`, `sha256: …`을 적고 `cat-checklist.apk`(서명한 파일)를 올리면,
앱이 파일을 받아 sha256을 확인한 뒤 알림으로 알려 주고, 누르면 기기의 설치 화면이 떠요.
보내는 정보는 이 요청 하나뿐이고 사용 기록은 보내지 않아요.
