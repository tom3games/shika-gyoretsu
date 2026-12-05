import './mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
import { chromium, webkit } from 'playwright'
import { spawn } from 'node:child_process'
import { readFileSync, readdirSync, statSync, mkdirSync } from 'node:fs'
// 検査: node verify.mjs（音は出さない）
const ROOT = import.meta.dirname, PORT = +(process.env.VPORT || 5694)
mkdirSync(ROOT + '/shots', { recursive: true })
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 500))
const base = `http://localhost:${PORT}/`
const results = []; let fail = 0
async function t(name, fn) { try { const r = await fn(); if (r === false) throw new Error('false'); results.push(`ok   ${name}${r && r !== true ? '  ' + JSON.stringify(r) : ''}`) } catch (e) { fail++; results.push(`FAIL ${name}  ${String(e.message).split('\n')[0]}`) } }
const ex = (c, m) => { if (!c) throw new Error(m) }
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
async function open(browser, w, h, touch = true, q = '') {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, locale: 'ja-JP' })
  await muteContext(ctx)
  const p = await ctx.newPage(); p.errs = []
  p.on('pageerror', e => p.errs.push('pageerror ' + e.message))
  p.on('console', m => { if (m.type() === 'error') p.errs.push('console ' + m.text()) })
  p.on('requestfailed', r => p.errs.push('reqfail ' + r.url()))
  await p.goto(base + q); await p.waitForFunction('window.__sgReady', null, { timeout: 40000 })
  p.cdp = browser.browserType().name() === 'chromium' && touch ? await ctx.newCDPSession(p) : null
  return p
}
const fit = p => p.evaluate(() => { const H = innerHeight, W = innerWidth, de = document.documentElement, bad = []
  if (de.scrollHeight > H + 1) bad.push('scrollH ' + de.scrollHeight); if (de.scrollWidth > W + 1) bad.push('scrollW')
  for (const el of document.querySelectorAll('button,a,.ema,.big,h1,.lead,.rank,.photo,#count')) { if (el.closest('[hidden]') || getComputedStyle(el).display === 'none' || el.hidden) continue; const r = el.getBoundingClientRect(); if (r.width && (r.bottom > H + 1 || r.top < -1 || r.right > W + 1 || r.left < -1)) bad.push((el.id || el.className || el.tagName) + ':' + [r.left, r.top, r.right, r.bottom].map(Math.round)) }
  return bad })
async function touchDrag(p, x, y, dx, dy, ms) { await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await p.waitForTimeout(80); await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx, y: y + dy }] }); await p.waitForTimeout(ms); await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
const muteOk = p => p.evaluate(() => window.__muteOk ? window.__muteOk() : false)

const cr = await chromium.launch({ ...MUTE_LAUNCH, args: [...MUTE_LAUNCH.args, ...GL] })
let wk = null; try { wk = await webkit.launch() } catch (e) { results.push('note webkit ' + e.message.split('\n')[0]) }

