// X の共有には必ず #奈良鹿大行列遊戯 を付ける（2026-12-05 本人。日本語でも英語でも同じタグ）
// 鹿の大行列: 鹿せんべいを持った観光客になって歩くと、鹿が後ろに一列でついてくる。自分の行列にぶつかったら群がられて終わり
import { THREE, makeStage, addPark, addShadows, loadDeer, Herd, guards, clamp, rng, $, show, hideLoad, loop, project } from './common.js?v=1'
import { GLTFLoader } from './lib/loaders/GLTFLoader.js'
import { connect } from './net.js?v=2'
import { clone as skClone } from './lib/utils/SkeletonUtils.js'
window.__jsUp = true
guards()

// ---- 文言 ----
const L = {
  ja: { sub: '鹿せんべいを持った観光客', name: '鹿の<br>大行列', k1: 'スティック', v1: '倒した向きへ曲がる。止まれない', k2: '行列', v2: '近くの鹿が後ろに一列でつく。長いほど良い', k3: 'アウト', v3: '自分の行列・ほかの観光客の行列にぶつかる（柵に当たると後ろの3頭が離れる）', k4: 'せんべい', v4: '投げると、近くの観光客の列の後ろの鹿がこちらへ来る（3回）', k5: '倒す', v5: 'ほかの観光客が自分の列に当たると、その鹿が散って拾える', start: '歩きだす', lead: 'せんべいを持って歩くと、鹿が後ろに並ぶ', howT: '遊び方', ok: 'わかった', credit: '鹿・人の3D: Quaternius（CC0）。音: Wikimedia Commons ほか（CC0）。奈良の鹿は国の天然記念物。鹿せんべい以外は与えない。', tLeft: '倒した', tBest: '最長', tLine: '頭の行列', head: '頭', retry: 'もう一回', loading: '奈良公園へ',
    hint: '画面のどこかを押して、曲がりたい向きへ倒す', near: 'ぶつかる', hitSelf: '自分の行列にぶつかった', hitWall: '柵にぶつかった', wallLost: n => `柵で${n}頭はなれた`, hitTourist: '観光客にぶつかった', hitPond: '池にはまりそうになった', spot: (n, k) => `${n}で記念写真　${k}頭`, spotWait: n => `${n}まで あと少し`, rtitle: '最長の行列', cap: (n, s) => s ? `${s}の前で ${n}頭` : `奈良公園で ${n}頭`, note: (k, t, s) => `倒した観光客 ${k}人・続いた時間 ${t}・名所の写真 ${s}枚`, rname: n => `観光客${n}`, guest: '観光客', enter: '広場に空きが出た', pname: 'なまえ（5文字まで）', ko: (n, k) => `${n}が倒れた　${k}頭が散った`, hitLine: n => `${n}の行列にぶつかった`, hitHead: n => `${n}と正面からぶつかった`, stole: (n, k) => `${n}の列から${k}頭`, noThrow: '近くに観光客の列が無い', newcomer: n => `${n}が来た`, cut: 'せんべい',
    ranks: ['ひとりで散歩', 'ちょっとした行列', '参道の行列', '奈良公園名物', '鹿の大行列'], spots: { gate: '南大門', ukimi: '浮見堂', stall: 'せんべい売り場' }, share: (n, k) => `鹿せんべいを持って奈良公園を歩いたら、${n}頭の鹿が後ろに並んだ（観光客${k}人を倒した）`, cosNote: '鹿じゃない人が1人まざっていた', group: '群れがついた', kid: '子鹿が来た', boss: 'ボス鹿が並んだ' },
  en: { sub: 'A tourist holding deer crackers', name: 'The Great<br>Deer Parade', k1: 'Stick', v1: 'Steer the way you push. You cannot stop.', k2: 'Parade', v2: 'Nearby deer line up behind you. Longer is better.', k3: 'Out', v3: 'Hit your own line or another tourist\'s line (hitting the fence loses 3 deer)', k4: 'Cracker', v4: 'Throw one and deer at the back of a nearby line come to you (3 times)', k5: 'Knock out', v5: 'If another tourist walks into your line, their deer scatter for you to pick up', start: 'Start walking', lead: 'Carry crackers and deer line up behind you', howT: 'How to play', ok: 'Got it', credit: '3D: Quaternius (CC0). Sounds: Wikimedia Commons etc. (CC0). Nara deer are protected; feed them deer crackers only.', tLeft: 'KOs', tBest: 'Best', tLine: 'deer in line', head: '', retry: 'Again', loading: 'To Nara Park',
    hint: 'Press anywhere and push the way you want to turn', near: 'Watch out', hitSelf: 'You walked into your own line', hitWall: 'You hit the fence', wallLost: n => `Hit the fence. ${n} deer wandered off`, hitTourist: 'You bumped into a tourist', hitPond: 'You nearly fell in the pond', spot: (n, k) => `Photo at ${n}`, spotWait: n => `Almost at ${n}`, rtitle: 'Longest parade', cap: (n, s) => s ? `${n} deer at ${s}` : `${n} deer in Nara Park`, note: (k, t, s) => `Tourists knocked out ${k} / Lasted ${t} / Landmark photos ${s}`, rname: n => `Tourist ${n}`, guest: 'Tourist', enter: 'A spot opened up in the park', pname: 'Name (up to 5)', ko: (n, k) => `${n} is out`, hitLine: n => `You walked into ${n}'s line`, hitHead: n => `Head-on with ${n}`, stole: (n, k) => `${k} deer from ${n}`, noThrow: 'No line close enough', newcomer: n => `${n} arrived`, cut: 'Cracker',
    ranks: ['A quiet walk', 'A small line', 'A path parade', 'Nara Park sight', 'The Great Deer Parade'], spots: { gate: 'Nandaimon', ukimi: 'Ukimido', stall: 'the cracker stand' }, share: (n, k) => `I walked through Nara Park with deer crackers and ${n} deer lined up behind me (${k} tourists knocked out).`, cosNote: 'One of them was not a deer', group: 'A herd joined', kid: 'A fawn joined', boss: 'The stag joined' },
}
let lang = /^ja/.test(navigator.language || 'ja') ? 'ja' : 'en'
try { const q = new URLSearchParams(location.search).get('lang'); if (q === 'en' || q === 'ja') lang = q } catch (e) {}
const T = k => L[lang][k]
function applyLang() { document.documentElement.lang = lang; for (const el of document.querySelectorAll('[data-t]')) { const v = L[lang][el.dataset.t]; if (typeof v === 'string') el.innerHTML = v } $('#lang').textContent = lang === 'ja' ? 'EN' : 'JA' }
applyLang()
$('#lang').addEventListener('click', () => { lang = lang === 'ja' ? 'en' : 'ja'; applyLang(); if (S && S.over) fillResult() })
let muted = false
$('#mute').addEventListener('click', () => { muted = !muted; Snd.setMute(muted); $('#mutewave').style.opacity = muted ? 0 : 1 })

