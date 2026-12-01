> [English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português](README.pt.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [Русский](README.ru.md) | [Italiano](README.it.md)

# Notes sur les phénomènes de langage — vidéo verticale mot à mot

Une seule commande produit une vidéo verticale 1080x1920 : fond noir + apparition mot à mot + voix off sur le bord + type/numéro d'erreur en haut + barre de progression + filigrane.
Pas de python, pas de ffmpeg système ; toutes les dépendances passent par npm.

## Une vidéo

```bash
node src/make.mjs clips/001.json            # 配音 + 渲染 + 合成 → out/001.mp4
node src/make.mjs clips/001.json --skip-tts # 复用已生成的 out/001.mp3（改字幕时用）
node src/make.mjs clips/001.json --preview  # 只出一张 png，检查排版
```

Un clip de 27 secondes se rend en 6 secondes environ.

## Format d'entrée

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

`role` détermine la taille, la couleur et l'interligne (voir la table `STYLE` dans `src/make.mjs`). La durée des segments est répartie automatiquement selon le nombre de caractères.
Attention : le JSON ne doit pas contenir de guillemets doubles demi-chasse ; les citations s'écrivent avec 「」.

## Trois règles absolues (à ne pas enfreindre à l'écriture)

1. **Des rôles, jamais de noms.** N'écrire que 「他」「某公司」「某 HR」 ; jamais d'ID réel, d'avatar, d'heure, de lieu ou d'organisation.
2. **Un sujet par pièce, pas de compilation.** 「年度精选」「语录库」 déclenchent le droit de compilation et sont jugés comme du repostage.
3. **Chercher le type d'erreur, pas la bêtise.** Un type d'erreur = une série réutilisable, plus précieuse qu'un seul succès viral.

## Critères de validation

Publier 5 pièces du même style et ne regarder que le **taux de complétion** et les **abonnés gagnés par pièce** :
- complétion > 40 % et abonnés gagnés par pièce > 0,5 % du nombre d'abonnés → continuer, augmenter le volume.
- sinon changer la signature de style, pas le matériau.

Ne pas juger cette direction avant 20 pièces.

## Notes d'environnement

- ffmpeg : `@ffmpeg-installer/ffmpeg` (via le registre npm, sans téléchargement GitHub et sans droits administrateur)
- Canevas : `@napi-rs/canvas` (sans compilation, sans build natif)
- Voix off : `msedge-tts` (interface de lecture Edge, gratuite et sans clé, côté serveur uniquement)
- Polices : lues directement dans `C:/Windows/Fonts`, simhei.ttf / msyh.ttc
- Pas de ffprobe ; la durée audio est extraite du stderr de `ffmpeg -i`