await t('静的: 後読み正規表現・絵文字・合成音が無い／head の部品（転送・canonical・OGP・拡大止め）／noindex が無い', () => {
  const walk = d => readdirSync(d).flatMap(f => { const p = d + '/' + f; if (/node_modules|\/lib$|shots|\.git/.test(p)) return []; return statSync(p).isDirectory() ? walk(p) : [p] })
  const files = walk(ROOT).filter(f => /\.(js|html)$/.test(f))
  const bad = []
  for (const f of files) { const s = readFileSync(f, 'utf8'); if (/\(\?<[=!]/.test(s)) bad.push(f + ' lookbehind'); if (/createOscillator/.test(s)) bad.push(f + ' oscillator'); if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s)) bad.push(f + ' emoji') }
  const idx = readFileSync(ROOT + '/index.html', 'utf8')
  ex(!/noindex/.test(idx), 'noindex'); ex(/user-scalable=no/.test(idx), 'scale'); ex(/id="ghMove"/.test(idx), 'ghMove'); ex(/rel="canonical" href="https:\/\/tom3games.com\/play\/shika-gyoretsu\/"/.test(idx), 'canonical')
  ex(/og:image" content="https:\/\/tom3games.com\/play\/shika-gyoretsu\/og.png/.test(idx), 'og:image'); ex(/summary_large_image/.test(idx), 'twitter card'); ex(statSync(ROOT + '/og.png').size > 50000, 'og.png')
  ex(!bad.length, bad.join(', ')); return files.length
})
for (const [w, h] of [[360, 640], [390, 844], [430, 932]]) {
  await t(`${w}x${h} タイトル・遊び方・遊ぶ・結果が一画面`, async () => {
    const p = await open(cr, w, h)
    const o = {}; o.title = await fit(p)
    await p.click('#howBtn'); await p.waitForTimeout(200); o.how = await fit(p); ex(await p.isVisible('#how'), 'how did not open'); await p.click('#howClose')
    await p.click('#start'); await p.waitForTimeout(1500); o.play = await fit(p)
    await p.screenshot({ path: `shots/v_play_${w}.png` })
    await p.evaluate('window.__sg.endNow()'); await p.waitForSelector('#result:not([hidden])', { timeout: 8000 }); await p.waitForTimeout(900); o.result = await fit(p)
    ex(await p.isVisible('#tmSupport') && await p.isVisible('#tmHome'), 'support / home link missing')
    await p.screenshot({ path: `shots/v_result_${w}.png` })
    ex(!p.errs.length, p.errs.join(' | ')); ex(Object.values(o).every(a => !a.length), JSON.stringify(o))
    await p.context().close(); return true
  })
}
await t('X のアプリ内（?inapp=x）: 下の52pxに押す物が入らない', async () => {
  const p = await open(cr, 390, 844, true, '?inapp=x')
  const chk = () => p.evaluate(() => [...document.querySelectorAll('button,a')].filter(e => !e.closest('[hidden]') && e.offsetParent !== null).map(e => [e.id || e.className, Math.round(e.getBoundingClientRect().bottom)]).filter(([, b]) => b > innerHeight - 52))
  const a = await chk()
  await p.click('#start'); await p.waitForTimeout(800); await p.evaluate('window.__sg.endNow()'); await p.waitForSelector('#result:not([hidden])'); await p.waitForTimeout(900)
  const b = await chk()
  ex(!a.length && !b.length, JSON.stringify({ a, b })); await p.context().close(); return true
})
await t('Chromium: 本物の指で歩く・無音・もう一回', async () => {
  const p = await open(cr, 390, 844)
  await p.click('#start'); await p.waitForTimeout(800)
  ex(await muteOk(p), 'muteOk false after start')
  // 右へ倒すと右へ曲がる（止まれないので歩き続ける）
  const x0 = await p.evaluate('window.__sg.world().px')
  await touchDrag(p, 200, 560, 50, 0, 700)
  const x1 = await p.evaluate('window.__sg.world().px')
  ex(x1 > x0 + 1.0, 'push right did not turn right: ' + x0 + ' -> ' + x1)
  ex(await muteOk(p), 'muteOk false after play')
  await p.evaluate('window.__sg.endNow()'); await p.waitForSelector('#result:not([hidden])', { timeout: 8000 })
  await p.click('#bAgain'); await p.waitForTimeout(600)
  ex(await p.evaluate(() => { const w = window.__sg.world(); return w && !w.over && w.t < 3 }), 'retry did not restart')
  ex(!p.errs.length, p.errs.join(' | ')); await p.context().close(); return true
})
await t('人の速さの bot: 避けながら集める > 集めるだけ > 何もしない（まっすぐ歩くだけ）（種12）', async () => {
  const p = await open(cr, 390, 844)
  const r = await p.evaluate(() => { const o = {}; for (const m of ['idle', 'greedy', 'avoid']) { let b = 0; for (let s = 1; s <= 12; s++) b += window.__sg.sim(m, s * 101).best; o[m] = b / 12 } return o })
  ex(r.idle < r.greedy && r.avoid > r.greedy, JSON.stringify(r)); await p.context().close(); return r
})
if (wk) await t('WebKit: 起動・開始・結果・無音', async () => {
  const p = await open(wk, 390, 844, false)
  await p.click('#start'); await p.waitForTimeout(1500)
  ex(await muteOk(p), 'muteOk false (webkit)')
  await p.evaluate('window.__sg.endNow()'); await p.waitForSelector('#result:not([hidden])', { timeout: 10000 })
  ex(!p.errs.length, p.errs.join(' | ')); await p.context().close(); return true
})
console.log(results.join('\n')); console.log(fail ? `\n${fail} FAIL` : '\nALL OK')
await cr.close(); if (wk) await wk.close(); server.kill(); process.exit(fail ? 1 : 0)