// ---- 舞台 ----
// 広場は狭め（半径19m。オンラインで5人入るので 2026-12-05 に17から少し広げた）。端は石の柵と杉の木立で閉じる
const ARENA = 19, SP = 0.95, GAP0 = 1.5, WALK = 2.75
const stage = makeStage({ fov: 50, far: 260, fog: [0xd6e4e0, 70, 170] })
const { scene, camera, renderer } = stage
// ---- 見た目: 冬の夕方の奈良公園。低い暖かい日が左奥から差し、影は右手前へそろって伸びる ----
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
scene.background = new THREE.Color(0xd9d3c0); scene.fog = new THREE.Fog(0xd9d3c0, 55, 120)
for (const l of [...scene.children]) if (l.isLight) scene.remove(l)
const hemiL = new THREE.HemisphereLight(0xdfe6f0, 0x6b6440, 1.1); scene.add(hemiL)
const sunL = new THREE.DirectionalLight(0xffd9a6, 2.1); sunL.position.set(-16, 14, -10); scene.add(sunL); scene.add(sunL.target)
sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = 0.02
Object.assign(sunL.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 60 }); sunL.shadow.camera.updateProjectionMatrix()
const fillL = new THREE.DirectionalLight(0xbcd2ff, 0.35); fillL.position.set(10, 6, 12); scene.add(fillL)
const lam = c => new THREE.MeshLambertMaterial({ color: c })
const shade = (m, cast = true, recv = true) => { m.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = recv } }); return m }
const tr = rng(17)
// 芝: 一枚の大きな絵。踏まれて薄くなった所・濃い所・落ち葉・木陰の濃い所・土の道（南大門から池と売り場へ）
const groundTex = (() => {
  const N = 1024, M = 44, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')
  const W2 = x => (x / M + 0.5) * N
  g.fillStyle = '#8f9a57'; g.fillRect(0, 0, N, N)
  // 大きなまだら（濃淡）
  for (let i = 0; i < 260; i++) { const x = tr() * N, y = tr() * N, r = 30 + tr() * 110, l = tr(); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, l < 0.5 ? 'rgba(70,86,38,.22)' : 'rgba(186,176,110,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2) }
  // 草の筋
  for (let i = 0; i < 26000; i++) { const x = tr() * N, y = tr() * N, h = 52 + tr() * 30, l = 30 + tr() * 30; g.fillStyle = `hsla(${h},${25 + tr() * 25}%,${l}%,.35)`; g.fillRect(x, y, 1 + tr() * 1.5, 2 + tr() * 3) }
  // 土の道（踏まれてはげた所）
  const path = pts => { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, col] of [[34, 'rgba(150,128,88,.55)'], [22, 'rgba(176,152,108,.6)']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, z], i) => i ? g.lineTo(W2(x), W2(z)) : g.moveTo(W2(x), W2(z))); g.stroke() } }
  path([[2, -15], [1.5, -9], [-0.5, -3], [-1.2, 4], [0.5, 11], [3, 17]]); path([[-0.5, -3], [-2.5, -4], [-5.2, -4]]); path([[0.5, 4], [4, 5.5], [8, 7.2], [12, 9.5]]); path([[1.5, -9], [7, -8], [12, -5]])
  for (let i = 0; i < 2200; i++) { const x = tr() * N, y = tr() * N; g.fillStyle = `rgba(120,100,70,${tr() * 0.12})`; g.fillRect(x, y, 2, 2) }
  // 落ち葉（もみじの赤と銀杏の黄）
  for (let i = 0; i < 800; i++) { const a = tr() * 6.283, rr = (0.3 + Math.sqrt(tr()) * 0.7) * N * 0.5, x = N / 2 + Math.cos(a) * rr, y = N / 2 + Math.sin(a) * rr, k = tr(); if (rr < N * 0.3 && tr() < 0.6) continue; g.fillStyle = k < 0.45 ? `rgba(${170 + tr() * 50},${60 + tr() * 40},30,.75)` : k < 0.8 ? `rgba(${200 + tr() * 40},${160 + tr() * 40},50,.7)` : 'rgba(110,80,50,.7)'; g.save(); g.translate(x, y); g.rotate(tr() * 6); const sz = 0.7 + tr() * 1.1; g.fillRect(-2 * sz, -1 * sz, 4 * sz, 2.2 * sz); g.restore() }
  // 柵の外は木立の下で暗く
  const vg = g.createRadialGradient(N / 2, N / 2, W2(16.5) - N / 2, N / 2, N / 2, W2(21) - N / 2); vg.addColorStop(0, 'rgba(30,40,20,0)'); vg.addColorStop(1, 'rgba(40,46,24,.55)'); g.fillStyle = vg; g.fillRect(0, 0, N, N)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, M }
})()
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(groundTex.M, groundTex.M).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: groundTex.t })); g.position.y = 0.005; g.receiveShadow = true; scene.add(g)
  const far = new THREE.Mesh(new THREE.CircleGeometry(90, 40).rotateX(-Math.PI / 2), lam(0x6f7840)); far.position.y = -0.01; far.receiveShadow = true; scene.add(far)
}
// 木立: 柵の外に杉と、もみじ・銀杏。手前（カメラの側）には置かない
{
  const trunk = new THREE.CylinderGeometry(0.22, 0.34, 3, 7).translate(0, 1.5, 0)
  const sugi = [new THREE.ConeGeometry(1.9, 3.6, 8).translate(0, 3.6, 0), new THREE.ConeGeometry(1.5, 3.0, 8).translate(0, 5.2, 0), new THREE.ConeGeometry(1.0, 2.4, 8).translate(0, 6.6, 0)]
  const ball = new THREE.IcosahedronGeometry(2.1, 1).translate(0, 4.2, 0)
  const pts = []
  for (let i = 0; i < 70; i++) { const a = tr() * 6.283, r = ARENA + 2.5 + tr() * 12, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 9 && Math.abs(x) < 26) continue; pts.push({ x, z, s: 0.85 + tr() * 0.6, k: tr() }) }
  const im = (geo, mat, list) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); list.forEach((p, i) => { q.setFromAxisAngle(up, p.k * 6); m4.compose(new THREE.Vector3(p.x, 0, p.z), q, new THREE.Vector3(p.s, p.s, p.s)); m.setMatrixAt(i, m4) }); m.count = list.length; m.castShadow = true; m.receiveShadow = true; scene.add(m); return m }
  im(trunk, lam(0x4a3426), pts)
  const sg = pts.filter(p => p.k < 0.55), mo = pts.filter(p => p.k >= 0.55 && p.k < 0.8), ic = pts.filter(p => p.k >= 0.8)
  for (const [geo, col] of [[sugi[0], 0x2b4a30], [sugi[1], 0x31553a], [sugi[2], 0x3a6243]]) im(geo, lam(col), sg)
  im(ball, lam(0xb0462a), mo); im(ball, lam(0xd8a23a), ic)
}
// 柵: 低い石の縁と、ところどころ木の杭
{
  const N = 96, geo = new THREE.BoxGeometry(1.05, 0.42, 0.42), im = new THREE.InstancedMesh(geo, lam(0x7d786b), N)
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), c = new THREE.Color()
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; p.set(Math.cos(a) * (ARENA + 0.6), 0.21, Math.sin(a) * (ARENA + 0.6)); q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, -a); s.set(1, 0.85 + tr() * 0.3, 1); m.compose(p, q, s); im.setMatrixAt(i, m); im.setColorAt(i, c.setHSL(0.11, 0.06, 0.7 + tr() * 0.25)) }
  im.castShadow = true; im.receiveShadow = true; scene.add(im)
}
// 障害物（丸い当たり）と名所。当たりの位置と大きさは前と同じ
const OBS = []
const POND = { x: -7, z: -4, r: 3.8 }
const RED = lam(0xa8432c), DARK = lam(0x2f2b28), WOOD = lam(0x7a5233), STONE = lam(0x8e887a), PLASTER = lam(0xece4d2)
// 反った屋根（下の縁が外へ反り上がる）: Lathe で作る。sides=6 で六角、4 で四角
function sweptRoof(r, h, sides) { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(r * (1 - t) ** 1.25 + 0.02, h * t - (1 - t) ** 3 * 0.18)) } return new THREE.LatheGeometry(pts, sides, Math.PI / sides) }
{
  // 池: 縁は石、水は空を映す明るい青緑。浮見堂は池に映る
  const water = new THREE.Mesh(new THREE.CircleGeometry(POND.r, 48).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x5f8c93, specular: 0xfff0d0, shininess: 60, transparent: true, opacity: 0.92 })); water.position.set(POND.x, 0.03, POND.z); water.receiveShadow = true; scene.add(water)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(POND.r + 0.12, 0.2, 6, 48).rotateX(Math.PI / 2), STONE); rim.position.set(POND.x, 0.08, POND.z); shade(rim, false); scene.add(rim)
  // 浮見堂（六角の檜皮葺き・朱の柱・欄干）
  const hall = new THREE.Group(); hall.position.set(POND.x, 0, POND.z)
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.16, 6), WOOD); deck.position.y = 0.32; hall.add(deck)
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.7, 6), RED); p.position.set(Math.cos(a) * 1.45, 1.2, Math.sin(a) * 1.45); hall.add(p)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.06), RED); const a2 = a + Math.PI / 6; rail.position.set(Math.cos(a2) * 1.28, 0.7, Math.sin(a2) * 1.28); rail.rotation.y = -a2 + Math.PI / 2; hall.add(rail)
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 5), DARK); leg.position.set(Math.cos(a) * 1.5, 0.12, Math.sin(a) * 1.5); hall.add(leg) }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.14, 6), RED); beam.position.y = 2.05; hall.add(beam)
  const roof = new THREE.Mesh(sweptRoof(2.35, 1.25, 6), new THREE.MeshLambertMaterial({ color: 0x4a3a30, side: THREE.DoubleSide })); roof.position.y = 2.12; hall.add(roof)
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), lam(0xb89a5a)); tip.position.y = 3.45; hall.add(tip)
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, rid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.5), DARK); rid.position.set(Math.cos(a) * 1.15, 2.78, Math.sin(a) * 1.15); rid.rotation.y = -a + Math.PI / 2; rid.rotation.x = 0.5; rid.lookAt(0, 3.4, 0); hall.add(rid) }
  // 岸へ渡る橋
  const br = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 0.8), WOOD); br.position.set(2.9, 0.3, 0); hall.add(br)
  for (const z of [-0.4, 0.4]) { const hr = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 0.05), RED); hr.position.set(2.9, 0.62, z); hall.add(hr) }
  shade(hall); scene.add(hall)
  // 水面の映り込み（逆さの浮見堂を薄く）
  const refl = hall.clone(); refl.scale.y = -1; refl.position.y = 0.02; refl.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.22; o.material.depthWrite = false; o.castShadow = false; o.receiveShadow = false } })
  const clipR = POND.r - 0.1; refl.children = refl.children.filter(o => Math.hypot(o.position.x, o.position.z) < clipR); scene.add(refl)
  OBS.push({ x: POND.x, z: POND.z, r: POND.r + 0.3, kind: 'pond' })
  // 南大門（北の奥）: 朱の柱8本・白い壁・二重の黒い瓦屋根（軒が反る）
  const gate = new THREE.Group(); gate.position.set(2, 0, -ARENA + 2.5)
  for (const x of [-3.6, -2.4, -1, 1, 2.4, 3.6]) for (const z of [-0.7, 0.7]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 4, 10), RED); p.position.set(x, 2, z); gate.add(p) }
  for (const x of [-3, 3]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.6, 0.2), PLASTER); w.position.set(x, 1.6, 0); gate.add(w) }
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(8, 0.45, 1.8), RED); b1.position.y = 4.1; gate.add(b1)
  const r1 = new THREE.Mesh(sweptRoof(4.2, 0.9, 4), new THREE.MeshLambertMaterial({ color: 0x5a554e, side: THREE.DoubleSide })); r1.scale.set(1.45, 1, 0.75); r1.position.y = 4.3; gate.add(r1)
  const mid = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.9, 1.6), RED); mid.position.y = 5.4; gate.add(mid)
  const r2 = new THREE.Mesh(sweptRoof(3.6, 1.4, 4), new THREE.MeshLambertMaterial({ color: 0x5a554e, side: THREE.DoubleSide })); r2.scale.set(1.45, 1, 0.75); r2.position.y = 5.8; gate.add(r2)
  shade(gate); scene.add(gate)
  for (const x of [-3, -1, 1, 3]) OBS.push({ x: 2 + x, z: -ARENA + 2.5, r: 0.5, kind: 'pillar' })
  // せんべい売り場: 赤い野点傘・緋毛氈の縁台・せんべいの束を積んだ台
  const st = new THREE.Group(); st.position.set(8.5, 0, 6)
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 0.9), WOOD); table.position.set(0, 0.38, -0.2); st.add(table)
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 1.0), lam(0xb8312a)); cloth.position.set(0, 0.78, -0.2); st.add(cloth)
  for (let k = 0; k < 6; k++) { const b = bundle(); b.position.set(-0.8 + k * 0.32, 0.8, -0.2 + (k % 2) * 0.1); b.scale.setScalar(0.9); st.add(b) }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 6), lam(0x5a3d22)); pole.position.set(0.9, 1.15, 0.4); st.add(pole)
  const kasa = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.42, 20, 1, true), new THREE.MeshLambertMaterial({ color: 0xa8362b, side: THREE.DoubleSide })); kasa.position.set(0.9, 2.3, 0.4); st.add(kasa)
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 0.5), lam(0xb8312a)); bench.position.set(-0.5, 0.2, 0.75); st.add(bench)
  shade(st); scene.add(st); OBS.push({ x: 7.9, z: 6, r: 1.1, kind: 'stall' }, { x: 9.1, z: 6, r: 1.1, kind: 'stall' })
  // 石灯籠（春日灯籠の形: 基礎・竿・中台・火袋・反った笠・宝珠）。火袋に夕方の灯り
  const lanParts = [[new THREE.CylinderGeometry(0.4, 0.46, 0.22, 6), 0.11], [new THREE.CylinderGeometry(0.12, 0.15, 0.95, 8), 0.7], [new THREE.CylinderGeometry(0.36, 0.3, 0.16, 6), 1.25], [new THREE.BoxGeometry(0.4, 0.38, 0.4), 1.52], [sweptRoof(0.62, 0.36, 6), 1.72], [new THREE.SphereGeometry(0.1, 8, 6), 2.12]]
  const glow = new THREE.MeshBasicMaterial({ color: 0xffc46a })
  for (const [x, z] of [[-1.5, 7], [1.5, 7], [-1.5, 3], [1.5, 3], [6, -7], [6, -3], [-11, 8], [11, -9], [-4, -12], [9, 12]]) {
    const g2 = new THREE.Group(); g2.position.set(x, 0, z); g2.rotation.y = tr() * 6
    const mat = lam(new THREE.Color().setHSL(0.12, 0.06 + tr() * 0.05, 0.26 + tr() * 0.06).getHex())
    for (const [geo, y] of lanParts) { const m = new THREE.Mesh(geo, geo.type === 'LatheGeometry' ? new THREE.MeshLambertMaterial({ color: mat.color, side: THREE.DoubleSide }) : mat); m.position.y = y; g2.add(m) }
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.16), glow); win.position.set(0, 1.52, 0.205); g2.add(win)
    const win2 = win.clone(); win2.position.z = -0.205; win2.rotation.y = Math.PI; g2.add(win2)
    shade(g2); win.castShadow = win2.castShadow = false; scene.add(g2); OBS.push({ x, z, r: 0.45, kind: 'lantern' })
  }
}
const SPOTS = [{ id: 'gate', x: 2, z: -ARENA + 6, r: 2.8 }, { id: 'ukimi', x: POND.x + POND.r + 2.0, z: POND.z, r: 2.4 }, { id: 'stall', x: 8.5, z: 8.8, r: 2.3 }]
// 名所の印: 白い玉砂利の輪（地面に描く）。写真を撮れる場所の目印
// 名所の印: 白い輪でなく、玉砂利を丸く敷いた所（地面の色のまま、縁だけ石）
const gravelTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(206,194,160,.85)'); gr.addColorStop(0.88, 'rgba(196,184,150,.8)'); gr.addColorStop(0.92, 'rgba(120,112,96,.85)'); gr.addColorStop(1, 'rgba(120,112,96,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const a = tr() * 6.283, r = Math.sqrt(tr()) * 112; g.fillStyle = `rgba(${150 + tr() * 80},${140 + tr() * 70},${110 + tr() * 60},.7)`; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 1 + tr() * 1.6, 0, 6.283); g.fill() } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t })()
for (const sp of SPOTS) { const ring = new THREE.Mesh(new THREE.CircleGeometry(sp.r, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: gravelTex, transparent: true, depthWrite: false })); ring.position.set(sp.x, 0.015, sp.z); ring.receiveShadow = true; scene.add(ring); sp.ring = ring }

