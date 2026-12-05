import './mute-auto.mjs'
import { chromium } from 'playwright'
// og.png（1200x630）: 長い行列を引き連れて歩く場面に題名を重ねる。node og.mjs [URL]
const url = process.argv[2] || 'http://localhost:5695/'
const b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: 1200, height: 630 }, locale: 'ja-JP' })).newPage()
await p.goto(url + '?lang=ja'); await p.waitForFunction('window.__sgReady')
await p.click('#start'); await p.waitForTimeout(300)
// 種を変えて、行列が40頭を超えるまで進める（途中で終わったら、結果が出てから次の種でやり直す）
let w = null
for (let seed = 3; seed < 40 && !w; seed++) {
  w = await p.evaluate(sd => { const J = window.__sg; J.dbg.pause(true); J.autoplay('avoid', sd); let k = 0; while (!J.S.over && J.S.line.length < 40 && k++ < 9000) J.dbg.step(1); return J.S.over ? null : [sd, J.world()] }, seed)
  if (!w) { await p.waitForSelector('#result:not([hidden])', { timeout: 8000 }); await p.click('#bAgain'); await p.waitForTimeout(300) }
}
await p.evaluate(() => { const J = window.__sg; J.dbg.step(1); for (const id of ['hud', 'count', 'pad', 'stick', 'warn', 'msg', 'hint', 'topbtn', 'throw', 'result']) { const e = document.getElementById(id); if (e) e.style.display = 'none' }
  const d = document.createElement('div')
  d.style.cssText = 'position:fixed;left:0;top:0;bottom:0;width:440px;z-index:50;display:flex;flex-direction:column;justify-content:center;padding:0 0 0 54px;background:linear-gradient(90deg,#2b2118f2 0%,#2b2118cc 70%,#2b211800);color:#fff8e6;font-family:"Hiragino Mincho ProN",serif'
  d.innerHTML = '<div style="font-size:24px;letter-spacing:.24em;color:#ffe9b3;margin-bottom:14px">鹿せんべいを持った観光客</div><div style="font-size:76px;font-weight:900;line-height:1.12;letter-spacing:.04em">鹿の<br>大行列</div><div style="margin-top:20px;font-size:24px;line-height:1.6;color:#f4e7c6">' + window.__sg.S.line.length + '頭、ついてきた</div>'
  document.body.appendChild(d) })
await p.waitForTimeout(500)
await p.screenshot({ path: 'og.png' })
console.log(JSON.stringify(w))
await b.close()
