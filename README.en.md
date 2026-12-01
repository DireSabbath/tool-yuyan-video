> [English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

# Language Phenomenon Notes — Vertical Word-by-Word Video

One command produces one 1080x1920 vertical video: black background + text appearing word by word + voiceover at the edge + error type/number at the top + progress bar + watermark.
No Python, no system ffmpeg; every dependency comes through npm.

## One video

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

A 27-second clip renders in about 6 seconds.

## Input format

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

`role` decides font size, colour and line spacing (see the `STYLE` table in `src/make.mjs`). Segment duration is allocated automatically by character count.
Note: half-width double quotes must not appear in the JSON; write quotations with 「」.

## Three hard rules (never broken while writing the script)

1. **Use roles, never names.** Write only 「他」「某公司」「某 HR」; never a real ID, avatar, time, place or organization.
2. **One topic per piece, no compilations.** 「年度精选」「语录库」 trigger the compilation right and are judged as re-uploading.
3. **Find the error type, not the stupid remark.** One error type = one reusable series, worth more than a single viral hit.

## Success criteria

Publish 5 pieces in the same style; look only at **completion rate** and **followers gained per piece**:
- completion > 40% and followers gained per piece > 0.5% of the follower count → continue, increase volume.
- otherwise change the style signature, not the material.

Do not judge this direction before 20 pieces.

## Environment notes

- ffmpeg: `@ffmpeg-installer/ffmpeg` (installed from the npm registry, no GitHub download and no admin rights needed)
- Canvas: `@napi-rs/canvas` (no compilation, no native build)
- Voiceover: `msedge-tts` (Edge read-aloud endpoint, free and keyless, server side only)
- Fonts: read directly from `C:/Windows/Fonts`, simhei.ttf / msyh.ttc
- No ffprobe; audio duration is parsed from the stderr of `ffmpeg -i`
