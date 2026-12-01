> [English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

# 語言現象紀錄 — 直式逐字影片產生

一條指令產出一支 1080x1920 直式影片：黑底 + 逐字出現 + 邊緣配音 + 頂部錯誤類型/編號 + 進度條 + 浮水印。
沒有 python，沒有系統 ffmpeg，全部相依都走 npm。

## 一支影片

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

27 秒的片子渲染約 6 秒。

## 輸入格式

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

role 決定字級/顏色/行距（見 `src/make.mjs` 的 `STYLE` 表）。段長度依字數自動分配。
注意 JSON 裡不能出現半角雙引號，引文用「」。

## 三條硬規則（寫稿時不能破）

1. **角色化，不指名。** 只寫「他」「某公司」「某 HR」，不寫任何真實 ID、頭像、時間、地點、單位。
2. **單支一件事，不合集。** 「年度精選」「語錄庫」會觸發彙編權，也會被判搬運。
3. **找錯誤類型，不找蠢話。** 一個錯誤類型 = 一個可重複使用的系列，比一支爆紅影片值錢。

## 驗證標準

同風格連出 5 支，只看**完播率**和**單支平均漲粉**：
- 完播 > 40% 且單支平均漲粉 > 粉絲數 0.5% → 繼續，加量。
- 否則換風格簽名，別換素材。

20 支之前不判斷這個方向。

## 環境備註

- ffmpeg：`@ffmpeg-installer/ffmpeg`（走 npm 源，不需要 GitHub 下載，不需要管理員權限）
- 繪圖：`@napi-rs/canvas`（免編譯，無 native 建置）
- 配音：`msedge-tts`（Edge 朗讀介面，免費無 key，僅伺服器端可用）
- 字型：直接讀 `C:/Windows/Fonts` 的 simhei.ttf / msyh.ttc
- 無 ffprobe，音訊長度從 `ffmpeg -i` 的 stderr 解析
