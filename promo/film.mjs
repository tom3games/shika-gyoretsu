import '../mute-auto.mjs'   // ブラウザでは音を出さない。音は記録して後から重ねる
// X 用の動画。縦で字幕なしに撮り、_shared/promo-landscape.mjs で横長（1920x1080）に組む。node promo/film.mjs
// 筋: 歩きだす → 鹿が一列につく → 早送りで長い行列 → 相手を倒す・自分の列にぶつかって群がられる → 結果の写真
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve, open, Recorder, mix, encode, inspect, stills } from '../../_shared/promo-film.mjs'
import { landscape } from '../../_shared/promo-landscape.mjs'

const ROOT = new URL('..', import.meta.url).pathname
const SEED = +(process.env.SEED || 1)
const TMP = process.env.FRAMES || join(tmpdir(), 'gyoretsu-frames-' + Date.now()); mkdirSync(TMP, { recursive: true })
const OUT_DIR = join(homedir(), 'Desktop/バカゲー動画'); mkdirSync(OUT_DIR, { recursive: true })

// 始めるボタンで決まった種を使う（ゲームのファイルは変えない・配る写しだけ差し替え）
const srv = await serve(ROOT, { 'game.js': [["$('#start').addEventListener('click', () => { if (PEOPLE) start();", "$('#start').addEventListener('click', () => { if (PEOPLE) start(window.__FSEED);"]] })
const { b, p, errs } = await open({ chromium, port: srv.port, path: '/', ready: '__sgReady' })
await p.evaluate(s => { window.__FSEED = s; window.__film.hookSnd(); window.__film.on && window.__film.on() }, SEED)
const rec = new Recorder(p, TMP)
const tick = (F, a) => {
  const W = window.__sg.world()
  if (F.cid !== a.id) { F.cid = a.id; F.cn = 0 } F.cn++
  return !!(0, eval)('(function(W,F){const N=n=>F.cn>=n;return ' + a.cond + '})')(W, F)
}
const segs = []; let sid = 0
const seg = async (name, cond, o = {}) => { const id = ++sid; const t0 = rec.sec; await rec.run(tick, { max: 30 * (o.max || 60), ff: !!o.ff, arg: { cond, id } }); segs.push([name, o.ff ? 'ff' : 'rec', +t0.toFixed(2), +rec.sec.toFixed(2)]); console.log(name, rec.sec.toFixed(2), JSON.stringify(await p.evaluate(() => window.__sg.world()))) }

// 先に早送りだけで種を試し、長い行列（70頭以上）まで行く種を選ぶ（画面の通しは sim と少しずれるので、画面で確かめる）
let SEEDX = SEED
if (!process.env.SEED) for (const s of [1, 43, 39, 52, 58, 17, 23, 40, 34]) {
  await p.evaluate(s => { window.__FSEED = s; document.querySelector('#start').click() }, s)
  await p.waitForFunction(() => window.__sg.S && !window.__sg.S.over, null, { timeout: 30000 })
  await p.evaluate(s => window.__sg.autoplay('avoid', s), s)
  await rec.run(tick, { max: 30 * 300, ff: true, arg: { cond: 'W.over || W.line >= 70', id: 'try' + s } })
  const w = await p.evaluate(() => window.__sg.world()); console.log('try', s, w.line, w.over)
  await p.reload(); await p.waitForFunction('window.__sgReady', null, { timeout: 60000 }); await p.evaluate(() => { window.__film.hookSnd() })
  if (!w.over && w.line >= 70) { SEEDX = s; break }
}
await p.evaluate(s => { window.__FSEED = s; window.__film.rec.length = 0 }, SEEDX); console.log('seed', SEEDX)
await seg('タイトル', 'N(36)', { max: 2 })
await p.evaluate(() => { document.querySelector('#start').click() })
await p.waitForFunction(() => window.__sg.S && !window.__sg.S.over, null, { timeout: 30000 })
await p.evaluate(s => window.__sg.autoplay('avoid', s), SEEDX)
await seg('鹿がつく', 'W.line >= 18 || N(30 * 12)', { max: 13 })
await seg('ff 長い行列まで', 'W.line >= 65 || W.over', { ff: true, max: 400 })
await seg('長い行列', 'W.over || N(30 * 9)', { max: 10 })
await seg('ff 終わりまで', 'W.over', { ff: true, max: 400 })
await seg('群がられる', 'N(75)', { max: 3 })
await seg('結果', "!document.querySelector('#result').hidden && N(130)", { max: 8 })
console.log(JSON.stringify(segs), errs.slice(0, 3))
writeFileSync(join(TMP, 'segs.json'), JSON.stringify(segs))
const log = await p.evaluate(() => ({ rec: window.__film.rec, gains: window.__film.gains }))
await b.close(); srv.close()

const dur = rec.sec, wav = join(TMP, 'mix.wav'), portrait = join(TMP, 'portrait.mp4')
mix({ rec: log.rec, gains: log.gains, dur, root: ROOT, out: wav })
encode({ frames: TMP, wav, out: portrait })
const at = n => segs.find(s => s[0] === n)
const caps = [
  [0, at('鹿がつく')[2] + 2, 'せんべいを持って', '歩くだけ'],
  [at('鹿がつく')[2] + 2, at('長い行列')[2], '鹿が後ろに', '一列でついてくる'],
  [at('長い行列')[2], at('群がられる')[2], '止まれない', '自分の列はよける'],
  [at('群がられる')[2], at('結果')[2], 'ぶつかったら', '群がられて終わり'],
  [at('結果')[2], dur, '何頭の行列に', 'できるか'],
]
const theme = { font: "'Zen Kaku Gothic New'", fontUrl: 'https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@700;900&display=swap', accent: '#c9432f', ink: '#2a1d12', paper: '#fbf3e2' }
const r = await landscape({ chromium, src: portrait, out: join(OUT_DIR, 'shika-gyoretsu-x-1920x1080.mp4'), series: '奈良公園で', title: ['鹿の', '大行列'], caps, url: 'tom3games.com/play/shika-gyoretsu/', theme })
console.log(JSON.stringify({ ...r, info: inspect(r.out), stills: stills(r.out, [1, 5, 10, 15, 20, dur - 1], join(TMP, 'still')) }, null, 1))
