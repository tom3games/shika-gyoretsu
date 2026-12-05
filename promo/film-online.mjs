import '../mute-auto.mjs'   // ブラウザでは音を出さない。音は記録して後から重ねる
// X 用の「5人で対戦している風」の動画（正方形 1080x1080）。node promo/film-online.mjs
// 本物のオンラインは回線の時間で動き、コマ送りの撮影と合わないので、撮影用の写しでロボットを4人にして人の名前の札を付ける（ゲームのファイルは変えない）
// 2026-12-05 の X の分析: 最初の0.5秒から遊びの絵・題名は最後・30〜40秒。正方形は真ん中に縦の画面・後ろにぼかし・上下に字幕
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve, open, Recorder, mix, encode, inspect, stills } from '../../_shared/promo-film.mjs'

const ROOT = new URL('..', import.meta.url).pathname
const TMP = process.env.FRAMES || join(tmpdir(), 'gyoretsu-online-' + Date.now()); mkdirSync(TMP, { recursive: true })
const OUT_DIR = join(homedir(), 'Desktop/バカゲー動画'); mkdirSync(OUT_DIR, { recursive: true })
const NAMES = ['ゆうと', 'みさき', 'しか好き', 'Ken', 'あおい', 'たくみ', 'なな', 'Leo', 'さくら', 'りく', 'ひなた', 'そら', 'Mia', 'こはる', 'はると', 'ゆい', 'Sam', 'れん', 'めい', 'かいと', 'ゆな', 'Rio', 'つむぎ', 'そうた']
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const map = Object.fromEntries([...LET].map((c, i) => [c, NAMES[i]]))
const srv = await serve(ROOT, { 'game.js': [
  ['const RIVAL_SLOTS = 2,', 'const RIVAL_SLOTS = 4,'],
  ['rname: n => `観光客${n}`,', `rname: n => (${JSON.stringify(map)})[n] || n,`],
  ['function netAsk(first) {', 'function netAsk(first) { return Promise.resolve(null);'],
  ["start(null, m ? { net: m } : {})", 'start(window.__FSEED ?? null, {})'],
  ["hint(T('hint')); S.hintT = 6;", 'S.hintT = 0;'],
] })
const { b, p, errs } = await open({ chromium, port: srv.port, path: '/', ready: '__sgReady' })
await p.evaluate(() => { window.__film.hookSnd(); window.__film.on && window.__film.on() })
const rec = new Recorder(p, TMP)
const tick = (F, a) => {
  const W = window.__sg.world()
  if (F.cid !== a.id) { F.cid = a.id; F.cn = 0 } F.cn++
  return !!(0, eval)('(function(W,F){const N=n=>F.cn>=n;return ' + a.cond + '})')(W, F)
}
const segs = []; let sid = 0
const seg = async (name, cond, o = {}) => { const id = ++sid; const t0 = rec.sec; await rec.run(tick, { max: 30 * (o.max || 60), ff: !!o.ff, arg: { cond, id } }); segs.push([name, t0, rec.sec]) }
const go = async s => { await p.evaluate(s => { window.__FSEED = s; document.querySelector('#start').click() }, s); await p.waitForFunction(() => window.__sg.S && !window.__sg.S.preview && !window.__sg.S.over, null, { timeout: 30000 }); await p.evaluate(s => window.__sg.autoplay('avoid', s), s) }

// 種を選ぶ: 早送りで長い行列（50頭以上）まで行き、その間にほかの観光客を倒す種
let SEED = +(process.env.SEED || 0)
if (!SEED) for (const s of [3, 7, 11, 19, 27, 31, 43, 52, 61, 77]) {
  await go(s)
  await rec.run(tick, { max: 30 * 300, ff: true, arg: { cond: 'W.over || W.line >= 50', id: 'try' + s } })
  const w = await p.evaluate(() => window.__sg.world()); console.log('try', s, w.line, w.over, w.kos)
  await p.reload(); await p.waitForFunction('window.__sgReady', null, { timeout: 60000 }); await p.evaluate(() => { window.__film.hookSnd(); window.__film.on() })
  if (!w.over && w.line >= 50) { SEED = s; break }
}
console.log('seed', SEED)
await p.evaluate(() => { window.__film.rec.length = 0 })
await go(SEED)
// 撮る前に少し歩かせ、最初のコマから鹿がついて相手もいる絵にする
await rec.run(tick, { max: 30 * 6, ff: true, arg: { cond: 'N(30 * 5)', id: 'pre' } })
await seg('5人', 'N(30 * 7)', { max: 8 })
await seg('ff1', 'W.line >= 35 || W.over', { ff: true, max: 300 })
await seg('絡む', 'W.over || N(30 * 9)', { max: 10 })
await seg('ff2', 'W.over || W.line >= 55', { ff: true, max: 300 })
await seg('長い', 'W.over || N(30 * 6)', { max: 7 })
await seg('ff3', 'W.over', { ff: true, max: 400 })
await seg('群がられる', 'N(60)', { max: 3 })
await seg('結果', "!document.querySelector('#result').hidden && N(90)", { max: 7 })
console.log(JSON.stringify(segs), errs.slice(0, 3))
const log = await p.evaluate(() => ({ rec: window.__film.rec, gains: window.__film.gains }))
await b.close(); srv.close()