// ---- 素材 ----
const baked = await loadDeer('./')
const herd = new Herd(scene, baked, 420)
herd.mat.color.setScalar(1.35)
// 列の鹿の目印: 持ち主の色の首輪と、足元の色の帯（自分＝黄、相手＝その服の色）。野良の鹿には付けない
const OWN_ME = new THREE.Color(0xf2c230)
const collars = new THREE.InstancedMesh(new THREE.TorusGeometry(0.12, 0.048, 6, 14), new THREE.MeshBasicMaterial({ color: 0xffffff }), 420)
collars.count = 0; collars.frustumCulled = false; scene.add(collars)
const bands = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false }), 420)
bands.count = 0; bands.frustumCulled = false; bands.renderOrder = 2; scene.add(bands)
// 色の板は最初から作っておく（最初に列へ入った瞬間に色つきの描き方へ切り替わって固まらないように）
collars.setColorAt(0, new THREE.Color(1, 1, 1)); bands.setColorAt(0, new THREE.Color(1, 1, 1))
const FREE_COL = new THREE.Color(0.86, 0.84, 0.8)
function markLines() {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color()
  let n = 0
  for (const d of S.deer) d._own = null
  for (const w of [S, ...S.rivals.filter(r => r && r.alive)]) { const c = w === S ? OWN_ME : col.set(w.col); for (const d of w.line) { d._own = w; if (d.kind === 'cos') continue; const sz = d.inst ? d.inst.s : d.K.s, h = baked.height * sz
    e.set(0, d.yaw, 0); q.setFromEuler(e); p.set(d.x + Math.sin(d.yaw) * 0.27 * sz, h * 0.6 + (d.inst ? d.inst.y : 0), d.z + Math.cos(d.yaw) * 0.27 * sz); sc.set(sz, sz, sz); m4.compose(p, q, sc); collars.setMatrixAt(n, m4); collars.setColorAt(n, c)
    p.set(d.x, 0.03, d.z); sc.set(0.42 * sz, 1, 0.8 * sz); m4.compose(p, q, sc); bands.setMatrixAt(n, m4); bands.setColorAt(n, c); n++ } }
  collars.count = bands.count = n; collars.instanceMatrix.needsUpdate = bands.instanceMatrix.needsUpdate = true
  if (n) { collars.instanceColor.needsUpdate = true; bands.instanceColor.needsUpdate = true }
}
const shadows = addShadows(scene, 420)
const gl = new GLTFLoader()
const loadGLB = url => fetch(url).then(r => r.arrayBuffer()).then(ab => new Promise((ok, ng) => gl.parse(ab, url.replace(/[^/]*$/, ''), ok, ng)))
// 人の3D（約1.7MB）は、鹿と広場が出た後に裏で読む（最初の表示を速く）。はじめるを押した時に届いていなければ待つ
let PEOPLE = null
const mkPeople = gs => gs.map(g => { const bb = new THREE.Box3().setFromObject(g.scene), sz = new THREE.Vector3(); bb.getSize(sz); g.scene.traverse(o => { if (o.isMesh) o.frustumCulled = false }); return { g, sc: 1.7 / sz.y, clips: Object.fromEntries(g.animations.map(a => [a.name, a])) } })
function person(who) {
  const P = PEOPLE[who], o = skClone(P.g.scene); o.scale.setScalar(P.sc); scene.add(o)
  const mixer = new THREE.AnimationMixer(o), acts = {}; for (const n of ['Idle', 'Walk', 'Wave', 'HitRecieve']) if (P.clips[n]) acts[n] = mixer.clipAction(P.clips[n])
  return { o, mixer, acts, cur: null, play(n) { if (this.cur === n || !this.acts[n]) return; if (this.cur) this.acts[this.cur].fadeOut(0.2); this.acts[n].reset().fadeIn(0.2).play(); this.cur = n } }
}
// 鹿せんべいの束（証紙の帯で束ねた10枚）を手に持つ。見えるように少し大きく
function bundle() {
  const g = new THREE.Group(), r = 0.16
  for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.035, 14), lam(i % 2 ? 0xcfa45c : 0xc39548)); d.position.y = i * 0.037; g.add(d) }
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, r * 2.06), lam(0xf4ecd8)); band.position.y = 0.13; g.add(band)
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.32, 0.03), lam(0xb3392b)); line.position.y = 0.13; g.add(line)
  return g
}
let me = null
function makeMe() {
  me = person(0)
  const hand = me.o.getObjectByName('Wrist.R') || me.o.getObjectByName('LowerArm.R')
  const bun = bundle(); bun.rotation.x = Math.PI / 2
  if (hand) { const s = 1 / me.o.scale.x; bun.scale.setScalar(s * 1.5); bun.position.set(0, 0.12 * s, 0); hand.add(bun) } else { bun.position.set(0.3, 1.1, 0.2); me.o.add(bun) }
}
// ---- ほかの観光客（自動で歩く相手）: 服の色と名札で見分ける ----
const RIVAL_COL = [0xc0392b, 0x2e6da4, 0x3a8a4a, 0x7d4a9e, 0xd9822b]
const KEEP_MAT = /Skin|Hair|Eye|Eyebrow/i
function dress(o, col) {
  const c = new THREE.Color(col)
  o.traverse(m => { if (!m.isMesh) return; const arr = Array.isArray(m.material); const ms = (arr ? m.material : [m.material]).map(x => { if (KEEP_MAT.test(x.name)) return x; const y = x.clone(); y.color = c.clone().multiplyScalar(0.75 + Math.random() * 0.4); return y }); m.material = arr ? ms : ms[0] })
}
const ringGeo = new THREE.RingGeometry(0.58, 0.68, 32).rotateX(-Math.PI / 2)
function groundRing(col) { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, depthWrite: false })); m.position.y = 0.04; scene.add(m); return m }
const meRing = groundRing(0xf3d27a)
// 相手の見た目は使い回す（人数ぶん作っておき、倒れたら隠す）
let RIVAL_POOL = []
const makePool = () => RIVAL_COL.map((col, i) => { const p = person(i % 2 ? 0 : 1); dress(p.o, col); const b2 = bundle(); const h2 = p.o.getObjectByName('Wrist.R'); if (h2) { const s2 = 1 / p.o.scale.x; b2.scale.setScalar(s2 * 1.5); b2.position.set(0, 0.12 * s2, 0); b2.rotation.x = Math.PI / 2; h2.add(b2) } p.o.visible = false; return { p, col, ring: groundRing(col), tag: null } })
const peopleReady = Promise.all([loadGLB('./assets/people/man.glb'), loadGLB('./assets/people/woman.glb')]).then(gs => { PEOPLE = mkPeople(gs); makeMe(); RIVAL_POOL = makePool(); for (const r of RIVAL_POOL) r.ring.visible = false })

// ---- 音 ----
Snd.def({ ok: './snd/ok.mp3', ng: './snd/ng.mp3', step: ['./snd/step1.mp3', './snd/step2.mp3'], crunch: ['./snd/e_crunch1.mp3', './snd/e_crunch2.mp3', './snd/e_crunch3.mp3'], bonk: './snd/e_bonk.mp3' })
const sfx = (n, o) => { if (S && !S.sim) Snd.play(n, o) }

// ---- 鹿 ----
// 普通・子鹿（速く走ってくる・小さく白っぽい）・群れ（4〜5頭がまとめてつく。そのぶん曲がりにくい）・ボス（まれに出る普通の2倍の角のオス。3頭分に数える。列が太くなり、当たりやすい）
// コスプレの人（鹿の着ぐるみの人。1回の遊びで出るかどうか。1頭分）
const KIND = {
  norm: { notice: 3.5, run: 3.0, s: 1.18, r: 0.42, col: null },
  kid: { notice: 5.0, run: 4.8, s: 0.82, r: 0.34, col: [1.25, 1.18, 1.05] },
  herd: { notice: 3.2, run: 2.7, s: 1.12, r: 0.42, col: [0.95, 0.88, 0.8] },
  boss: { notice: 3.0, run: 2.4, s: 2.35, r: 0.95, col: [0.78, 0.66, 0.55] },
  cos: { notice: 3.4, run: 2.9, s: 1.18, r: 0.42, col: null },
}
let S = null
function addDeer(kind, x, z, grp = 0) {
  const K = KIND[kind]
  const d = { kind, K, x, z, yaw: S.R() * 6.28, st: 'wander', t: S.R() * 2, tx: x, tz: z, grp, ph: S.R() * 8, grace: 0, inst: null, sx: 0, sz: 0, to: null }
  if (kind === 'cos') { if (!S.sim) d.cos = cosPerson(); S.deer.push(d); return d }
  if (!S.sim) d.inst = herd.add({ x, z, yaw: d.yaw, pose: 'idle', s: K.s * (0.95 + S.R() * 0.1), tint: 0.92 + S.R() * 0.14, color: K.col ? new THREE.Color(...K.col) : null })
  S.deer.push(d); return d
}
// 場外へ退散: 真ん中から外向きに走って柵を越え、見えなくなったら消す
const LEAVE_R = ARENA + 8
function leaveDeer(d) { d.st = 'leave'; d.to = null; let a = Math.atan2(d.z, d.x); if (Math.hypot(d.x, d.z) < 1) a = S.R() * 6.283; a += (S.R() - 0.5) * 0.6; d.tx = Math.cos(a) * (LEAVE_R + 2); d.tz = Math.sin(a) * (LEAVE_R + 2); d.spd = 1.15 + S.R() * 0.25 }
function removeDeer(d) { const i = S.deer.indexOf(d); if (i >= 0) S.deer.splice(i, 1); if (d.inst) { const j = herd.deer.indexOf(d.inst); if (j >= 0) herd.deer.splice(j, 1) } if (d.cos) d.cos.o.visible = false; if (S.dmap && d.id != null) { S.dmap.delete(d.id); (S.gone = S.gone || new Set()).add(d.id); if (S.gone.size > 400) S.gone.delete(S.gone.values().next().value) } }
// 大きな鹿の角（枝分かれした角を左右に）。鹿の頭の位置に合わせて毎回置く
const antlerGeo = (() => { const parts = []; for (const sd of [-1, 1]) { const b = new THREE.CylinderGeometry(0.018, 0.028, 0.34, 5); b.translate(0, 0.17, 0); b.rotateZ(-sd * 0.45); b.translate(sd * 0.06, 0, 0); parts.push(b)
  for (const [h, a, l] of [[0.12, 0.9, 0.14], [0.22, 0.6, 0.16], [0.3, 1.1, 0.12]]) { const t = new THREE.CylinderGeometry(0.01, 0.017, l, 4); t.translate(0, l / 2, 0); t.rotateX(-a * 0.6); t.rotateZ(-sd * a * 0.5); t.translate(sd * (0.06 + h * Math.sin(0.45)), h * Math.cos(0.45), 0); parts.push(t) } }
  const nis = parts.map(g => g.toNonIndexed()); let n = 0; for (const g of nis) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0
  for (const gi of nis) { pos.set(gi.attributes.position.array, o * 3); nor.set(gi.attributes.normal.array, o * 3); o += gi.attributes.position.count }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, o * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor.subarray(0, o * 3), 3)); return g })()
const antlers = new THREE.InstancedMesh(antlerGeo, lam(0xd9c9a3), 40); antlers.count = 0; antlers.frustumCulled = false; antlers.castShadow = true; scene.add(antlers)
// 姿勢ごとの頭のてっぺん（体の前の方で一番高い所）。角をそこへ置く
const HEADTOP = {}
for (const n of baked.names) { const pa = baked.geos[n].attributes.position; let mz = -9; for (let i = 0; i < pa.count; i++) mz = Math.max(mz, pa.getZ(i))
  let ty = -9, tz = 0; for (let i = 0; i < pa.count; i++) if (pa.getZ(i) > mz - 0.3 && pa.getY(i) > ty) { ty = pa.getY(i); tz = pa.getZ(i) } HEADTOP[n] = [tz, ty] }
