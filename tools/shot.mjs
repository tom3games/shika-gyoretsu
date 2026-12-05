import '../mute-auto.mjs'
import { chromium } from 'playwright'
// 場面ごとに撮る（自動で遊ばせて時間を進める）
const url = process.argv[2] || 'http://localhost:5695/', out = process.argv[3] || 'shots', W = +(process.argv[4] || 390), H = +(process.argv[5] || 844)
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: W, height: H }, locale: 'ja-JP' })).newPage(); const errs = []
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
await p.goto(url); await p.waitForFunction('window.__sgReady', null, { timeout: 30000 }); await p.waitForTimeout(500)
await p.screenshot({ path: `${out}/c_title_${W}.png`, timeout: 120000 })
await p.click('#start'); await p.waitForTimeout(300)
await p.evaluate(() => { window.__sg.dbg.pause(true); window.__sg.autoplay('avoid', 2) })
for (const [sec, name] of [[5, 'early'], [14, 'mid'], [24, 'long']]) {
  const w = await p.evaluate(s => { const J = window.__sg; while (J.S.t < s - 0.5 && !J.S.over) J.dbg.step(15); while (J.S.t < s && !J.S.over) J.dbg.step(1); return J.world() }, sec)
  await p.waitForTimeout(200); await p.screenshot({ path: `${out}/c_${name}_${W}.png`, timeout: 120000 }); console.log(name, JSON.stringify(w))
}
await p.evaluate(() => { const J = window.__sg; while (!J.S.over) J.dbg.step(30); J.dbg.step(20); J.dbg.pause(false) })
await p.waitForTimeout(300); await p.screenshot({ path: `${out}/c_out_${W}.png`, timeout: 120000 })
await p.waitForSelector('#result:not([hidden])', { timeout: 10000 }); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/c_result_${W}.png`, timeout: 120000 })
console.log(JSON.stringify({ errs: errs.slice(0, 5), result: await p.evaluate('window.__sgResult') }))
await b.close()
