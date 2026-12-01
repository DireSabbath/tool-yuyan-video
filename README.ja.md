> [English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

# 言語現象の記録 — 縦型・一文字ずつ表示する動画

コマンド 1 つで 1080x1920 の縦型動画を 1 本生成します。黒背景 + 一文字ずつ表示 + 端のナレーション + 上部のエラー種別/番号 + プログレスバー + ウォーターマーク。
python なし、システムの ffmpeg なし。依存はすべて npm 経由です。

## 1 本の動画

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

27 秒の動画はおよそ 6 秒でレンダリングされます。

## 入力フォーマット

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

`role` が文字サイズ・色・行間を決めます（`src/make.mjs` の `STYLE` 表を参照）。各セグメントの長さは文字数に応じて自動で配分されます。
注意：JSON に半角の二重引用符を含めないでください。引用は「」で書きます。

## 3 つの厳守ルール（台本を書くときに破らない）

1. **役割で書き、名前を出さない。** 「他」「某公司」「某 HR」だけを書き、実在の ID、アイコン、時刻、場所、組織は書きません。
2. **1 本 1 話題、まとめにしない。** 「年度精选」「语录库」は編集権（compilation right）を発動させ、転載と判定されます。
3. **愚痴ではなくエラーの型を探す。** 1 つのエラー型 = 1 つの再利用できるシリーズで、1 本のバズより価値があります。

## 検証基準

同じスタイルで 5 本連続して出し、**完走率**と**1 本あたりのフォロワー増**だけを見ます。
- 完走率 > 40% かつ 1 本あたりの増加 > フォロワー数の 0.5% → 続けて本数を増やす。
- そうでなければスタイルの署名を変え、素材は変えない。

20 本まではこの方向を判断しません。

## 環境メモ

- ffmpeg：`@ffmpeg-installer/ffmpeg`（npm レジストリ経由。GitHub からのダウンロードも管理者権限も不要）
- 描画：`@napi-rs/canvas`（コンパイル不要、ネイティブビルドなし）
- ナレーション：`msedge-tts`（Edge の読み上げ API。無料・キー不要、サーバー側のみ）
- フォント：`C:/Windows/Fonts` の simhei.ttf / msyh.ttc を直接読む
- ffprobe なし。音声の長さは `ffmpeg -i` の stderr から解析