function placeAntlers() {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(); let n = 0
  for (const d of S.deer) { if (d.kind !== 'boss' || !d.inst || n >= 40) continue; const m = d.inst, sz = m.s
    const ht = HEADTOP[m.pose] || HEADTOP.idle, fw = (ht[0] - 0.06) * sz, y = (ht[1] - 0.02) * sz + (m.y || 0)
    e.set(0, m.yaw, 0); q.setFromEuler(e); p.set(m.x + Math.sin(m.yaw) * fw, y, m.z + Math.cos(m.yaw) * fw); sc.setScalar(sz * 0.95); m4.compose(p, q, sc); antlers.setMatrixAt(n++, m4) }
  antlers.count = n; antlers.instanceMatrix.needsUpdate = true
}
// コスプレの人: 茶色の着ぐるみ・角のカチューシャ。野良の時は四つ足のふり（前かがみで低く）、列に入ると一人だけ二本足で歩き、たまに振り向いて写真を撮る
const COS_POOL = []
function cosPerson() {
  let c = COS_POOL.find(x => !x.o.visible); if (c) { c.o.visible = true; return c }
  c = person(COS_POOL.length % 2); dress(c.o, 0x8a5a36)
  const head = c.o.getObjectByName('Head'), s = 1 / c.o.scale.x
  if (head) { for (const sd of [-1, 1]) { const a = new THREE.Mesh(antlerGeo, lam(0xd9c9a3)); a.scale.setScalar(s * 0.8); a.position.set(sd * 0.02 * s, 0.16 * s, 0); a.rotation.z = sd * 0.1; head.add(a) }
    for (const sd of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 5), lam(0x8a5a36)); ear.scale.setScalar(s); ear.position.set(sd * 0.1 * s, 0.13 * s, 0); ear.rotation.z = -sd * 1.1; head.add(ear) } }
  const hand = c.o.getObjectByName('Wrist.R'); if (hand) { const ph = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.012), lam(0x1d1d22)); ph.scale.setScalar(s); ph.position.set(0, 0.08 * s, 0.03 * s); hand.add(ph) }
  c.o.traverse(o => { if (o.isMesh) o.castShadow = true })
  COS_POOL.push(c); return c
}
function drawCos(d, dt) {
  const c = d.cos, o = c.o, lined = d.st === 'line', moving = lined || (d.sx || 0) > 0.3
  o.position.set(d.x, 0, d.z); o.rotation.y = d.yaw
  // 野良の時と、ついてくる途中は四つ足のふり（前に深くかがむ）。列に入ると立って歩く
  const pretend = !lined && d.st !== 'mob'
  o.rotation.x = pretend ? 0.95 : 0; o.position.y = pretend ? -0.32 : 0
  d.camT = (d.camT || 0) - dt
  if (lined && d.camT < -5 - (d.ph % 3)) d.camT = 1.1
  if (lined && d.camT > 0) { c.play('Wave'); o.rotation.y = d.yaw + Math.PI * 0.85 }
  else c.play(moving ? 'Walk' : 'Idle')
  d.ph += dt; c.mixer.update(dt)
}
function heads(w) { let n = 0; for (const d of w.line) n += d.kind === 'boss' ? 3 : 1; return n }
function walkers() { return [S, ...S.rivals.filter(r => r.alive)] }
function freeSpot(minD = 6) {
  for (let k = 0; k < 40; k++) {
    const a = S.R() * 6.283, r = Math.sqrt(S.R()) * (ARENA - 2), x = Math.cos(a) * r, z = Math.sin(a) * r
    if (walkers().some(w => Math.hypot(x - w.px, z - w.pz) < minD)) continue
    if (OBS.some(o => Math.hypot(x - o.x, z - o.z) < o.r + 1)) continue
    return [x, z]
  }
  return [0, -ARENA + 4]
}
function spawn() {
  const r = S.R(), [x, z] = freeSpot()
  if (r < 0.14) { const g = ++S.grp, n = 4 + Math.floor(S.R() * 2); for (let i = 0; i < n; i++) addDeer('herd', x + (S.R() - 0.5) * 2, z + (S.R() - 0.5) * 2, g) }
  else if (r < 0.3) addDeer('kid', x, z)
  else if (r < 0.325) addDeer('boss', x, z)
  else addDeer('norm', x, z)
}
// 相手の観光客は常に2人（枠が2つ）。倒れたら少し間を置いて、その枠に新しい観光客が入る
// 枠の動かし手 ctrl は 'ai'（この版はすべて AI）。オンライン版では人が入ると枠の ctrl を 'human' に差し替え、その人の向き（remoteAim）で動かす
const RIVAL_SLOTS = 2, RESPAWN = 3
// 相手の性格: 慎重（外周を回る）・攻め（前を横切ってくる）・食いしん坊（鹿の多い所へ突っ込む）
const PERS = ['careful', 'cutter', 'glutton']
function addRival(slot) {
  const a = S.R() * 6.283, x = Math.cos(a) * (ARENA - 3), z = Math.sin(a) * (ARENA - 3)
  const pool = RIVAL_POOL[slot]
  const w = { rival: true, ctrl: 'ai', remoteAim: null, slot, name: 'ABCDEFGHJKLMNPQRSTUVWXYZ'[S.rivalN % 24], col: RIVAL_COL[slot], pers: PERS[(S.rivalN + slot) % 3], px: x, pz: z, face: Math.atan2(-x, -z), trail: [{ x, z, d: 0 }], td: 0, line: [], alive: true, best: 0, aim: Math.atan2(-x, -z), next: 0, q: [], R: rng(S.seed * 31 + S.rivalN * 7 + slot), orbit: a }
  S.rivals[slot] = w; S.rivalN++
  if (!S.sim) { pool.p.o.visible = true; pool.ring.visible = true; pool.p.play('Walk'); if (!pool.tag) { pool.tag = document.createElement('div'); pool.tag.className = 'rtag'; pool.tag.style.background = '#' + new THREE.Color(pool.col).getHexString() + 'dd'; $('#app').appendChild(pool.tag) } pool.tag.textContent = L[lang].rname(w.name); pool.tag.hidden = false }
  return w
}

// ---- 開始・終わり ----
function start(seed, opt = {}) {
  herd.deer.length = 0
  for (const r of RIVAL_POOL) { r.p.o.visible = false; r.ring.visible = false; if (r.tag) r.tag.hidden = true }
  seed = seed ?? (Date.now() & 0xffffff)
  S = { R: rng(seed), seed, t: 0, px: 0, pz: 6, vx: 0, vz: 0, face: Math.PI, deer: [], line: [], trail: [{ x: 0, z: 6, d: 0 }], td: 0, best: 0, over: false, sim: !!opt.sim, preview: !!opt.preview, inp: { x: 0, y: 0 }, grp: 0, spots: 0, spotSeen: {}, camx: 0, camz: 6, camd: 24, photo: null, photoCap: '', snapAt: -1, events: [], why: '', rivals: [], rivalN: 0, kos: 0, throws: 3, newT: 0 }
  S.cosAt = S.R() < 0.25 ? 15 + S.R() * 60 : 1e9   // 本人「稀に」: 4回に1回くらい
  for (const c of COS_POOL) c.o.visible = false
  if (opt.net) { S.net = true; S.myId = opt.net.id; S.px = opt.net.x; S.pz = opt.net.z; S.face = opt.net.f; S.trail = [{ x: S.px, z: S.pz, d: 0 }]; S.camx = S.px; S.camz = S.pz; S.dmap = new Map(); S.rem = new Map(); S.repT = 0; S.clk = null }
  else for (let i = 0; i < 20; i++) spawn()
  if (opt.preview) {
    // タイトルの見本: 観光客の後ろに、きれいな弧で続く行列
    for (let i = 0; i < 16; i++) { const d = S.deer[i]; S.line.push(d); d.st = 'line' }
    S.trail = []; let dd = 0, px = null, pz = null
    for (let a = -2.2; a <= 1.57; a += 0.04) { const x = Math.cos(a) * 9, z = -3 + Math.sin(a) * 9; if (px !== null) dd += Math.hypot(x - px, z - pz); S.trail.push({ x, z, d: dd }); px = x; pz = z }
    const n = S.trail.length, a1 = S.trail[n - 2], a2 = S.trail[n - 1]
    S.td = dd; S.px = a2.x; S.pz = a2.z; S.face = Math.atan2(a2.x - a1.x, a2.z - a1.z); S.camx = S.px; S.camz = S.pz
    placeLine(S); setTimeout(warmSnap, 400); return
  }
  warmSnap()
  if (!S.net) for (let i = 0; i < RIVAL_SLOTS; i++) addRival(i)
  if (!S.sim) {
    Snd.init(); Snd.loop('amb', './snd/birds.mp3', 0.28); Snd.loop('wind', './snd/wind.mp3', 0.08)
    show('none'); for (const id of ['#hud', '#pad', '#count', '#throw']) $(id).hidden = false; $('#topbtn').hidden = true
    hint(T('hint')); S.hintT = 6; setCount()
  }
}
function hint(t) { const h = $('#hint'); h.innerHTML = t || ''; h.hidden = !t }
function msg(t, ms = 900, small = '') { ms = Math.min(ms, 1100); const m = $('#msg'); m.textContent = t; m.classList.add('on'); clearTimeout(msg.t); msg.t = setTimeout(() => m.classList.remove('on'), ms) }
function warn(t) { const w = $('#warn'); if (t) { w.textContent = t; w.classList.add('on') } else w.classList.remove('on') }
function setCount() { $('#cnum').textContent = heads(S); $('#best').textContent = S.best; $('#kos').textContent = S.kos; const tb = $('#throw'); tb.querySelector('b').textContent = S.throws; tb.disabled = S.throws <= 0 }
// 相手が倒れた: その列の鹿は散って、近くの鹿としてまた拾える
function rivalDown(w, why, by) {
  if (!w.alive) return
  w.alive = false; S.events.push(['ko', +S.t.toFixed(2), w.name, why, w.line.length, by === S ? 'me' : by ? by.name : ''])
  const n = w.line.length
  // 2026-12-06 本人「人が死んだ時、ついてきてた鹿達の9割は場外へ退散していくように」: 1割だけ散って残り、9割は柵の外へ走って消える
  const stay = new Set([...w.line].sort(() => S.R() - 0.5).slice(0, Math.round(n * 0.1)))
  for (const d of w.line) { if (!stay.has(d)) { leaveDeer(d); continue } d.st = 'wander'; d.grace = 0.6; d.t = 0; d.excite = 3; const a = S.R() * 6.283; d.tx = clamp(d.x + Math.cos(a) * 2, -ARENA + 2, ARENA - 2); d.tz = clamp(d.z + Math.sin(a) * 2, -ARENA + 2, ARENA - 2); d.walk = true }
  w.line = []
  if (by === S) S.kos++
  if (!S.sim) {
    const pool = RIVAL_POOL[w.slot]; pool.p.play('HitRecieve'); setTimeout(() => { if (!w.alive && S && S.rivals[w.slot] === w) { pool.p.o.visible = false; pool.ring.visible = false; if (pool.tag) pool.tag.hidden = true } }, 1400)
    if (by === S) sfx('ok', { vol: 0.5 }); setCount()
  }
  w.respawnT = S.t + RESPAWN
}
// 自分の終わり: 鹿たちがせんべいを持った人に群がる（暗くしない・止めない）
function out(why, by) {
  if (S.over) return
  S.over = true; S.why = why; S.events.push(['out', +S.t.toFixed(2), why, heads(S)])
  S.cosIn = S.line.some(d => d.kind === 'cos')
  if (!S.sim && heads(S) > (S.photoN || 0) * (S.photoSpot ? 1.4 : 1)) snapTop(null)
  for (const d of S.line) { d.st = 'mob'; d.t = 0; const a = S.R() * 6.283, r = 0.7 + S.R() * 1.4; d.tx = S.px + Math.cos(a) * r; d.tz = S.pz + Math.sin(a) * r }
  for (const d of S.deer) if (d.st !== 'mob' && d.st !== 'line' && Math.hypot(d.x - S.px, d.z - S.pz) < 8) { d.st = 'mob'; const a = S.R() * 6.283, r = 1.5 + S.R() * 2; d.tx = S.px + Math.cos(a) * r; d.tz = S.pz + Math.sin(a) * r }
  S.result = { best: S.best, why, spots: S.spots, kos: S.kos, t: Math.round(S.t), time: S.t, by: by ? by.name : '' }
  // オンライン: 倒れたことと、ぶつかった相手をサーバーへ（部屋の枠が空く）。ロボットの広場で倒れた時は、結果を見ている間は入場させない
  if (S.net && NET) NET.send({ o: [why, by && by.id ? by.id : 0] }); else if (NET) NET.send({ rest: 1 })
  window.__sgResult = S.result
  if (S.sim) return
  sfx('ng', { vol: 0.6 }); sfx('crunch', { vol: 0.7 })
  if (me) me.play('HitRecieve')
  for (const id of ['#pad', '#stick', '#throw']) $(id).hidden = true; warn(''); hint('')
  msg(why === 'self' ? T('hitSelf') : why === 'line' ? L[lang].hitLine(wname(by)) : why === 'head' ? L[lang].hitHead(wname(by)) : T('hitWall'), 1800)
  setTimeout(() => { $('#hud').hidden = true; $('#count').hidden = true; for (const r of RIVAL_POOL) if (r.tag) r.tag.hidden = true; fillResult(); show('result'); $('#topbtn').hidden = false }, 2000)
}
function fmtT(t) { t = Math.floor(t); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') }
function rankOf(n) { return n >= 80 ? 4 : n >= 50 ? 3 : n >= 25 ? 2 : n >= 8 ? 1 : 0 }
function fillResult() {
  const r = S.result; if (!r) return
  $('#rtitle').textContent = T('rtitle'); $('#rcount').textContent = r.best; $('#rrank').textContent = L[lang].ranks[rankOf(r.best)]
  $('#rnote').textContent = L[lang].note(r.kos, fmtT(r.time), r.spots) + (S.cosIn ? '\n' + T('cosNote') : '')
  finishPhoto().then(u => { if (u) $('#rphoto').src = u })
  $('#rcap').textContent = L[lang].cap(S.photoN || r.best, S.photoSpot ? L[lang].spots[S.photoSpot] : '')
}
// 記念写真: 列の先頭（観光客とせんべい）の少し前から斜めに見下ろし、列が奥へ続く構図。頭数を写真の中に大きく
const topCam = new THREE.PerspectiveCamera(50, 1, 0.5, 300)
function snapTop(spotId) {
  if (S.sim || !S.line.length) return
  const fx = Math.sin(S.face), fz = Math.cos(S.face), n = S.line.length
  const mid = S.line[Math.min(n - 1, 8)]
  topCam.fov = 55; topCam.aspect = 1; topCam.updateProjectionMatrix()
  topCam.position.set(S.px + fx * 4.2 + fz * 1.2, 3.4, S.pz + fz * 4.2 - fx * 1.2); topCam.lookAt((S.px + mid.x) / 2, 0.6, (S.pz + mid.z) / 2)
  // 遊んでいる途中に撮るので、描画を止めない: 下ごしらえの板は使い回し、画素は非同期で読み、JPEG にするのは結果の時だけ
  // （2026-12-05 本人「繋がった瞬間に少し固まることある」。毎回の板作り・同期の読み出し・toDataURL が原因）
  const W = 640, rt = snapRT || (snapRT = new THREE.WebGLRenderTarget(W, W))
  const fog = scene.fog; scene.fog = new THREE.Fog(fog.color, 40, 140)
  renderer.setRenderTarget(rt); renderer.render(scene, topCam); renderer.setRenderTarget(null); scene.fog = fog
  const shot = { px: new Uint8Array(W * W * 4), n, ready: null }
  S.photoN = heads(S); S.photoSpot = spotId || null; S.photo = null; S.shot = shot
  shot.ready = renderer.readRenderTargetPixelsAsync ? renderer.readRenderTargetPixelsAsync(rt, 0, 0, W, W, shot.px).catch(() => renderer.readRenderTargetPixels(rt, 0, 0, W, W, shot.px)) : Promise.resolve(renderer.readRenderTargetPixels(rt, 0, 0, W, W, shot.px))
}
let snapRT = null
// 写真の板と描き方の下ごしらえを、遊び始めの1回で済ませる（最初の写真＝5頭の瞬間に固まらないように）
function warmSnap() {
  if (snapRT) return
  snapRT = new THREE.WebGLRenderTarget(640, 640)
  topCam.fov = 55; topCam.aspect = 1; topCam.updateProjectionMatrix(); topCam.position.set(0, 3.4, 6); topCam.lookAt(0, 0.6, 0)
  const fog = scene.fog; scene.fog = new THREE.Fog(fog.color, 40, 140)
  renderer.setRenderTarget(snapRT); renderer.render(scene, topCam); renderer.setRenderTarget(null); scene.fog = fog
  const px = new Uint8Array(4); if (renderer.readRenderTargetPixelsAsync) renderer.readRenderTargetPixelsAsync(snapRT, 0, 0, 1, 1, px).catch(() => {})
}
// 結果の時に写真を JPEG にする（遊んでいる間は作らない）
async function finishPhoto() {
  if (S.photo) return S.photo
  const sh = S.shot; if (!sh) return null
  await sh.ready
  const W = 640, c = document.createElement('canvas'); c.width = c.height = W
  const g = c.getContext('2d'), img = g.createImageData(W, W)
  for (let y = 0; y < W; y++) img.data.set(sh.px.subarray((W - 1 - y) * W * 4, (W - y) * W * 4), y * W * 4)
  g.putImageData(img, 0, 0)
  g.font = '900 120px "Hiragino Mincho ProN","Yu Mincho",serif'; g.textAlign = 'left'; g.lineJoin = 'round'
  const txt = String(sh.n), unit = lang === 'ja' ? '頭' : ' deer'
  g.lineWidth = 14; g.strokeStyle = '#3b2810'; g.fillStyle = '#fff8e6'
  g.strokeText(txt, 30, W - 40); g.fillText(txt, 30, W - 40)
  const w = g.measureText(txt).width; g.font = '900 48px "Hiragino Mincho ProN",serif'; g.lineWidth = 8; g.strokeText(unit, 40 + w, W - 44); g.fillText(unit, 40 + w, W - 44)
  if (S.shot !== sh) return S.photo
  S.photo = c.toDataURL('image/jpeg', 0.86); return S.photo
}
$('#share').addEventListener('click', async () => {
  const url = location.origin + location.pathname, text = L[lang].share(S.result.best, S.result.kos) + '\n#奈良鹿大行列遊戯'
  try { await finishPhoto(); if (S.photo && navigator.canShare) { const blob = await (await fetch(S.photo)).blob(), f = new File([blob], 'deer-parade.jpg', { type: 'image/jpeg' }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: text + ' ' + url }); return } } } catch (e) { if (e && e.name === 'AbortError') return }
  window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url), '_blank')
})

