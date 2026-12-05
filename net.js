// オンライン: online.tom3games.com の部屋とつなぐ。読み解きはサーバーの games/shika.js の encode と同じ並び
// つながらない・満員・今日の枠を使い切った時は、ロボットだけの広場で遊ぶ（呼ぶ側が決める）
const KINDS = ['norm', 'kid', 'herd', 'boss', 'cos'], STS = ['wander', 'join', 'line', 'mob', 'leave']

export function netURL(name) {
  const q = new URLSearchParams(location.search).get('net')
  const base = q || (/^(localhost|127\.)/.test(location.hostname) ? 'ws://localhost:8798' : 'wss://online.tom3games.com')
  return base + '/ws/shika?name=' + encodeURIComponent(name || '')
}

// on(msg) にサーバーからの物を渡す。JSON はそのまま、状態は decode した物（{bin:true,...}）
export function connect(name, on) {
  let ws
  try { ws = new WebSocket(netURL(name)) } catch (e) { return null }
  ws.binaryType = 'arraybuffer'
  const c = {
    ws, open: false, closed: false,
    send(o) { if (c.open && ws.readyState === 1) ws.send(JSON.stringify(o)) },
    close() { c.closed = true; try { ws.close() } catch (e) {} },
  }
  ws.onopen = () => { c.open = true }
  ws.onmessage = e => { if (typeof e.data === 'string') { let m; try { m = JSON.parse(e.data) } catch (er) { return } on(m) } else on(decode(e.data)) }
  ws.onclose = () => { const was = !c.closed; c.open = false; c.closed = true; if (was) on({ t: 'lost' }) }
  ws.onerror = () => {}
  return c
}

export function decode(buf) {
  const b = new DataView(buf); let o = 0
  const full = b.getUint8(o) === 2; o += 1
  const t = b.getFloat32(o); o += 4; o += 2
  const nW = b.getUint8(o); o += 1
  const walkers = []
  for (let i = 0; i < nW; i++) {
    const id = b.getUint8(o++), fl = b.getUint8(o++), col = b.getUint8(o++)
    const x = b.getInt16(o) / 100; o += 2; const z = b.getInt16(o) / 100; o += 2; const f = b.getInt16(o) / 1000; o += 2
    const throws = b.getUint8(o++)
    const n = b.getUint16(o); o += 2; const line = new Array(n)
    for (let j = 0; j < n; j++) { line[j] = b.getUint16(o); o += 2 }
    let trail = null
    if (full) { const m = b.getUint16(o); o += 2; trail = new Array(m); for (let j = 0; j < m; j++) { trail[j] = [b.getInt16(o) / 100, b.getInt16(o + 2) / 100]; o += 4 } }
    walkers.push({ id, alive: !!(fl & 1), human: !!(fl & 2), col, x, z, f, throws, line, trail })
  }
  const nD = b.getUint16(o); o += 2; const deer = new Array(nD)
  for (let i = 0; i < nD; i++) {
    const id = b.getUint16(o); o += 2; const ks = b.getUint8(o++)
    const x = b.getInt16(o) / 100; o += 2; const z = b.getInt16(o) / 100; o += 2; const yaw = b.getInt8(o++) / 40
    deer[i] = { id, kind: KINDS[ks & 7] || 'norm', st: STS[ks >> 3] || 'wander', x, z, yaw }
  }
  return { bin: true, full, t, walkers, deer }
}
