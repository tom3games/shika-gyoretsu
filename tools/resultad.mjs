// 結果画面の広告が出るか（X の中を真似る: ?inapp=x・上の帯47px）。BASE で公開版か手元の横丁の組み立てを見る
import '../mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from '../mute.mjs'
import { chromium } from 'playwright'
const BASE = process.env.BASE || 'https://tom3games.com', OUT = process.env.OUT || '/private/tmp/claude-501/s/852180660278/scratchpad/ad/'
const b = await chromium.launch({ ...MUTE_LAUNCH, args: [...MUTE_LAUNCH.args, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const [w, h] of [[390, 659], [390, 620], [390, 700], [375, 667], [360, 640]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await muteContext(ctx)
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p)
  if (process.env.CSS) await p.route(u => u.pathname === '/play/shika-gyoretsu/', async rt => { const res = await rt.fetch(); const h = (await res.text()).replace('</head>', '<style>' + (await import('node:fs')).readFileSync(process.env.CSS, 'utf8') + '</style></head>'); await rt.fulfill({ response: res, body: h }) })
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, bottom: 0, left: 0, right: 0 } }).catch(() => {})
  await p.goto(`${BASE}/play/shika-gyoretsu/?inapp=x&net=ws://127.0.0.1:1`, { waitUntil: 'load' }); await p.waitForFunction('window.__sgReady', null, { timeout: 40000 })
  await p.click('#start'); await p.waitForFunction(() => window.__sg.S && !window.__sg.S.preview, null, { timeout: 15000 })
  await p.evaluate(() => window.__sg.autoplay('greedy', 3)); await p.waitForTimeout(6000)
  await p.evaluate(() => window.__sg.endNow()); await p.waitForTimeout(4500)
  const r = await p.evaluate(() => { const ad = document.getElementById('tmAd'); const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)] }; return { why: window.__tmAdWhy, inapp: document.documentElement.classList.contains('inapp-x'), again: q('#bAgain'), links: q('.tm-support, .support, [data-support]'), photo: q('.photo'), ad: ad ? q('#tmAd') : null, vh: innerHeight } })
  console.log(w + 'x' + h, JSON.stringify(r))
  await p.screenshot({ path: OUT + `r-${w}x${h}.png` }); await ctx.close()
}
await b.close()