// ---- 入力: 触った所に出るスティック（向きだけ）・せんべいを投げるボタン ----
const pad = $('#pad'), stick = $('#stick'), knob = stick.firstElementChild, STICK_R = 52; let fp = null
pad.addEventListener('pointerdown', e => {
  if (!S || S.over || fp) return; e.preventDefault()
  fp = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { pad.setPointerCapture(e.pointerId) } catch (er) {}
  stick.hidden = false; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; knob.style.transform = ''
  if (S.hintT > 0) S.hintT = Math.min(S.hintT, 1)
})
pad.addEventListener('pointermove', e => {
  if (!fp || e.pointerId !== fp.id || !S) return
  let dx = e.clientX - fp.x, dy = e.clientY - fp.y; const L2 = Math.hypot(dx, dy)
  if (L2 > STICK_R) { dx = dx / L2 * STICK_R; dy = dy / L2 * STICK_R }
  knob.style.transform = `translate(${dx}px,${dy}px)`
  S.inp = L2 < 6 ? { x: 0, y: 0 } : { x: dx / STICK_R, y: dy / STICK_R }
})
function padUp(e) { if (!fp || e.pointerId !== fp.id) return; fp = null; stick.hidden = true; if (S) S.inp = { x: 0, y: 0 } }
pad.addEventListener('pointerup', padUp); pad.addEventListener('pointercancel', padUp); pad.addEventListener('lostpointercapture', padUp)
$('#throw').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); throwSenbei() })
// せんべいを1枚投げる（3回まで）: 近くの相手の列の後ろの鹿が何頭か、こちらの列へ走ってくる
function throwSenbei() {
  if (!S || S.over || S.throws <= 0) return false
  if (S.net) { if (!S.rivals.some(w => w.alive && w.line.length)) { sfx('ng', { vol: 0.4 }); return false } NET.send({ th: 1 }); S.throws--; S.events.push(['throw', +S.t.toFixed(2), '', 0]); if (me) me.play('Wave'); S.waveT = 0.7; sfx('crunch', { vol: 0.5 }); setCount(); return true }
  let best = null, bd = 9
  for (const w of S.rivals) if (w.alive) for (let i = Math.floor(w.line.length / 2); i < w.line.length; i++) { const d = w.line[i], L2 = Math.hypot(d.x - S.px, d.z - S.pz); if (L2 < bd) { bd = L2; best = w } }
  if (!best) { if (!S.sim) sfx('ng', { vol: 0.4 }); return false }
  const k = Math.min(best.line.length, 3 + Math.floor(best.line.length / 4)), took = best.line.splice(best.line.length - k)
  for (const d of took) { d.st = 'join'; d.to = S; d.alertT = 0.1 }
  S.throws--; S.events.push(['throw', +S.t.toFixed(2), best.name, k])
  if (!S.sim) { if (me) me.play('Wave'); S.waveT = 0.7; sfx('crunch', { vol: 0.5 }); setCount() }
  return true
}

