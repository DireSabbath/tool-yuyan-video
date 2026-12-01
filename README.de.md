> [English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

# Sprachphänomene — vertikales Video, Wort für Wort

Ein Befehl erzeugt ein vertikales Video mit 1080x1920: schwarzer Hintergrund + Wort-für-Wort-Einblendung + Sprecherstimme am Rand + Fehlertyp/Nummer oben + Fortschrittsbalken + Wasserzeichen.
Kein Python, kein System-ffmpeg; alle Abhängigkeiten kommen über npm.

## Ein Video

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

Ein 27-Sekunden-Clip wird in etwa 6 Sekunden gerendert.

## Eingabeformat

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

`role` bestimmt Schriftgröße, Farbe und Zeilenabstand (siehe Tabelle `STYLE` in `src/make.mjs`). Die Segmentdauer wird automatisch nach Zeichenzahl verteilt.
Achtung: Im JSON dürfen keine halbbreiten doppelten Anführungszeichen stehen; Zitate werden mit 「」 geschrieben.

## Drei harte Regeln (beim Schreiben des Skripts nicht brechen)

1. **Rollen statt Namen.** Nur 「他」「某公司」「某 HR」 schreiben, nie eine echte ID, ein Profilbild, eine Zeit, einen Ort oder eine Organisation.
2. **Ein Thema pro Beitrag, keine Sammlungen.** 「年度精选」「语录库」 lösen das Sammlungsrecht aus und gelten als Weiterverbreitung.
3. **Den Fehlertyp suchen, nicht die dumme Aussage.** Ein Fehlertyp = eine wiederverwendbare Reihe, mehr wert als ein einzelner viraler Treffer.

## Erfolgskriterien

Fünf Beiträge im gleichen Stil veröffentlichen und nur **Abschlussrate** und **Follower-Zuwachs pro Beitrag** ansehen:
- Abschluss > 40 % und Zuwachs pro Beitrag > 0,5 % der Followerzahl → weitermachen, Menge erhöhen.
- sonst die Stil-Signatur ändern, nicht das Material.

Vor 20 Beiträgen wird diese Richtung nicht beurteilt.

## Umgebungshinweise

- ffmpeg: `@ffmpeg-installer/ffmpeg` (über die npm-Registry, kein GitHub-Download und keine Administratorrechte nötig)
- Zeichenfläche: `@napi-rs/canvas` (keine Kompilierung, kein nativer Build)
- Sprecherstimme: `msedge-tts` (Edge-Vorleseschnittstelle, kostenlos und ohne Key, nur serverseitig)
- Schriften: direkt aus `C:/Windows/Fonts`, simhei.ttf / msyh.ttc
- Kein ffprobe; die Audiodauer wird aus dem stderr von `ffmpeg -i` gelesen
