import { MUTE_LAUNCH, muteContext } from './mute.mjs'
// 公開URLの確認。node live.mjs（ログインしていないブラウザで見る）。SKIPGH=1 で GitHub ページの確認を省く
// 横丁に載る前は github.io が横丁へ転送されて 404 になるので、NOMOVE=1 で転送の script を外して見る
import { chromium, webkit } from 'playwright'
import { execSync } from 'node:child_process'
// 個人のアカウント名は公開リポジトリに書かない。実行時に gh から取る（2026-11-02 live.mjs に名前が文字で入ったまま5本公開していた）
const OWNER = (() => { try { return execSync('gh api user -q .login', { encoding: 'utf8' }).trim().toLowerCase() } catch { return '' } })()
const URL0 = 'https://tom3games.github.io/shika-gyoretsu/'
const out = []
for (const [name, bt, opts] of [['chromium', chromium, {}], ['webkit', webkit, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  const b = await bt.launch(bt === chromium ? MUTE_LAUNCH : {}), ctx = await b.newContext({ locale: 'ja-JP', viewport: { width: 390, height: 844 }, ...opts })
  await muteContext(ctx)
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  p.on('requestfailed', r => errs.push('fail ' + r.url()))
  if (process.env.NOMOVE) await p.route(u => u.pathname === '/shika-gyoretsu/', async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace(/<script id="ghMove">[^<]*<\/script>/, '') }) })
  await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'networkidle' })
  await p.waitForFunction(() => window.__sgReady, null, { timeout: 15000 })
  // 遊びの通し: タイトル → 歩く（自動）→ 結果 → もう一回
  await p.click('#start'); await p.evaluate(() => window.__sg.autoplay('avoid', 2)); await p.waitForTimeout(6000)
  const w = await p.evaluate(() => window.__sg.world())
  await p.evaluate(() => window.__sg.endNow()); await p.waitForSelector('#result:not([hidden])', { timeout: 10000 })
  out.push(`${name}: line=${w.line} t=${w.t.toFixed(1)}`)
  await p.screenshot({ path: `shots/live-${name}.png` })
  const og = await p.evaluate(async nomove => { const u = document.querySelector('meta[property="og:image"]').content; const r = await fetch(nomove ? u.replace('https://tom3games.com/play/', 'https://tom3games.github.io/') : u); return r.status + ' ' + r.headers.get('content-type') }, !!process.env.NOMOVE)
  out.push(`${name}: og=${og} errors=${errs.length ? errs.join(' | ') : 'none'}`)
  await b.close()
}
if (process.env.SKIPGH) { console.log(out.join('\n')); process.exit(0) }
// ログアウト状態でリポジトリ・更新履歴に個人のIDが出ていないか
const b = await chromium.launch(MUTE_LAUNCH), p = await b.newPage()
for (const u of ['https://github.com/tom3games/shika-gyoretsu', 'https://github.com/tom3games/shika-gyoretsu/commits/main']) {
  const res = await p.goto(u, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500)
  out.push(`${u} status=${res.status()} owner=${OWNER && (await p.content()).toLowerCase().includes(OWNER) ? 'FOUND' : 'none'}`)
}
await b.close()
console.log(out.join('\n'))
