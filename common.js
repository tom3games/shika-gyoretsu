import * as THREE from 'three'
import { loadDeer, Herd } from './deer.js?v=1'
export { THREE, loadDeer, Herd }

// 拡大止め（iOS は user-scalable=no を無視する）
export function guards() {
  const opt = { passive: false }
  ;['gesturestart', 'gesturechange', 'gestureend'].forEach(n => document.addEventListener(n, e => e.preventDefault(), opt))
  document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault() }, opt)
  let last = 0
  document.addEventListener('touchend', e => { const n = Date.now(); if (n - last < 300 && !(e.target.closest && e.target.closest('button,a'))) e.preventDefault(); last = n }, opt)
  document.addEventListener('dblclick', e => e.preventDefault(), opt)
  window.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault() }, opt)
  window.addEventListener('contextmenu', e => e.preventDefault())
}

export const rand = (a, b) => a + Math.random() * (b - a)
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
// 種付き乱数（検証で再現するため）
export function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }

export function makeStage({ fov = 50, far = 220, fog = [0xcfe3ea, 30, 120], bg = 0xcfe3ea } = {}) {
  const cv = document.getElementById('cv')
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' })
  const pr = Math.min(devicePixelRatio || 1, 2)
  renderer.setPixelRatio(pr)
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg); scene.fog = new THREE.Fog(fog[0], fog[1], fog[2])
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, far)
  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x8a9455, 2.0))
  const sun = new THREE.DirectionalLight(0xfff0cf, 1.7); sun.position.set(-6, 10, 5); scene.add(sun)
  let W = 0, H = 0
  function fit() {
    const w = cv.clientWidth, h = cv.clientHeight
    if (w === W && h === H) return
    W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
  }
  fit()
  addEventListener('resize', fit)
  if (window.visualViewport) visualViewport.addEventListener('resize', fit)
  return { renderer, scene, camera, fit, cv, render() { fit(); renderer.render(scene, camera) } }
}

// 芝と森の縁（冬の奈良公園のつもり。枯れ色の芝・常緑の杉と落葉樹）
export function addPark(scene, { radius = 60, forestAt = null, trees = 90, seed = 7, spread = 1.6, tscale = 0.7 } = {}) {
  const r = rng(seed)
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d'); g.fillStyle = '#b3bb74'; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 2600; i++) { const l = 48 + r() * 24, h = 55 + r() * 30; g.fillStyle = `hsla(${h},${30 + r() * 25}%,${l}%,.4)`; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 5) }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(radius / 6, radius / 6); tex.colorSpace = THREE.SRGBColorSpace
  const ground = new THREE.Mesh(new THREE.CircleGeometry(radius, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tex }))
  scene.add(ground)
  // 木: 幹＋円錐2段（杉）と丸い落葉樹
  const trunk = new THREE.CylinderGeometry(0.25, 0.35, 2.2, 6).translate(0, 1.1, 0)
  const cone = new THREE.ConeGeometry(1.7, 4.2, 7).translate(0, 4.0, 0)
  const cone2 = new THREE.ConeGeometry(1.2, 3.2, 7).translate(0, 6.2, 0)
  const ball = new THREE.IcosahedronGeometry(2.2, 0).translate(0, 4.3, 0)
  const mk = (geo, color, n) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color }), n); m.frustumCulled = false; return m }
  const items = []
  for (let i = 0; i < trees; i++) {
    let x, z
    if (forestAt) { x = (r() - 0.5) * spread * 40; z = forestAt - r() * 14 } else { const a = r() * Math.PI * 2, d = radius * (0.5 + r() * 0.45); x = Math.cos(a) * d; z = Math.sin(a) * d }
    items.push({ x, z, s: (0.8 + r() * 0.9) * tscale, sugi: r() < 0.62, ry: r() * 6 })
  }
  const T = mk(trunk, 0x5a4026, items.length), C1 = mk(cone, 0x2f5a3a, items.length), C2 = mk(cone2, 0x3a6c44, items.length), B = mk(ball, 0x8c7a3a, items.length)
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0)
  items.forEach((t, i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.ry); p.set(t.x, 0, t.z); s.setScalar(t.s); m.compose(p, q, s)
    T.setMatrixAt(i, m)
    if (t.sugi) { C1.setMatrixAt(i, m); C2.setMatrixAt(i, m); B.setMatrixAt(i, zero) } else { B.setMatrixAt(i, m); C1.setMatrixAt(i, zero); C2.setMatrixAt(i, zero) }
  })
  ;[T, C1, C2, B].forEach(x => scene.add(x))
  return { ground }
}

// 影の丸。Herd と同じ数だけ
export function addShadows(scene, cap) {
  const geo = new THREE.CircleGeometry(0.5, 14).rotateX(-Math.PI / 2)
  const mat = new THREE.MeshBasicMaterial({ color: 0x1d2410, transparent: true, opacity: 0.32, depthWrite: false })
  const im = new THREE.InstancedMesh(geo, mat, cap); im.frustumCulled = false; im.count = 0; im.renderOrder = 1; scene.add(im)
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3()
  return { update(deer) { let n = 0; for (const d of deer) { if (d.hidden || n >= cap) continue; p.set(d.x, 0.02, d.z); s.set(0.62 * d.s, 1, 1.1 * d.s); q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, d.yaw || 0); m.compose(p, q, s); im.setMatrixAt(n++, m) } im.count = n; im.instanceMatrix.needsUpdate = true } }
}

// 音。素材は snd/ の録音（合成音は使わない）
export function setupSound(base = '../') {
  const S = window.Snd
  S.def({ ok: base + 'snd/ok.mp3', ng: base + 'snd/ng.mp3', step: [base + 'snd/step1.mp3', base + 'snd/step2.mp3'] })
  return S
}
export function loadBuf(url) { return fetch(url).then(r => r.arrayBuffer()).then(ab => new Promise((ok, ng) => window.Snd.ctx.decodeAudioData(ab, ok, ng))) }

// 画面の出し入れ
export const $ = s => document.querySelector(s)
export function show(id) { for (const el of document.querySelectorAll('.screen')) el.hidden = el.id !== id }
export function hideLoad() { const l = $('#load'); if (l) l.hidden = true }

// 固定刻みのループ。dbg.pause / step(n) 付き
export function loop(update, render, hz = 60) {
  let acc = 0, last = performance.now(), paused = false, tick = 0
  const dt = 1 / hz
  const dbg = { paused: false, pause(p = true) { dbg.paused = p }, step(n = 1) { for (let i = 0; i < n; i++) { update(dt); tick++ } render() }, get tick() { return tick } }
  function f(now) {
    requestAnimationFrame(f)
    const e = Math.min(0.1, (now - last) / 1000); last = now
    if (!dbg.paused) { acc += e; while (acc >= dt) { acc -= dt; update(dt); tick++ } }
    render()
  }
  requestAnimationFrame(f)
  return dbg
}

// 画面座標への射影（本物の指で押すテスト用）
export function project(camera, cv, x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(camera)
  const r = cv.getBoundingClientRect()
  return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height }
}
