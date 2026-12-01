> [English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

# Note sui fenomeni linguistici — video verticale parola per parola

Un solo comando produce un video verticale 1080x1920: sfondo nero + testo che appare parola per parola + voce fuori campo sul bordo + tipo/numero di errore in alto + barra di avanzamento + filigrana.
Niente python, niente ffmpeg di sistema; tutte le dipendenze arrivano via npm.

## Un video

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

Un clip di 27 secondi si renderizza in circa 6 secondi.

## Formato di input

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

`role` decide dimensione del carattere, colore e interlinea (vedi la tabella `STYLE` in `src/make.mjs`). La durata dei segmenti è distribuita automaticamente in base al numero di caratteri.
Attenzione: nel JSON non possono comparire virgolette doppie a mezza larghezza; le citazioni si scrivono con 「」.

## Tre regole ferree (da non infrangere mentre si scrive la sceneggiatura)

1. **Ruoli, mai nomi.** Scrivere solo 「他」「某公司」「某 HR」; mai un ID reale, un avatar, un orario, un luogo o un'organizzazione.
2. **Un argomento per pezzo, nessuna raccolta.** 「年度精选」「语录库」 attivano il diritto di compilazione e vengono giudicati come ricaricamento.
3. **Cercare il tipo di errore, non la stupidaggine.** Un tipo di errore = una serie riutilizzabile, vale più di un singolo successo virale.

## Criteri di verifica

Pubblicare 5 pezzi nello stesso stile e guardare solo il **tasso di completamento** e i **follower guadagnati per pezzo**:
- completamento > 40% e guadagno per pezzo > 0,5% del numero di follower → continuare, aumentare il volume.
- altrimenti cambiare la firma di stile, non il materiale.

Non giudicare questa direzione prima di 20 pezzi.

## Note sull'ambiente

- ffmpeg: `@ffmpeg-installer/ffmpeg` (dal registro npm, senza download da GitHub e senza permessi di amministratore)
- Canvas: `@napi-rs/canvas` (senza compilazione, senza build nativa)
- Voce: `msedge-tts` (interfaccia di lettura di Edge, gratuita e senza chiave, solo lato server)
- Font: letti direttamente da `C:/Windows/Fonts`, simhei.ttf / msyh.ttc
- Nessun ffprobe; la durata audio si ricava dallo stderr di `ffmpeg -i`
