import '../mute-auto.mjs'
import { chromium } from 'playwright'
// 人の速さの bot を種を変えて回す（ゲームの中で時間を進める）
const url = process.argv[2] || 'http://localhost:5695/', N = +(process.argv[3] || 12), modes = (process.argv[4] || 'avoid,greedy,idle').split(',')
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = []
p.on('pageerror', e => errs.push(e.message))
await p.goto(url); await p.waitForFunction('window.__sgReady', null, { timeout: 30000 })
for (const m of modes) {
  const rs = []
  for (let s = 1; s <= N; s++) rs.push(await p.evaluate(([m, s]) => window.__sg.sim(m, s * 101), [m, s]))
  const v = rs.map(r => r.best).sort((a, b) => a - b), why = {}
  for (const r of rs) why[r.why] = (why[r.why] || 0) + 1
  console.log(m, JSON.stringify({ maxT: Math.max(...rs.map(r => r.t)), endless: rs.filter(r => r.t >= 1199).length, mean: +(v.reduce((a, b) => a + b, 0) / N).toFixed(1), median: v[N >> 1], min: v[0], max: v[N - 1], why, t: Math.round(rs.reduce((a, r) => a + r.t, 0) / N), spots: +(rs.reduce((a, r) => a + r.spots, 0) / N).toFixed(1), kos: +(rs.reduce((a, r) => a + r.kos, 0) / N).toFixed(2), ko1: rs.filter(r => r.kos >= 1).length, rivals: +(rs.reduce((a, r) => a + r.rivals, 0) / N).toFixed(1) }))
}
if (errs.length) console.log('ERRS', errs.slice(0, 5))
await b.close()
