> [English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

# 언어 현상 기록 — 세로형 한 글자씩 영상

명령 하나로 1080x1920 세로 영상 한 편을 만듭니다. 검은 배경 + 한 글자씩 등장 + 가장자리 내레이션 + 상단 오류 유형/번호 + 진행 표시줄 + 워터마크.
python 없음, 시스템 ffmpeg 없음. 모든 의존성은 npm으로 받습니다.

## 영상 한 편

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

27초짜리 영상은 약 6초에 렌더링됩니다.

## 입력 형식

```json
{
  "index": 1,
  "errorType": "偷换概念",
  "voice": "zh-CN-YunxiNeural",
  "rate": "-5%",
  "segments": [
    { "role": "hook",       "text": "引子，一句话" },
    { "role": "quote",      "text": "「要拆的那句原话」" },
    { "role": "analysis",   "text": "这是什么错误" },
    { "role": "generalize", "text": "这一类说法的共同结构" },
    { "role": "closer",     "text": "收尾，越短越好" }
  ]
}
```

`role`이 글자 크기·색·줄 간격을 결정합니다(`src/make.mjs`의 `STYLE` 표 참고). 구간 길이는 글자 수에 따라 자동으로 배분됩니다.
주의: JSON에는 반각 큰따옴표를 넣을 수 없으며, 인용은 「」로 씁니다.

## 세 가지 엄격한 규칙 (대본을 쓸 때 어기지 않음)

1. **역할로 쓰고 이름을 밝히지 않는다.** 「他」「某公司」「某 HR」만 쓰고, 실제 ID·프로필 사진·시간·장소·기관은 쓰지 않는다.
2. **한 편에 한 가지, 편집본은 만들지 않는다.** 「年度精选」「语录库」는 편집권(compilation right)을 건드리고 재업로드로 판정된다.
3. **어리석은 말이 아니라 오류 유형을 찾는다.** 오류 유형 하나 = 재사용 가능한 시리즈 하나이며, 한 편의 대박보다 값어치가 크다.

## 검증 기준

같은 스타일로 5편을 연속 발행하고 **완주율**과 **편당 팔로워 증가**만 본다:
- 완주율 > 40% 그리고 편당 증가 > 팔로워 수의 0.5% → 계속하고 물량을 늘린다.
- 그렇지 않으면 스타일 서명을 바꾸고, 소재는 바꾸지 않는다.

20편 전에는 이 방향을 판단하지 않는다.

## 환경 메모

- ffmpeg: `@ffmpeg-installer/ffmpeg` (npm 레지스트리 경유, GitHub 다운로드와 관리자 권한 불필요)
- 캔버스: `@napi-rs/canvas` (컴파일 없음, 네이티브 빌드 없음)
- 내레이션: `msedge-tts` (Edge 읽기 API, 무료·키 불필요, 서버 측 전용)
- 폰트: `C:/Windows/Fonts`의 simhei.ttf / msyh.ttc를 직접 읽음
- ffprobe 없음. 오디오 길이는 `ffmpeg -i`의 stderr에서 파싱