// ---- 行列（自分も相手も同じ仕組み。通った道筋をきっちりたどる） ----
function trailAt(w, dist) {
  const target = w.td - dist, Tr = w.trail
  if (target <= 0) return Tr[0]
  let lo = 0, hi = Tr.length - 1
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (Tr[mid].d <= target) lo = mid; else hi = mid - 1 }
  const a = Tr[lo], b = Tr[Math.min(lo + 1, Tr.length - 1)]
  if (a === b || b.d === a.d) return a
  const k = (target - a.d) / (b.d - a.d); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }
}
function gapOf(w, n) { let g = GAP0; for (let j = 0; j < n; j++) g += w.line[j].kind === 'boss' ? SP * 1.5 : w.line[j].kind === 'kid' ? SP * 0.8 : SP; return g }
function placeLine(w) {
  let g = GAP0
  for (const d of w.line) {
    const p = trailAt(w, g), pp = trailAt(w, g + 0.4)
    d.x = p.x; d.z = p.z
    if (Math.hypot(p.x - pp.x, p.z - pp.z) > 0.01) d.yaw = Math.atan2(p.x - pp.x, p.z - pp.z)
    g += d.kind === 'boss' ? SP * 1.5 : d.kind === 'kid' ? SP * 0.8 : SP
  }
}
function obstacle(x, z, r) { for (const o of OBS) { const dx = x - o.x, dz = z - o.z, L2 = Math.hypot(dx, dz); if (L2 < o.r + r) return { o, dx, dz, L2 } } return null }
// 進む先の安全さ: 向き (vx,vz) へ look m 進む間の、柵・行列（自分の先頭3頭は除く）・ほかの人との一番近い距離
function clearance(w, vx, vz, look) {
  let m = 9
  for (let st = 0.5; st <= look; st += 0.5) {
    const x = w.px + vx * st, z = w.pz + vz * st
    m = Math.min(m, ARENA - 0.8 - Math.hypot(x, z))
    if (obstacle(x, z, 0.4)) m = Math.min(m, 0.6)
    for (const v of walkers()) {
      for (let i = v === w ? 3 : 0; i < v.line.length; i += 1) { const d = v.line[i]; const L2 = Math.hypot(d.x - x, d.z - z) - d.K.r - 0.3 * (st / look); if (L2 < m) m = L2 }
      // ほかの人の頭は、これから進む先（3m）まで列が伸びてくるつもりで見る
      if (v !== w) for (let k = 0; k <= 3; k += 0.75) { const L2 = Math.hypot(v.px + Math.sin(v.face) * k - x, v.pz + Math.cos(v.face) * k - z) - 0.8; if (L2 < m) m = L2 }
    }
  }
  return m
}
// 向きを決める（人の bot と相手の観光客で共通）: n 方向を見て、安全さと行きたい向きを比べる
function chooseDir(w, ax, az, look, ndir, wantW, prev) {
  let bestA = null, bestS = -1e9
  for (let k = 0; k < ndir; k++) {
    const a = k / ndir * Math.PI * 2, vx = Math.sin(a), vz = Math.cos(a), c = clearance(w, vx, vz, look)
    const edge = Math.hypot(w.px, w.pz) / ARENA, cen = edge > 0.6 ? -(vx * w.px + vz * w.pz) / (Math.hypot(w.px, w.pz) || 1) * (edge - 0.6) * 3 : 0
    const sc = cen + (c < 1.8 ? -10 + c : Math.min(c, 4) * 0.9) + (vx * ax + vz * az) * wantW + (prev ? (vx * prev.x + vz * prev.y) * 0.4 : 0)
    if (sc > bestS) { bestS = sc; bestA = [vx, vz] }
  }
  return bestA
}
function nearestFree(w, bonusGrp) {
  let best = null, bd = 1e9
  for (const d of S.deer) if (d.st === 'wander' && d.grace <= 0) { const L2 = Math.hypot(d.x - w.px, d.z - w.pz) - (bonusGrp && d.grp ? 2 : 0); if (L2 < bd) { bd = L2; best = d } }
  return best
}
// 相手の観光客の考え（0.3〜0.5秒おき・0.35秒ほど遅れて手が動く）
function rivalThink(w) {
  for (let j = w.q.length - 1; j >= 0; j--) if (w.q[j][0] <= S.t) { w.aim = w.q[j][1]; w.q.splice(j, 1) }
  if (S.t < w.next) return
  w.next = S.t + 0.3 + w.R() * 0.2
  let tx = 0, tz = 0
  if (w.pers === 'careful') { w.orbit += 0.25; tx = Math.cos(w.orbit) * 11; tz = Math.sin(w.orbit) * 11 }
  else if (w.pers === 'cutter' && !S.over && S.t > 12 && Math.hypot(S.px - w.px, S.pz - w.pz) < 10) { tx = S.px + Math.sin(S.face) * 4; tz = S.pz + Math.cos(S.face) * 4 }
  else { const d = nearestFree(w, true); if (d) { tx = d.x; tz = d.z } }
  let ax = tx - w.px, az = tz - w.pz; const al = Math.hypot(ax, az) || 1; ax /= al; az /= al
  const look = w.pers === 'careful' ? 5 : w.pers === 'cutter' ? 3.5 : 3
  const dir = chooseDir(w, ax, az, look, 12, w.pers === 'careful' ? 0.8 : 1.6, { x: Math.sin(w.face), y: Math.cos(w.face) })
  const j = (w.R() - 0.5) * 0.4, a = Math.atan2(dir[0], dir[1]) + j
  w.q.push([S.t + 0.3 + w.R() * 0.15, a])
}
// 歩く（自分も相手も）: 止まれない。曲がる速さに上限。速さは時間と列の長さで上がる
function walk(w, dt, want) {
  const herdN = w.line.reduce((a, d) => a + (d.kind === 'herd' ? 1 : 0), 0)
  const turn = 4.0 / (1 + w.line.length * 0.003 + herdN * 0.015)
  if (want != null) { let df = want - w.face; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; w.face += clamp(df, -turn * dt, turn * dt) }
  const sp = Math.min(4.2, WALK + S.t * 0.0065 + w.line.length * 0.0095) * (w.rival ? 0.93 : 1)
  w.vx = Math.sin(w.face) * sp; w.vz = Math.cos(w.face) * sp
  w.px += w.vx * dt; w.pz += w.vz * dt
  for (let k = 0; k < 2; k++) { const h = obstacle(w.px, w.pz, 0.35); if (h) { const l = h.L2 || 1; w.px = h.o.x + h.dx / l * (h.o.r + 0.36); w.pz = h.o.z + h.dz / l * (h.o.r + 0.36) } }
  const last = w.trail[w.trail.length - 1], dd = Math.hypot(w.px - last.x, w.pz - last.z)
  if (dd > 0.08) { w.td += dd; w.trail.push({ x: w.px, z: w.pz, d: w.td }); const keep = w.td - (gapOf(w, w.line.length) + 8); while (w.trail.length > 900 && w.trail[1].d < keep) w.trail.shift() }
}

function update(dt) {
  if (!S || S.preview) return
  if (S.net) { updateNet(dt); return }
  if (S.over) { mobStep(dt); return }
  S.t += dt
  if (S.bot) S.bot(dt)
  // 自分
  const mag = Math.min(1, Math.hypot(S.inp.x, S.inp.y))
  // 指が少しでも動けば（8px）その向きへ曲がり始める
  walk(S, dt, mag > 0.01 ? Math.atan2(S.inp.x, S.inp.y) : null)
  // 相手
  for (const w of S.rivals) if (w.alive) { if (w.ctrl === 'ai') rivalThink(w); walk(w, dt, w.ctrl === 'ai' ? w.aim : w.remoteAim) }
  for (const w of walkers()) placeLine(w)
  // ぶつかり: 頭が柵・自分の列（先頭3頭は除く）・ほかの人の列に当たったら、その人が倒れる。頭どうしは列の短い方が倒れる
  let close = 99
  const W = walkers()
  for (const w of W) {
    if (w !== S && !w.alive) continue
    let hit = null
    // 柵: ぶつかってもアウトにしない。内側へ押し戻し、向きを柵に沿う方へ変える（2026-12-05 本人「さくにぶつかるのはいいよ」）
    { const r = Math.hypot(w.px, w.pz); if (r > ARENA - 0.5) { const k = (ARENA - 0.5) / r, nx = w.px / r, nz = w.pz / r; w.px *= k; w.pz *= k
      const fx = Math.sin(w.face), fz = Math.cos(w.face), tx = -nz, tz = nx, s = fx * tx + fz * tz >= 0 ? 1 : -1
      w.face = Math.atan2(tx * s - nx * 0.15, tz * s - nz * 0.15)
      // 柵に当たると、列の後ろの鹿が驚いて離れる（3頭か列の4分の1の多い方。柵に沿って歩くだけで安全にならないように）
      if (!(w.wallT > S.t) && w.line.length) { w.wallT = S.t + 0.9; const lost = w.line.splice(Math.max(0, w.line.length - Math.max(3, Math.ceil(w.line.length * 0.35)))); for (const d of lost) { d.st = 'wander'; d.grace = 3; d.t = 0; d.excite = 2; const a = S.R() * 6.283; d.tx = clamp(d.x + Math.cos(a) * 2 - nx * 2, -ARENA + 2, ARENA - 2); d.tz = clamp(d.z + Math.sin(a) * 2 - nz * 2, -ARENA + 2, ARENA - 2); d.walk = true }
        S.events.push(['wall', +S.t.toFixed(2), w === S ? 'me' : w.name, lost.length]) } } }
    for (const v of W) {
      if (hit) break
      for (let i = v === w ? 3 : 0; i < v.line.length; i++) { const d = v.line[i], L2 = Math.hypot(d.x - w.px, d.z - w.pz) - d.K.r; if (w === S) close = Math.min(close, L2); if (L2 < 0.32) { hit = [v === w ? 'self' : 'line', v]; break } }
      if (!hit && v !== w && Math.hypot(v.px - w.px, v.pz - w.pz) < 0.6 && v.line.length > w.line.length + 2) hit = ['head', v]
    }
    if (hit) { if (w === S) { out(hit[0], hit[1]); return } rivalDown(w, hit[0], hit[1]) }
  }
  // 野良の鹿: 一番近い人に気づくと走ってきて、その人の列の後ろにつく
  let gone = null
  for (const d of S.deer) {
    if (d.st === 'line' || d.st === 'mob') continue
    if (d.st === 'leave') { mover(d, d.tx, d.tz, d.K.run * d.spd, dt); if (Math.hypot(d.x, d.z) > LEAVE_R) (gone = gone || []).push(d); continue }
    d.grace = Math.max(0, d.grace - dt); if (d.excite > 0) d.excite -= dt
    if (d.st === 'wander') {
      d.t -= dt
      if (d.t <= 0) { const a = S.R() * 6.283, r = 2 + S.R() * 4; d.tx = clamp(d.x + Math.cos(a) * r, -ARENA + 2, ARENA - 2); d.tz = clamp(d.z + Math.sin(a) * r, -ARENA + 2, ARENA - 2); d.t = 2 + S.R() * 4; d.walk = S.R() < 0.5 }
      if (d.walk) mover(d, d.tx, d.tz, 0.8, dt)
      if (d.grace <= 0) {
        let to = null, bd = d.K.notice * (d.excite > 0 ? 1.6 : 1)
        for (const w of W) { const L2 = Math.hypot(w.px - d.x, w.pz - d.z); if (L2 < bd) { bd = L2; to = w } }
        if (to) {
          const grp = d.grp ? S.deer.filter(o => o.grp === d.grp && o.st === 'wander') : [d]
          for (const o of grp) { o.st = 'join'; o.to = to; o.alertT = 0.25 + S.R() * 0.2; o.perk = 0.7 }
        }
      }
    } else if (d.st === 'join') {
      const w = d.to
      if (!w || (w !== S && !w.alive)) { d.st = 'wander'; d.to = null; continue }
      d.alertT -= dt
      const tail = w.line.length ? w.line[w.line.length - 1] : { x: w.px, z: w.pz }
      if (d.alertT <= 0) mover(d, tail.x, tail.z, d.K.run * (S.pace || 1), dt)
      if (Math.hypot(tail.x - d.x, tail.z - d.z) < 1.2) {
        w.line.push(d); d.st = 'line'
        if (w === S) { if (heads(S) > S.best) { S.best = heads(S); if (S.best % 10 === 0 || S.best === 5) S.snapAt = S.t + 0.1 } if (!S.sim) { setCount(); if (d.kind === 'boss') { sfx('step', { vol: 0.7, rate: 0.55 }); setTimeout(() => sfx('step', { vol: 0.6, rate: 0.5 }), 180) } else sfx('step', { vol: 0.22 }) } }
      } else if (Math.hypot(w.px - d.x, w.pz - d.z) > d.K.notice * 4) { d.st = 'wander'; d.to = null }
    }
  }
  if (gone) for (const d of gone) removeDeer(d)
  // 名所の前を長い行列で通る: 記念写真と見物の鹿（自分だけ）
  for (const sp of SPOTS) {
    const inside = Math.hypot(S.px - sp.x, S.pz - sp.z) < sp.r
    if (inside && !sp.inside && S.line.length >= 8 && !(S.spotSeen[sp.id] > S.t - 20)) {
      S.spotSeen[sp.id] = S.t; S.spots++; S.events.push(['spot', +S.t.toFixed(2), sp.id, S.line.length])
      if (!S.sim) { sfx('ok', { vol: 0.5 }); snapTop(sp.id) }
      for (let i = 0; i < 2; i++) { const [x, z] = freeSpot(3); const d = addDeer('norm', x, z); d.st = 'join'; d.to = S; d.alertT = 0 }
    }
    sp.inside = inside
  }
  // 倒れた枠には、少し間を置いて新しい観光客が入ってくる（相手はいつも2人）
  for (const w of S.rivals) if (!w.alive && S.t >= w.respawnT) { addRival(w.slot) }
  // 時間制限は無し。続くほど鹿が増え（出てくる間が短く・上限も上がる）、走ってくる鹿も速くなる
  S.pace = 1 + Math.min(0.7, S.t / 240)
  if (S.t >= S.cosAt) { S.cosAt = 1e9; const [x, z] = freeSpot(7); addDeer('cos', x, z) }
  // 2026-12-05 本人「鹿が集まる速度が早すぎる。列が簡単に長くなる」→ 気づく距離・走る速さ・出てくる間隔をゆるめた
  if (S.R() < dt / Math.max(0.6, 2.0 - S.t / 120) && S.deer.length < Math.min(380, 240 + S.t * 0.6)) spawn()
  if (!S.sim) {
    if (S.hintT > 0) { S.hintT -= dt; if (S.hintT <= 0) hint('') }
    const nx = SPOTS.find(sp => Math.hypot(S.px - sp.x, S.pz - sp.z) < sp.r + 6 && !(S.spotSeen[sp.id] > S.t - 20))
    $('#spot').textContent = ''
    if (S.waveT > 0) S.waveT -= dt
  }
}
function mover(d, tx, tz, sp, dt) {
  const dx = tx - d.x, dz = tz - d.z, L2 = Math.hypot(dx, dz); if (L2 < 0.05) { d.sx = 0; return }
  const ty = Math.atan2(dx, dz); let dy = ty - d.yaw; while (dy > Math.PI) dy -= 6.283; while (dy < -Math.PI) dy += 6.283; d.yaw += clamp(dy, -8 * dt, 8 * dt)
  const v = Math.min(sp, L2 / dt); d.x += Math.sin(d.yaw) * v * dt; d.z += Math.cos(d.yaw) * v * dt; d.sx = v
  const h = obstacle(d.x, d.z, d.K.r * 0.6); if (h) { const l = h.L2 || 1; d.x = h.o.x + h.dx / l * (h.o.r + d.K.r * 0.6); d.z = h.o.z + h.dz / l * (h.o.r + d.K.r * 0.6) }
}
function mobStep(dt) { S.t += dt; for (const d of S.deer) if (d.st === 'mob') { mover(d, d.tx, d.tz, d.K.run, dt); if (Math.hypot(d.tx - d.x, d.tz - d.z) < 0.1) d.yaw = Math.atan2(S.px - d.x, S.pz - d.z) } }


