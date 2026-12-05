// 2人つないで、相手の頭が毎コマどれだけ動くかを測る（カクつき＝止まる・跳ぶを数える）。NET=ws://... で相手先を変えられる
import '../mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from '../mute.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const ROOT = new URL('..', import.meta.url).pathname, PORT = 5698, NETU = process.env.NET || 'ws://localhost:8798'
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 600))
const b = await chromium.launch({ ...MUTE_LAUNCH, args: [...MUTE_LAUNCH.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const pages = []
for (let i = 0; i < 2; i++) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await muteContext(ctx); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(`http://localhost:${PORT}/?net=${NETU}`); await p.waitForFunction('window.__sgReady', null, { timeout: 40000 }); await p.fill('#pname', 'p' + i); pages.push(p) }
for (const p of pages) { await p.click('#start'); await p.waitForFunction(() => window.__sg.S && !window.__sg.S.preview, null, { timeout: 15000 }); await p.evaluate(() => window.__sg.autoplay('avoid', 3)) }
await new Promise(r => setTimeout(r, 3000))
const r = await pages[0].evaluate(() => new Promise(ok => {
  // ゲームの1コマごと（update の中）に、相手の頭と自分の頭の動きを記録する
  const S = window.__sg.S, bot = S.bot, out = [], mine = []; let last = null, lm = null, lt = S.t
  S.bot = dt => { const w = [...S.rem.values()].find(v => v.human && v.alive); if (w && last) out.push(Math.hypot(w.px - last.x, w.pz - last.z) / dt); if (w) last = { x: w.px, z: w.pz }; if (lm) mine.push(Math.hypot(S.px - lm.x, S.pz - lm.z) / dt); lm = { x: S.px, z: S.pz }; bot(dt) }
  setTimeout(() => { const w = [...S.rem.values()].find(v => v.human); window.__buf = w ? w.buf.map((b, i, A) => i ? [+(b[0] - A[i - 1][0]).toFixed(3), +(Math.hypot(b[1] - A[i - 1][1], b[2] - A[i - 1][2]) / Math.max(0.001, b[0] - A[i - 1][0])).toFixed(2)] : null).filter(Boolean) : []; S.bot = bot; ok({ net: S.net, over: S.over, why: S.why, same: S === window.__sg.S, t: S.t, out, mine }) }, 5000)
}))
const q = a => { a = [...a].sort((x, y) => x - y); return a.length ? ['中央', a[a.length >> 1].toFixed(2), 'p5', a[Math.floor(a.length * 0.05)].toFixed(2), 'p95', a[Math.floor(a.length * 0.95)].toFixed(2), '止まり', a.filter(x => x < 0.3).length, '/', a.length].join(' ') : 'なし' }
console.log("net", r.net, r.over, r.why, r.same, r.t, "相手", q(r.out)); console.log('サーバーの状態どうし [間隔s, 速さ]', JSON.stringify(await pages[0].evaluate(() => window.__buf)))
console.log('自分', q(r.mine))
console.log('errs', pages.map(p => p.errs.length))
await b.close(); server.kill()
