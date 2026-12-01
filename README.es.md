> [English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

# Notas sobre fenómenos del lenguaje — vídeo vertical palabra por palabra

Un solo comando produce un vídeo vertical de 1080x1920: fondo negro + texto que aparece palabra por palabra + voz en off en el borde + tipo/número de error arriba + barra de progreso + marca de agua.
Sin python, sin ffmpeg del sistema; todas las dependencias vienen por npm.

## Un vídeo

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

Un clip de 27 segundos se renderiza en unos 6 segundos.

## Formato de entrada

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

`role` determina tamaño de letra, color e interlineado (véase la tabla `STYLE` en `src/make.mjs`). La duración de cada segmento se reparte automáticamente según el número de caracteres.
Atención: en el JSON no pueden aparecer comillas dobles de ancho medio; las citas se escriben con 「」.

## Tres reglas duras (que no se rompen al escribir el guion)

1. **Roles, nunca nombres.** Escriba solo 「他」「某公司」「某 HR」; nunca un ID real, avatar, fecha, lugar u organización.
2. **Un tema por pieza, sin recopilaciones.** 「年度精选」「语录库」 activan el derecho de compilación y se consideran re-subida.
3. **Busque el tipo de error, no la tontería.** Un tipo de error = una serie reutilizable, vale más que un solo éxito viral.

## Criterio de validación

Publique 5 piezas del mismo estilo; mire solo la **tasa de finalización** y los **seguidores ganados por pieza**:
- finalización > 40 % y seguidores ganados por pieza > 0,5 % del total de seguidores → siga, aumente el volumen.
- en caso contrario, cambie la firma de estilo, no el material.

No juzgue esta dirección antes de 20 piezas.

## Notas de entorno

- ffmpeg: `@ffmpeg-installer/ffmpeg` (desde el registro npm, sin descargas de GitHub y sin permisos de administrador)
- Lienzo: `@napi-rs/canvas` (sin compilación, sin build nativo)
- Voz en off: `msedge-tts` (interfaz de lectura de Edge, gratis y sin clave, solo en el servidor)
- Fuentes: se leen directamente de `C:/Windows/Fonts`, simhei.ttf / msyh.ttc
- Sin ffprobe: la duración del audio se extrae del stderr de `ffmpeg -i`
