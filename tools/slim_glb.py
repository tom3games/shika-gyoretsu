# glb から使うアニメだけ残して詰め直す: python3 -I tools/slim_glb.py in.glb out.glb Walk,Gallop,...
import json, struct, sys
src, dst, keep = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
f = open(src, 'rb').read(); l = struct.unpack('<I', f[12:16])[0]; g = json.loads(f[20:20 + l]); raw = f[20 + l + 8:]
g['animations'] = [a for a in g.get('animations', []) if a['name'] in keep]
need = set()
for m in g['meshes']:
    for p in m['primitives']:
        need.update(p['attributes'].values())
        if 'indices' in p: need.add(p['indices'])
        for t in p.get('targets', []): need.update(t.values())
for s in g.get('skins', []):
    if 'inverseBindMatrices' in s: need.add(s['inverseBindMatrices'])
for a in g['animations']:
    for sm in a['samplers']: need.update([sm['input'], sm['output']])
order = sorted(need); amap = {o: i for i, o in enumerate(order)}
out = bytearray(); views = []; vmap = {}
for o in order:
    v = g['accessors'][o]['bufferView']
    if v in vmap: continue
    bv = g['bufferViews'][v]
    while len(out) % 4: out.append(0)
    nb = dict(bv); nb['byteOffset'] = len(out); nb['buffer'] = 0
    out += raw[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']]
    vmap[v] = len(views); views.append(nb)
g['accessors'] = [dict(g['accessors'][o], bufferView=vmap[g['accessors'][o]['bufferView']]) for o in order]; g['bufferViews'] = views
for m in g['meshes']:
    for p in m['primitives']:
        p['attributes'] = {k: amap[v] for k, v in p['attributes'].items()}
        if 'indices' in p: p['indices'] = amap[p['indices']]
        if 'targets' in p: p['targets'] = [{k: amap[v] for k, v in t.items()} for t in p['targets']]
for s in g.get('skins', []):
    if 'inverseBindMatrices' in s: s['inverseBindMatrices'] = amap[s['inverseBindMatrices']]
for a in g['animations']:
    for sm in a['samplers']: sm['input'] = amap[sm['input']]; sm['output'] = amap[sm['output']]
while len(out) % 4: out.append(0)
g['buffers'] = [{'byteLength': len(out)}]
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + out)
print(dst, 12 + 8 + len(js) + 8 + len(out), [a['name'] for a in g['animations']])