// ---- オンライン（online.tom3games.com）----
// 部屋は1つ・人は5人まで。満員・つながらない・今日の枠を使い切った時は、ロボットだけの広場で遊んで空きを待つ
// サーバーが決める: 鹿・ロボット・だれの列にどの鹿がいるか。自分の頭の位置とぶつかりは、この端末が決めて送る
let NET = null, netWait = null
const wname = w => w && w.human ? (w.hname || L[lang].guest) : L[lang].rname(w ? w.name : '')
function myName() { return ($('#pname').value || '').trim() }
// 最初の返事（入場・満員・使えない）を待つ。2.5秒で返らなければロボットの広場へ
function netAsk(first) {
  return new Promise(ok => {
    netWait = ok
    if (NET && NET.open) { NET.send({ again: 1 }) }
    else if (first || !NET || NET.closed) { if (NET) NET.close(); NET = connect(myName(), onNet); if (!NET) { netWait = null; ok(null); return } }
    setTimeout(() => { if (netWait === ok) { netWait = null; ok(null) } }, 2500)
  })
}
function onNet(m) {
  if (!m.bin) (window.__netLog = window.__netLog || []).push((S ? S.t.toFixed(1) : '-') + ':' + m.t)
  if (m.t === 'in') { const w = netWait; netWait = null; if (w) w(m); else enterNet(m); return }
  if (m.t === 'wait' || m.t === 'off') { if (m.t === 'off') { NET && NET.close(); NET = null } const w = netWait; netWait = null; if (w) w(null); return }
  if (m.t === 'lost') { NET = null; const w = netWait; netWait = null; if (w) w(null); if (S && S.net) netLost(); return }
  if (m.t === 'idle') { if (S && S.net) netLost(); if (NET) NET.send({ again: 1 }); return }
  if (!S || !S.net) return
  if (m.bin) netState(m)
  else if (m.t === 'names') { S.names = new Map(m.l.map(([id, n, h, bn]) => [id, { n, h, bn }])); for (const w of S.rem.values()) nameW(w) }
  else if (m.t === 'ev') for (const e of m.l) {
    if (e.t === 'ko') {
      if (e.by === S.myId && e.who !== S.myId) { S.kos++; sfx('ok', { vol: 0.5 }); setCount() }
      const w = S.rem.get(e.who); if (w && !S.sim) { const pool = RIVAL_POOL[w.slot]; pool.p.play('HitRecieve'); w.downT = performance.now() }
      S.events.push(['ko', +S.t.toFixed(2), w ? w.name : '', e.why, 0, e.by === S.myId ? 'me' : ''])
    }
  }
}
// ロボットの広場で遊んでいる最中に空きが出た: 安全な所から入り直す
function enterNet(m) {
  if (!S || S.over || S.net || S.preview) { if (NET) NET.send({ o: ['self', 0] }); return }
  start(null, { net: m }); msg(T('enter'), 1100)
}
function remote(id, col) {
  let w = S.rem.get(id)
  if (!w) {
    w = { rival: true, ctrl: 'net', id, slot: col, col: RIVAL_COL[col], name: '', px: 0, pz: 0, face: 0, trail: [], td: 0, line: [], alive: true, buf: [], ids: [] }
    S.rem.set(id, w); S.rivals.push(w)
    const pool = RIVAL_POOL[col]
    if (pool && !S.sim) { pool.p.o.visible = true; pool.ring.visible = true; pool.p.play('Walk'); if (!pool.tag) { pool.tag = document.createElement('div'); pool.tag.className = 'rtag'; pool.tag.style.background = '#' + new THREE.Color(pool.col).getHexString() + 'dd'; $('#app').appendChild(pool.tag) } pool.tag.hidden = false }
    nameW(w)
  }
  return w
}
function nameW(w) { const n = S.names && S.names.get(w.id); if (n) { w.human = !!n.h; w.hname = n.n; w.name = n.bn || '' } const pool = RIVAL_POOL[w.slot]; if (pool && pool.tag) pool.tag.textContent = wname(w) }
function hideRemote(w) { const pool = RIVAL_POOL[w.slot]; if (pool) { pool.p.o.visible = false; pool.ring.visible = false; if (pool.tag) pool.tag.hidden = true } }
function setTrail(w, pts) { w.trail = []; w.td = 0; let px = null, pz = null; for (const [x, z] of pts) { if (px !== null) w.td += Math.hypot(x - px, z - pz); w.trail.push({ x, z, d: w.td }); px = x; pz = z } if (!w.trail.length) w.trail.push({ x: w.px, z: w.pz, d: 0 }) }
// サーバーの状態を受け取る（10回/秒）
function netState(m) {
  const now = performance.now() / 1000
  // 直近20回（約2秒）の差の一番小さい所に合わせる（サーバーの時計の進みが数%ずれても置いていかれない）
  S.offs = S.offs || []; S.offs.push(now - m.t); if (S.offs.length > 20) S.offs.shift(); S.clk = Math.min(...S.offs)
  for (const s of m.deer) {
    if (S.gone && S.gone.has(s.id)) continue
    let d = S.dmap.get(s.id)
    if (!d) { d = addDeer(s.kind, s.x, s.z); d.id = s.id; d.yaw = s.yaw; S.dmap.set(s.id, d) }
    d.nx = s.x; d.nz = s.z; d.nyaw = s.yaw; d.seen = now
    if (d.st !== 'mob') { if (s.st !== 'line' || d.st !== 'line') d.st = s.st === 'line' ? d.st : s.st }
  }
  const seen = new Set()
  for (const sw of m.walkers) {
    seen.add(sw.id)
    if (sw.id === S.myId) { S.ids = sw.line; continue }
    const w = remote(sw.id, sw.col)
    if (sw.alive && !w.alive) { w.alive = true; w.downT = 0; w.trail = []; w.buf = [] }
    w.alive = sw.alive; w.ids = sw.line
    w.buf.push([m.t, sw.x, sw.z, sw.f]); if (w.buf.length > 30) w.buf.shift()
    if (m.full && sw.trail) { w.px = sw.x; w.pz = sw.z; w.face = sw.f; setTrail(w, sw.trail) }
    if (!w.trail.length) { w.px = sw.x; w.pz = sw.z; w.face = sw.f; w.trail = [{ x: sw.x, z: sw.z, d: 0 }]; w.td = 0 }
  }
  for (const w of [...S.rem.values()]) if (!seen.has(w.id)) { hideRemote(w); S.rem.delete(w.id); S.rivals = S.rivals.filter(v => v !== w) }
}
// 列の中身を id から組み直す。新しく入った鹿は、今いる所から列の場所へ0.3秒で寄せる
function relink(w, ids) {
  const old = new Set(w.line), nl = []
  for (const id of ids || []) { const d = S.dmap.get(id); if (!d || d.st === 'mob') continue; if (!old.has(d)) d.jb = 0.3; d.st = 'line'; nl.push(d) }
  w.line = nl
}
function placeNet(w, dt) {
  const keep = w.line.map(d => d.jb > 0 ? [d.x, d.z] : null)
  placeLine(w)
  w.line.forEach((d, i) => { if (!keep[i]) return; const k = 1 - Math.max(0, d.jb -= dt) / 0.3; d.x = keep[i][0] + (d.x - keep[i][0]) * Math.min(1, k * 0.5 + 0.15); d.z = keep[i][1] + (d.z - keep[i][1]) * Math.min(1, k * 0.5 + 0.15) })
}
function interp(w, rt) {
  const B = w.buf; if (!B.length) return
  let i = B.length - 1; while (i > 0 && B[i - 1][0] > rt) i--
  const a = B[Math.max(0, i - 1)], b = B[i]
  if (rt >= b[0] || a === b) { w.px = b[1]; w.pz = b[2]; w.face = b[3]; return }
  const k = clamp((rt - a[0]) / Math.max(0.001, b[0] - a[0]), 0, 1); let df = b[3] - a[3]; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283
  w.px = a[1] + (b[1] - a[1]) * k; w.pz = a[2] + (b[2] - a[2]) * k; w.face = a[3] + df * k
}
function updateNet(dt) {
  if (S.over) mobStep(dt); else S.t += dt
  // ほかの人とロボット: 0.15秒前の位置を、前後の2つの状態から割り出して動かす。通った道はこちらで記録して列を並べる
  // 表示するサーバーの時刻は、ゲームの1コマごとに dt ずつ進め、届いた時刻との差を少しずつ詰める（画面の1枚ごとに跳ばない）
  // 画面が重くてゲームの時間が遅れた時は強めに追いつく（1秒以上ずれた時だけ一気に合わせる）
  const tgt = performance.now() / 1000 - (S.clk || 0) - 0.18, gap = tgt - S.rt
  S.rt = S.rt == null || Math.abs(gap) > 1 ? tgt : S.rt + dt + gap * Math.min(1, dt * (Math.abs(gap) > 0.1 ? 3 : 0.8))
  const rt = S.rt
  for (const w of S.rem.values()) {
    if (!w.alive) { if (w.downT && performance.now() - w.downT > 1400) hideRemote(w); w.line = []; continue }
    if (!S.sim) { const pool = RIVAL_POOL[w.slot]; if (pool && !pool.p.o.visible) { pool.p.o.visible = true; pool.ring.visible = true; if (pool.tag) pool.tag.hidden = false; pool.p.play('Walk') } }
    interp(w, rt)
    const last = w.trail[w.trail.length - 1], dd = Math.hypot(w.px - last.x, w.pz - last.z)
    if (dd > 0.08) { w.td += dd; w.trail.push({ x: w.px, z: w.pz, d: w.td }); const keep = w.td - (gapOf(w, w.line.length) + 8); while (w.trail.length > 900 && w.trail[1].d < keep) w.trail.shift() }
    relink(w, w.ids); placeNet(w, dt)
  }
  // 野良の鹿: 届いた位置へなめらかに寄せる
  const kk = Math.min(1, dt * 10), nowS = performance.now() / 1000
  // 場外へ退散した鹿: 柵の外まで行ったか、サーバーから届かなくなったら消す
  for (const d of [...S.dmap.values()]) if (d.st === 'leave' && (Math.hypot(d.x, d.z) > ARENA + 6.5 || nowS - (d.seen || nowS) > 1.5)) removeDeer(d)
  for (const d of S.dmap.values()) {
    if (d.st === 'line' || d.st === 'mob' || d.nx === undefined) continue
    const ox = d.x, oz = d.z
    d.x += (d.nx - d.x) * kk; d.z += (d.nz - d.z) * kk
    let dy = d.nyaw - d.yaw; while (dy > Math.PI) dy -= 6.283; while (dy < -Math.PI) dy += 6.283; d.yaw += dy * kk
    d.sx = Math.hypot(d.x - ox, d.z - oz) / Math.max(dt, 0.001)
  }
  if (S.over) { for (const w of S.rem.values()) if (w.alive) placeNet(w, dt); return }
  if (S.bot) S.bot(dt)
  const mag = Math.min(1, Math.hypot(S.inp.x, S.inp.y))
  walk(S, dt, mag > 0.01 ? Math.atan2(S.inp.x, S.inp.y) : null)
  // 自分の列: 増えたら音と数
  const before = S.line.length
  relink(S, S.ids); placeNet(S, dt)
  if (S.line.length > before && !S.sim) { if (heads(S) > S.best) { S.best = heads(S); if (S.best % 10 === 0 || S.best === 5) S.snapAt = S.t + 0.1 } const d = S.line[S.line.length - 1]; if (d && d.kind === 'boss') { sfx('step', { vol: 0.7, rate: 0.55 }); setTimeout(() => sfx('step', { vol: 0.6, rate: 0.5 }), 180) } else sfx('step', { vol: 0.22 }) }
  if (S.line.length !== before) setCount()
  // 柵: 押し戻して柵に沿わせる（列の後ろが離れるのはサーバーが決める）
  { const r = Math.hypot(S.px, S.pz); if (r > ARENA - 0.5) { const k = (ARENA - 0.5) / r, nx = S.px / r, nz = S.pz / r; S.px *= k; S.pz *= k; const fx = Math.sin(S.face), fz = Math.cos(S.face), tx = -nz, tz = nx, sg = fx * tx + fz * tz >= 0 ? 1 : -1; S.face = Math.atan2(tx * sg - nx * 0.15, tz * sg - nz * 0.15) } }
  // 位置を送る（4回/秒）
  S.repT -= dt; if (S.repT <= 0 && NET) { S.repT = 0.25; NET.send({ p: [+S.px.toFixed(2), +S.pz.toFixed(2), +S.face.toFixed(3), mag > 0.01 ? +Math.atan2(S.inp.x, S.inp.y).toFixed(3) : 9, +S.t.toFixed(3)] }) }
  // ぶつかり（自分だけ）: 自分の列（先頭3頭は除く）・ほかの人の列・頭どうしは列の短い方
  for (const v of [S, ...S.rem.values()]) {
    if (v !== S && !v.alive) continue
    for (let i = v === S ? 3 : 0; i < v.line.length; i++) { const d = v.line[i]; if (d.jb > 0) continue; if (Math.hypot(d.x - S.px, d.z - S.pz) - d.K.r < 0.32) { out(v === S ? 'self' : 'line', v === S ? null : v); return } }
    if (v !== S && Math.hypot(v.px - S.px, v.pz - S.pz) < 0.6 && v.line.length > S.line.length + 2) { out('head', v); return }
  }
  // 名所の前を長い行列で通る: 記念写真（見物の鹿はサーバーが出す）
  for (const sp of SPOTS) {
    const inside = Math.hypot(S.px - sp.x, S.pz - sp.z) < sp.r
    if (inside && !sp.inside && S.line.length >= 8 && !(S.spotSeen[sp.id] > S.t - 20)) { S.spotSeen[sp.id] = S.t; S.spots++; S.events.push(['spot', +S.t.toFixed(2), sp.id, S.line.length]); if (!S.sim) { sfx('ok', { vol: 0.5 }); snapTop(sp.id) } }
    sp.inside = inside
  }
  if (!S.sim) { if (S.hintT > 0) { S.hintT -= dt; if (S.hintT <= 0) hint('') } if (S.waveT > 0) S.waveT -= dt }
}
// 回線が切れた: 今の列のまま、ロボットの広場に切り替えて続ける（ほかの人は消え、鹿は自分で動き出す）
function netLost() {
  for (const w of S.rem.values()) hideRemote(w)
  S.net = false; S.rem.clear(); S.rivals = []; S.rivalN = 0
  for (const d of S.deer) { if (d.st !== 'line') d.st = 'wander'; d.to = null; d.t = 0; d.tx = d.x; d.tz = d.z; d.grace = d.grace || 0; d.excite = 0 }
  for (let i = 0; i < RIVAL_SLOTS; i++) addRival(i)
}

