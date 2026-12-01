> [English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

# Notas sobre fenômenos da linguagem — vídeo vertical palavra por palavra

Um comando gera um vídeo vertical 1080x1920: fundo preto + texto surgindo palavra por palavra + narração na borda + tipo/número de erro no topo + barra de progresso + marca d'água.
Sem python, sem ffmpeg do sistema; todas as dependências vêm pelo npm.

## Um vídeo

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

Um clipe de 27 segundos é renderizado em cerca de 6 segundos.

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

O `role` define tamanho da fonte, cor e entrelinha (veja a tabela `STYLE` em `src/make.mjs`). A duração de cada segmento é distribuída automaticamente pela contagem de caracteres.
Atenção: aspas duplas de meia largura não podem aparecer no JSON; citações são escritas com 「」.

## Três regras rígidas (não quebrar ao escrever o roteiro)

1. **Papéis, nunca nomes.** Escreva apenas 「他」「某公司」「某 HR」; nunca um ID real, avatar, hora, lugar ou organização.
2. **Um assunto por peça, nada de coletâneas.** 「年度精选」「语录库」 acionam o direito de compilação e são tratados como repostagem.
3. **Procure o tipo de erro, não a bobagem.** Um tipo de erro = uma série reutilizável, vale mais que um único sucesso viral.

## Critérios de validação

Publique 5 peças no mesmo estilo e observe apenas a **taxa de conclusão** e os **seguidores ganhos por peça**:
- conclusão > 40% e seguidores ganhos por peça > 0,5% do total de seguidores → continue, aumente o volume.
- caso contrário, troque a assinatura de estilo, não o material.

Não julgue esta direção antes de 20 peças.

## Notas de ambiente

- ffmpeg: `@ffmpeg-installer/ffmpeg` (via registro npm, sem download do GitHub e sem permissões de administrador)
- Canvas: `@napi-rs/canvas` (sem compilação, sem build nativo)
- Narração: `msedge-tts` (interface de leitura do Edge, grátis e sem chave, somente no servidor)
- Fontes: lidas diretamente de `C:/Windows/Fonts`, simhei.ttf / msyh.ttc
- Sem ffprobe; a duração do áudio é extraída do stderr de `ffmpeg -i`
