// iOS シミュレーターの Safari を safaridriver で操作して、タイトルから結果まで通す（外からの指は効かないので pointer を JS で送る）
import { writeFileSync, mkdirSync } from 'node:fs'
const U = process.argv[2], URL0 = process.argv[3] || 'http://localhost:5695/'
mkdirSync('shots', { recursive: true })
const api = async (m, p, b) => { const r = await fetch('http://localhost:4723' + p, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); return j.value }
const s = await api('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'Safari', platformName: 'iOS', 'safari:useSimulator': true, 'safari:deviceUDID': U } } })
const sid = s.sessionId; if (!sid) { console.log('no session', JSON.stringify(s)); process.exit(1) }
const S = p => '/session/' + sid + p
const exec = (js, args = []) => api('POST', S('/execute/sync'), { script: js, args })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const shot = async name => { const b64 = await api('GET', S('/screenshot')); writeFileSync('shots/ios_' + name + '.png', Buffer.from(b64, 'base64')) }
const out = {}
await api('POST', S('/url'), { url: URL0 })
for (let i = 0; i < 40; i++) { if (await exec('return !!window.__sgReady')) break; await sleep(500) }
out.ready = await exec('return !!window.__sgReady'); out.ua = (await exec('return navigator.userAgent')).slice(0, 70)
out.fitTitle = await exec('return [document.documentElement.scrollHeight, innerHeight, innerWidth].join(",")')
await shot('title')
await exec(`document.getElementById('pname').value='しかテスト'`)
await exec(`document.getElementById('start').click()`); await sleep(3500)
out.net = await exec('return [!!window.__sg.S.net, window.__sg.S.rem ? window.__sg.S.rem.size : -1, (window.__netLog||[]).join(" ")].join("|")')
// 押して右へ倒す（向きだけ。止まれないので歩き続ける）
await exec(`const p=document.getElementById('pad'); const o=(x)=>({pointerId:5,pointerType:'touch',bubbles:true,cancelable:true,clientX:x,clientY:560}); window.__x0=window.__sg.world().px; p.dispatchEvent(new PointerEvent('pointerdown',o(200))); p.dispatchEvent(new PointerEvent('pointermove',o(250))); setTimeout(()=>p.dispatchEvent(new PointerEvent('pointerup',o(250))),900)`)
await sleep(1500); out.turned = await exec('return [window.__x0, window.__sg.world().px]')
await exec(`document.getElementById('throw').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))`); await sleep(300)
await exec(`window.__sg.autoplay('avoid', 5)`); await sleep(20000)
out.fitPlay = await exec('return [document.documentElement.scrollHeight, innerHeight].join(",")'); out.world = await exec('return JSON.stringify(window.__sg.world())')
await shot('play')
await exec('window.__sg.endNow()'); await sleep(2600)
out.result = await exec(`return !document.getElementById('result').hidden`); out.fitResult = await exec('return [document.documentElement.scrollHeight, innerHeight].join(",")')
await shot('result')
await exec(`document.getElementById('bAgain').click()`); await sleep(1200)
out.retry = await exec('const w=window.__sg.world(); return !!w && !w.over && w.t < 3')
console.log(JSON.stringify(out, null, 1))
await api('DELETE', S(''))