// ---- 描画 ----
let lastT = performance.now()
function render() {
  const now = performance.now(), rdt = Math.min(0.05, (now - lastT) / 1000); lastT = now
  if (S) {
    // カメラ: 列が絡み合うのが見える高さ。自分と広場の真ん中の間を見て、行列が長いほど引く
    const want = clamp(16 + S.line.length * 0.16, 16, 27), k = 0.7 + 0.2 * clamp(1 - S.line.length / 60, 0, 1)
    S.camd += (want - S.camd) * 0.03; S.camx += (S.px * k - S.camx) * 0.08; S.camz += (S.pz * k - S.camz) * 0.08
    // 主役が見える近さ。斜め後ろ上から（約55度）。列が長くなると少しずつ引く
    camera.position.set(S.camx, S.camd * 0.84, S.camz + S.camd * 0.6); camera.lookAt(S.camx, 0, S.camz - 1.5)
    if (me) { me.o.position.set(S.px, 0, S.pz); me.o.rotation.y = S.face; if (!S.over && !(S.waveT > 0)) me.play('Walk'); me.mixer.update(rdt) }
    meRing.position.set(S.px, 0.04, S.pz); meRing.visible = !S.preview
    for (const w of S.rivals) {
      if (!w) continue
      const pool = RIVAL_POOL[w.slot]
      pool.p.o.position.set(w.px, 0, w.pz); pool.p.o.rotation.y = w.face; pool.p.mixer.update(rdt); pool.ring.position.set(w.px, 0.04, w.pz)
      if (w.alive && pool.p.cur !== 'Walk') pool.p.play('Walk')
      if (pool.tag && !pool.tag.hidden) { const q = project(camera, stage.cv, w.px, 2.3, w.pz); pool.tag.style.left = q.x + 'px'; pool.tag.style.top = q.y + 'px'; pool.tag.style.opacity = w.alive ? 1 : 0.4 }
    }
    for (const d of S.deer) {
      if (d.cos) { drawCos(d, rdt); continue }
      const m = d.inst; if (!m) continue
      m.x = d.x; m.z = d.z
      // 列の鹿は歩くたびに少し跳ね、首を振る（一本の茶色い線に見えないように）
      const bob = d.st === 'line' || (d.sx || 0) > 1 ? Math.sin(d.ph * 2.3) : 0
      m.y = Math.abs(bob) * 0.07; m.pitch = bob * 0.06; m.yaw = d.yaw + Math.sin(d.ph * 1.1 + d.K.s * 9) * 0.06
      const moveSp = d.st === 'line' ? 3.5 : d.sx || 0
      d.ph += moveSp * rdt
      const free = d.st === 'wander' || d.st === 'join'
      m.color = free && d.st === 'wander' ? FREE_COL : null
      m.pose = d.st === 'mob' && !(d.sx > 0.3) ? 'eat' + (2 + Math.floor(S.t * 6 + d.ph) % 3) : d.st === 'join' && (d.perk = (d.perk || 0) - rdt) > 0 ? 'idle2' : moveSp > 2.6 ? 'run' + (Math.floor(d.ph * 1.6) % 8) : moveSp > 0.3 ? 'walk' + (Math.floor(d.ph * 3) % 8) : d.st === 'wander' ? 'eat' + (1 + Math.floor(S.t * 0.7 + d.ph) % 2) : 'idle'
    }
  }
  if (S) { markLines(); placeAntlers() }
  herd.update(); shadows.update(herd.deer); stage.render()
  if (S && S.snapAt > 0 && S.t >= S.snapAt) { S.snapAt = -1; if (!S.over && heads(S) > (S.photoN || 0) * (S.photoSpot ? 1.4 : 1)) snapTop(null) }
}
const dbg = loop(update, render)
// はじめる・もう一回: 部屋に空きがあれば入る。無ければロボットの広場で遊びながら空きを待つ（空いたら安全な所から入り直す）
async function go(first) {
  $('#start').disabled = true; $('#bAgain').disabled = true
  try { localStorage.setItem('sg_name', myName()) } catch (e) {}
  const [m] = await Promise.all([netAsk(first), PEOPLE ? null : peopleReady])
  $('#start').disabled = false; $('#bAgain').disabled = false
  start(null, m ? { net: m } : {})
}
try { $('#pname').value = localStorage.getItem('sg_name') || '' } catch (e) {}
$('#pname').placeholder = T('pname')
$('#start').addEventListener('click', () => go(true))
$('#howBtn').addEventListener('click', () => { $('#how').hidden = false })
$('#howClose').addEventListener('click', () => { $('#how').hidden = true })
$('#bAgain').addEventListener('click', () => { Snd.init(); go(false) })
start(5, { preview: true }); show('title'); hideLoad()

// ---- 人の速さの bot（検査用） ----
// avoid（上手い人）: 0.3〜0.5秒おきに見て、0.35〜0.7秒あとに手が動く。16方向を5m先まで見て、行列・柵・ほかの人をよけながら鹿のいる向きへ。相手の列の後ろが近ければせんべいを投げる
// novice（初めての人）: 反応が遅く（0.6〜1秒）、3m 先までしか見ず、8方向でざっくり曲げる
// greedy（集めるだけ）: 同じ速さで、近くの鹿へまっすぐ向かう／idle: 何もしない（まっすぐ歩くだけ）
function makeBot(mode, seed) {
  const R = rng(seed * 7 + 3), q = []
  let next = 0, dir = { x: 0, y: -1 }
  const later = (dly, f) => q.push([S.t + dly, f])
  return () => {
    for (let j = q.length - 1; j >= 0; j--) if (q[j][0] <= S.t) { const f = q[j][1]; q.splice(j, 1); f() }
    if (mode === 'idle') return
    S.inp = dir
    if (S.t < next) return
    const nov = mode === 'novice'
    next = S.t + (nov ? 0.45 + R() * 0.3 : 0.3 + R() * 0.2)
    const dly = nov ? 0.6 + R() * 0.4 : 0.35 + R() * 0.35
    const best = nearestFree(S, true)
    let ax = (best ? best.x : 0) - S.px, az = (best ? best.z : 0) - S.pz; const al = Math.hypot(ax, az) || 1; ax /= al; az /= al
    if (mode !== 'greedy') {
      const d2 = chooseDir(S, ax, az, nov ? 3 : 5, nov ? 8 : 16, 1.3 * Math.max(0.25, 1 - S.line.length / 45), dir)
      ax = d2[0]; az = d2[1]
      const j = (R() - 0.5) * (nov ? 0.4 : 0.25), c = Math.cos(j), s = Math.sin(j); const vx = ax * c - az * s, vz = ax * s + az * c; ax = vx; az = vz
      if (mode === 'avoid' && S.throws > 0 && R() < 0.5) { let near = false; for (const w of S.rivals) if (w.alive && w.line.length >= 8) for (let i = w.line.length >> 1; i < w.line.length; i++) if (Math.hypot(w.line[i].x - S.px, w.line[i].z - S.pz) < 6) near = true; if (near) later(dly, throwSenbei) }
    }
    const nd = { x: ax, y: az }
    later(dly, () => { dir = nd })
  }
}
function sim(mode, seed, maxT = 1200) {
  dbg.pause(true)
  start(seed, { sim: true }); S.bot = makeBot(mode, seed)
  while (!S.over && S.t < maxT) update(1 / 30)
  const r = { mode, seed, best: S.best, why: S.why, t: Math.round(S.t), spots: S.spots, kos: S.kos, rivals: S.rivalN, firstKo: (S.events.find(e => e[0] === 'ko' && e[5] === 'me') || [])[1] }
  S = null; herd.deer.length = 0; dbg.pause(false); start(5, { preview: true }); show('title')
  return r
}
window.__sg = {
  dbg, get S() { return S }, sim, throwSenbei,
  scr: kind => S.deer.filter(d => d.kind === kind).map(d => { const q = project(camera, stage.cv, d.x, 1, d.z); return [Math.round(q.x), Math.round(q.y), d.st] }),
  put: (kind, x, z, toLine) => { const d = addDeer(kind, x, z); if (toLine) { d.st = 'join'; d.to = S; d.alertT = 0 } return S.deer.length },
  autoplay: (mode = 'avoid', seed = 1) => { if (S) S.bot = makeBot(mode, seed) },
  endNow: () => { if (S && !S.over) out('self') },
  koRival: i => { const w = S && S.rivals[i]; if (w) rivalDown(w, 'test') },
  world: () => S ? { px: S.px, pz: S.pz, line: heads(S), best: S.best, over: S.over, t: S.t, why: S.why, kos: S.kos, rivals: S.rivals.filter(r => r.alive).length } : null,
}
window.__sgReady = true
