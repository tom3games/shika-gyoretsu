import '../mute-auto.mjs'
import { chromium } from 'playwright'
// 見た目の比べ: 同じ種・同じ時刻の場面を撮る（GPU で描く）。node tools/look.mjs <出力の頭> [URL]
const pre = process.argv[2] || 'shots/look', url = process.argv[3] || 'http://localhost:5695/'
const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ja-JP' })).newPage(); const errs = []
p.on('pageerror', e => errs.push(e.message))
await p.goto(url + '?lang=ja'); await p.waitForFunction('window.__sgReady'); await p.waitForTimeout(1500)
await p.screenshot({ path: `${pre}_0title.png` })
await p.click('#start'); await p.waitForTimeout(600)
await p.evaluate(() => { window.__sg.dbg.pause(true); window.__sg.autoplay('avoid', 2) })
for (const [sec, n] of [[4, '1start'], [12, '2mid'], [22, '3long']]) {
  const w = await p.evaluate(s => { const J = window.__sg; while (J.S.t < s && !J.S.over) J.dbg.step(1); return J.world() }, sec)
  await p.waitForTimeout(250); await p.screenshot({ path: `${pre}_${n}.png` }); console.log(n, JSON.stringify(w))
}
console.log('errs', JSON.stringify(errs))
await b.close()
