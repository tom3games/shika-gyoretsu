// オンラインの試験: 手元のサーバー（tom3-online の wrangler dev :8798）に6人つなぐ。5人入って1人はロボットの広場で待つ→1人抜けたら入れ替わる
import '../mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from '../mute.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const ROOT = new URL('..', import.meta.url).pathname, PORT = 5697
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 600))
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
const b = await chromium.launch({ ...MUTE_LAUNCH, args: [...MUTE_LAUNCH.args, ...GL] })
const pages = [], errs = []
const st = () => Promise.all(pages.map(p => p.evaluate(() => { const S = window.__sg.S; return S ? { log: (window.__netLog || []).slice(-6).join(" "), why: S.why, ev: S.events.filter(e => e[0] === 'out' || e[0] === 'wall').slice(-3).map(e => e.join(':')), net: !!S.net, line: S.line.length, over: S.over, rem: S.rem ? S.rem.size : 0, t: +S.t.toFixed(1), deer: S.deer.length } : null }).catch(e => 'closed')))
for (let i = 0; i < 6; i++) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ja-JP' }); await muteContext(ctx)
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(i + ' pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(i + ' console ' + m.text()) })
  await p.goto(`http://localhost:${PORT}/?net=ws://localhost:8798`); await p.waitForFunction('window.__sgReady', null, { timeout: 40000 })
  await p.fill('#pname', ['あいうえおか', 'Bob', 'しか', 'ねこ', 'test', 'ろく'][i])
  pages.push(p)
}
for (const p of pages) { await p.click('#start'); await new Promise(r => setTimeout(r, 300)) }
for (const p of pages) { await p.waitForFunction(() => window.__sg.S && !window.__sg.S.preview, null, { timeout: 15000 }); await p.evaluate(() => window.__sg.autoplay('avoid', Math.floor(Math.random() * 99))) }
await new Promise(r => setTimeout(r, 8000))
console.log('8秒後', JSON.stringify(await st()))
const stats = await (await fetch('http://localhost:8798/stats')).json(); console.log('stats', JSON.stringify(stats))
await pages[0].screenshot({ path: ROOT + 'shots/net-0.png' }); await pages[5].screenshot({ path: ROOT + 'shots/net-5.png' })
// 1人目が抜ける → 待っていた人が入る
await pages[0].context().close(); pages[0] = null; pages.shift()
await new Promise(r => setTimeout(r, 4000))
console.log('抜けた後', JSON.stringify(await st()))
await new Promise(r => setTimeout(r, 20000))
console.log('さらに20秒', JSON.stringify(await st()))
await pages[1].screenshot({ path: ROOT + 'shots/net-1.png' })
console.log('名札', JSON.stringify(await pages[1].evaluate(() => [...document.querySelectorAll('.rtag')].filter(e => !e.hidden).map(e => e.textContent))))
console.log('errs', errs.length, errs.slice(0, 8).join('\n'))
await b.close(); server.kill()
