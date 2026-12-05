// 本番（または NET=）の部屋に node の bot 2人＋ブラウザ1つ。ブラウザ側で相手の頭の動きをゲームの1コマごとに測る。画面も撮る
import '../mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from '../mute.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { bots } from '../../tom3-online/test/bots.mjs'
const ROOT = new URL('..', import.meta.url).pathname, PORT = 5699, NETU = process.env.NET || 'wss://online.tom3games.com'
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
const B = await bots(NETU, 2)
console.log('bots in', B.list.map(b => !!b.in)); setTimeout(() => console.log('bot 最大半径', B.list.map(b => (b.r || 0).toFixed(1))), 15000)
const br = await chromium.launch({ ...MUTE_LAUNCH, args: [...MUTE_LAUNCH.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await muteContext(ctx)
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
await p.goto(`http://localhost:${PORT}/?net=${NETU}`); await p.waitForFunction('window.__sgReady', null, { timeout: 40000 })
await p.fill('#pname', 'みる'); await p.click('#start'); await p.waitForFunction(() => window.__sg.S && !window.__sg.S.preview, null, { timeout: 15000 })
await p.evaluate(() => window.__sg.autoplay('avoid', 5))
await new Promise(r => setTimeout(r, 4000))
const r = await p.evaluate(() => new Promise(ok => {
  const S = window.__sg.S, bot = S.bot, out = {}; const last = {}; let fr = 0; const f = () => { fr++; if (fr < 1e6) requestAnimationFrame(f) }; requestAnimationFrame(f)
  const trace = []; window.__trace = trace; S.bot = dt => { for (const w of S.rem.values()) if (w.human && w.alive) { const l = last[w.id]; if (l) { const v = Math.hypot(w.px - l[0], w.pz - l[1]) / dt; (out[w.id] = out[w.id] || []).push(v); const B = w.buf; trace.push([w.id, +v.toFixed(2), +(S.rt - B[B.length - 1][0]).toFixed(3), +(B[B.length - 1][0] - B[B.length - 2][0]).toFixed(3), +(performance.now()).toFixed(0)]) } last[w.id] = [w.px, w.pz] } bot(dt) }
  setTimeout(() => { S.bot = bot; ok({ fps: fr / 6, net: S.net, over: S.over, why: S.why, rem: S.rem.size, out }) }, 6000)
}))
const q = a => { a = [...a].sort((x, y) => x - y); return ['中央', a[a.length >> 1].toFixed(2), 'p5', a[Math.floor(a.length * 0.05)].toFixed(2), 'p95', a[Math.floor(a.length * 0.95)].toFixed(2), 'max', a[a.length - 1].toFixed(2), 'n', a.length].join(' ') }
console.log('fps', r.fps.toFixed(1), 'net', r.net, 'over', r.over, r.why, 'rem', r.rem); for (const [id, a] of Object.entries(r.out)) console.log('相手', id, q(a))
const tr = await p.evaluate(() => window.__trace); const sp = tr.map((x, i) => [x, i]).filter(([x]) => x[1] > 4.5 || x[1] < 1.5); console.log('跳び・止まり', sp.length); for (const [x, i] of sp.slice(0, 12)) console.log(JSON.stringify(tr.slice(Math.max(0, i - 2), i + 1).filter(y => y[0] === x[0])))
await p.screenshot({ path: ROOT + 'shots/netlive.png' })
console.log('errs', errs.length, errs.slice(0, 5).join(' | '))
B.close(); await br.close(); server.kill()
console.log('stats', await (await fetch(NETU.replace('wss:', 'https:').replace('ws:', 'http:') + '/stats')).text())