const dur = rec.sec, wav = join(TMP, 'mix.wav'), portrait = join(TMP, 'portrait.mp4')
mix({ rec: log.rec, gains: log.gains, dur, root: ROOT, out: wav })
encode({ frames: TMP, wav, out: portrait })
const at = n => segs.find(s => s[0] === n)[1]
// 上下の字幕（上: 小さい行・下: 大きい行）。時間は撮った区切りに合わせる
const caps = [
  [0, at('絡む'), '5人で同じ広場', '鹿を集めて行列にする'],
  [at('絡む'), at('長い'), 'ほかの人の列にぶつかったら', '負け'],
  [at('長い'), at('群がられる'), '止まれない', '自分の列もよける'],
  [at('群がられる'), dur, 'ぶつかったら', '鹿に群がられて終わり'],
]
// 正方形を組む: 文字の板は playwright で PNG にして ffmpeg で重ねる
const S = 1080, GH = 840, GW = Math.round(GH * 9 / 16), GY = 120, END = 3
const font = "'Zen Kaku Gothic New'", fontUrl = 'https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@700;900&display=swap'
const bb = await chromium.launch(), pp = await bb.newPage({ viewport: { width: S, height: S } })
const shot = async (html, f) => { await pp.setContent(`<!doctype html><meta charset="utf-8"><link href="${fontUrl}" rel="stylesheet"><style>*{margin:0}html,body{width:${S}px;height:${S}px;background:transparent;overflow:hidden}.s{font:900 40px ${font};color:#fbf3e2;text-shadow:0 3px 0 #000a,0 0 16px #000a;text-align:center}.b{font:900 64px/1.1 ${font};color:#fbf3e2;-webkit-text-stroke:4px #2a1d12;paint-order:stroke;text-shadow:0 5px 0 #0007;text-align:center}</style>${html}`); await pp.evaluate(() => document.fonts.ready); await pp.screenshot({ path: join(TMP, f), omitBackground: true }) }
for (const [i, c] of caps.entries()) await shot(`<div class="s" style="position:absolute;left:0;right:0;top:${(GY - 50) / 2}px">${c[2]}</div><div class="b" style="position:absolute;left:0;right:0;top:${GY + GH + 12}px">${c[3]}</div>`, `cap${i}.png`)
await shot(`<div style="position:absolute;inset:0;background:#140f0cd9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px"><div class="b" style="font-size:110px">鹿の大行列</div><div class="s" style="font-size:46px">5人まで同じ広場で対戦</div><div class="s" style="font-size:40px">tom3games.com/play/shika-gyoretsu/</div><div class="s" style="font-size:30px;opacity:.85">ブラウザでそのまま遊べます</div></div>`, 'end.png')
await bb.close()
const out = join(OUT_DIR, 'shika-gyoretsu-online-x-1080x1080.mp4')
const inputs = ['-i', portrait, ...caps.flatMap((_, i) => ['-loop', '1', '-i', join(TMP, `cap${i}.png`)]), '-loop', '1', '-i', join(TMP, 'end.png')]
let fc = `[0:v]tpad=stop_mode=clone:stop_duration=${END},split[a][b];[a]scale=${S}:${S}:force_original_aspect_ratio=increase,crop=${S}:${S},boxblur=24:2,eq=brightness=-0.12[bg];[b]scale=${GW}:${GH}:flags=lanczos[g];[bg][g]overlay=(W-w)/2:${GY}[v0]`
caps.forEach((c, i) => { fc += `;[v${i}][${i + 1}:v]overlay=0:0:enable='between(t,${c[0].toFixed(2)},${c[1].toFixed(2)})'[v${i + 1}]` })
const n = caps.length
fc += `;[v${n}][${n + 1}:v]overlay=0:0:enable='gte(t,${dur.toFixed(2)})',format=yuv420p,scale=out_color_matrix=bt709:out_range=tv[vo];[0:a]apad=pad_dur=${END}[ao]`
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', fc, '-map', '[vo]', '-map', '[ao]', '-t', String(dur + END), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out])
writeFileSync(join(TMP, 'segs.json'), JSON.stringify(segs))
console.log(JSON.stringify({ out, dur: dur + END, info: inspect(out), stills: stills(out, [0.3, 3, 8, 14, 20, dur - 1, dur + 1.5], join(TMP, 'still')) }, null, 1))
