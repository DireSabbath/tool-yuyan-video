// 输入: clips/NNN.json  → 输出: out/NNN.mp4 (1080x1920 竖屏, 逐字出现, 配音)
// 只用三件东西: @napi-rs/canvas 画帧 / msedge-tts 配音 / ffmpeg 管道合成
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import ffmpeg from '@ffmpeg-installer/ffmpeg';
import { spawn } from 'node:child_process';
import { createWriteStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';

const FFMPEG = ffmpeg.path;
const W = 1080, H = 1920, FPS = 30;
const ACCENT = '#FF3B3B', BG = '#0A0A0A', DIM = '#8A8A8A';

for (const [p, n] of [
  ['C:/Windows/Fonts/simhei.ttf', 'Hei'],
  ['C:/Windows/Fonts/msyh.ttc', 'YaHei'],
]) {
  try { GlobalFonts.registerFromPath(p, n); } catch (e) { console.warn('font skip', p, e.message); }
}

const STYLE = {
  hook:       { size: 62, face: 'Hei',   color: '#F5F5F5', lh: 1.45 },
  quote:      { size: 74, face: 'Hei',   color: '#FFFFFF', lh: 1.45 },
  analysis:   { size: 54, face: 'YaHei', color: '#E8E8E8', lh: 1.6 },
  generalize: { size: 54, face: 'YaHei', color: '#E8E8E8', lh: 1.6 },
  closer:     { size: 46, face: 'YaHei', color: DIM,      lh: 1.5 },
};

const ARGS = process.argv.slice(2);
const FLAG = f => ARGS.includes(f);
const clip = JSON.parse(readFileSync(ARGS.find(a => !a.startsWith('--')), 'utf8'));
const id = String(clip.index).padStart(3, '0');
const outDir = path.resolve('out');
mkdirSync(outDir, { recursive: true });

const segs = clip.segments.map(s => ({ ...s, text: s.text.trim() }));
const narration = segs.map(s => s.text).join('\n');

// ---------- 1. 配音 ----------
const mp3 = path.join(outDir, `${id}.mp3`);
if (!FLAG('--skip-tts')) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(clip.voice || 'zh-CN-YunxiNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(narration, { rate: clip.rate || '-5%', pitch: '0Hz', volume: '+0%' });
  await pipeline(audioStream, createWriteStream(mp3));
  console.log('tts ok ->', mp3);
}

// ---------- 2. 音频时长 (无 ffprobe, 从 ffmpeg -i 的 stderr 里读) ----------
const dur = await new Promise((res, rej) => {
  const p = spawn(FFMPEG, ['-hide_banner', '-i', mp3]);
  let err = '';
  p.stderr.on('data', d => (err += d));
  p.on('close', () => {
    const m = err.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
    if (!m) return rej(new Error('cannot read duration:\n' + err.slice(0, 400)));
    res(+m[1] * 3600 + +m[2] * 60 + +m[3]);
  });
});

// ---------- 3. 时间轴: 按字数分, 段间留气口 ----------
const GAP = 0.18;
const totalChars = segs.reduce((a, s) => a + s.text.length, 0);
let t = 0;
const timeline = segs.map(s => {
  const d = (s.text.length / totalChars) * Math.max(dur - GAP * (segs.length - 1), 2);
  const seg = { ...s, start: t, dur: d };
  t += d + GAP;
  return seg;
});
const videoDur = t;

const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');

function wrap(text, maxW, font) {
  ctx.font = font;
  const lines = [];
  let cur = '';
  for (const ch of text) {
    if (ch === '\n') { lines.push(cur); cur = ''; continue; }
    if (cur && ctx.measureText(cur + ch).width > maxW) { lines.push(cur); cur = ch; }
    else cur += ch;
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawFrame(seg, p, globalP) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);

  // 顶部标签 + 进度条 (视觉签名之一)
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '30px YaHei';
  ctx.fillStyle = ACCENT;
  ctx.fillText(clip.errorType, 96, 150);
  const labelW = ctx.measureText(clip.errorType).width;
  ctx.fillStyle = '#4A4A4A';
  ctx.fillText(`  No.${id}`, 96 + labelW, 150);

  ctx.fillStyle = '#262626';
  ctx.fillRect(96, 190, W - 192, 3);
  ctx.fillStyle = ACCENT;
  ctx.fillRect(96, 190, (W - 192) * globalP, 3);

  // 正文
  const st = STYLE[seg.role] || STYLE.analysis;
  const font = `${st.size}px ${st.face}`;
  const lines = wrap(seg.text, W - 200, font);
  ctx.font = font;
  const blockH = lines.length * st.size * st.lh;
  const top = H / 2 - blockH / 2 + st.size * st.lh / 2;

  const total = lines.reduce((a, l) => a + l.length, 0);
  let budget = Math.floor(total * Math.min(1, Math.max(0, p)));
  let cursorDrawn = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const y = top + i * st.size * st.lh;
    let x = W / 2 - ctx.measureText(line).width / 2;
    for (const ch of line) {
      if (budget <= 0) {
        ctx.fillStyle = ACCENT;
        ctx.fillRect(x, y - st.size * 0.42, st.size * 0.36, st.size * 0.84);
        cursorDrawn = true;
        break;
      }
      ctx.fillStyle = st.color;
      ctx.fillText(ch, x, y);
      x += ctx.measureText(ch).width;
      budget--;
    }
    if (cursorDrawn) break;
  }

  // 底部水印
  ctx.textAlign = 'center';
  ctx.font = '26px YaHei';
  ctx.fillStyle = '#3A3A3A';
  ctx.fillText('语言现象记录', W / 2, H - 120);
}

if (FLAG('--preview')) {
  const g = 0.5;
  const seg = timeline.find(s => g * videoDur >= s.start && g * videoDur < s.start + s.dur) || timeline[0];
  drawFrame(seg, 0.6, g);
  const out = path.join(outDir, `${id}-preview.png`);
  writeFileSync(out, canvas.toBuffer('image/png'));
  console.log('preview ->', out);
  process.exit(0);
}

// ---------- 4. 逐帧灌进 ffmpeg ----------
const outFile = path.join(outDir, `${id}.mp4`);
const ff = spawn(FFMPEG, [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', `${W}x${H}`, '-framerate', String(FPS), '-i', 'pipe:0',
  '-i', mp3,
  '-map', '0:v', '-map', '1:a',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '128k', '-shortest', outFile,
]);
ff.stderr.on('data', d => process.stderr.write(d));
const ffDone = once(ff, 'close');

const frames = Math.round(videoDur * FPS);
for (let f = 0; f < frames; f++) {
  const gt = f / FPS;
  const seg = timeline.find(s => gt >= s.start && gt < s.start + s.dur) || timeline[timeline.length - 1];
  drawFrame(seg, (gt - seg.start) / seg.dur, gt / videoDur);
  if (!ff.stdin.write(canvas.data())) await once(ff.stdin, 'drain');
}
ff.stdin.end();
const [code] = await ffDone;
if (code !== 0) throw new Error('ffmpeg exit ' + code);

console.log(`done -> ${outFile}  (${videoDur.toFixed(1)}s, ${frames} frames)`);
