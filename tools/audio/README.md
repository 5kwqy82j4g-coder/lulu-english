# 음성 파일 만들기

앱의 영어 음성은 Kokoro(오픈 모델, Apache-2.0)로 미리 만든 mp3 입니다.
- 루루: af_heart(음높이 ×1.12), 보보: am_puck, 핍: af_kore(음높이 ×1.22), 나(아이 캐릭터): af_bella(음높이 ×1.16)
- 속도: 짧은 단어 0.78, 문장 0.85 (아이용으로 천천히)

콘텐츠(단어·이야기·문구)를 바꾸면 다시 만듭니다.

```bash
pip install kokoro-onnx soundfile
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
node tools/audio/extract.js index.html lines.json   # 앱에서 말하는 문장 전체 추출
python3 tools/audio/gen.py audio                     # 없는 파일만 새로 만들고 audio/index.json 갱신
```
(gen.py 는 모델 파일과 lines.json 이 현재 폴더에 있다고 가정합니다.)
