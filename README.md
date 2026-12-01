# 语言现象记录 — 竖屏逐字视频生成

> [English](README.en.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

一条命令出一条 1080x1920 竖屏视频：黑底 + 逐字出现 + 边缘配音 + 顶部错误类型/编号 + 进度条 + 水印。
没有 python，没有系统 ffmpeg，全部依赖走 npm。

## 一条视频

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

27 秒的片子渲染约 6 秒。

## 输入格式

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

role 决定字号/颜色/行距（见 `src/make.mjs` 的 `STYLE` 表）。段时长按字数自动分配。
注意 JSON 里不能出现半角双引号，引文用「」。

## 三条硬规则（写稿时不能破）

1. **角色化，不指名。** 只写「他」「某公司」「某 HR」，不写任何真实 ID、头像、时间、地点、单位。
2. **单条一件事，不合集。** 「年度精选」「语录库」会触发汇编权，也会被判搬运。
3. **找错误类型，不找蠢话。** 一个错误类型 = 一个可复用系列，比一条爆款值钱。

## 验证标准

同风格连出 5 条，只看**完播率**和**条均涨粉**：
- 完播 > 40% 且条均涨粉 > 粉丝数 0.5% → 继续，加量。
- 否则换风格签名，别换素材。

20 条之前不判断这个方向。

## 环境备注

- ffmpeg：`@ffmpeg-installer/ffmpeg`（走 npm 源，不需要 GitHub 下载，不需要管理员权限）
- 画笔：`@napi-rs/canvas`（免编译，无 native 构建）
- 配音：`msedge-tts`（Edge 朗读接口，免费无 key，仅服务端可用）
- 字体：直接读 `C:/Windows/Fonts` 的 simhei.ttf / msyh.ttc
- 无 ffprobe，音频时长从 `ffmpeg -i` 的 stderr 里解析
