# Turn a Sketchfab car .glb into the game's prepared layout:
#   body (+ optional hood) and four wheels (FL, FR, RL, RR) as separate nodes, wheels centred on their hub,
#   facing +z, sitting on y = 0, scaled to a real length in metres. Writes a compact .glb and prints its paint colour.
import sys, json, struct, io, math, colorsys
import numpy as np
from PIL import Image
from glbinfo import load, acc, localM
from collections import defaultdict

def gather(J, BIN):
    world = {}
    def walk(i, P):
        M = P @ localM(J['nodes'][i]); world[i] = M
        for c in J['nodes'][i].get('children', []): walk(c, M)
    for r in J['scenes'][J.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    parts = []
    for ni, n in enumerate(J['nodes']):
        if 'mesh' not in n: continue
        M = world[ni]; R = M[:3, :3]; Rn = np.linalg.inv(R).T
        for pr in J['meshes'][n['mesh']]['primitives']:
            if pr.get('mode', 4) != 4: continue
            a = pr['attributes']
            P = acc(J, BIN, a['POSITION']); P = (R @ P.T).T + M[:3, 3]
            Nn = acc(J, BIN, a['NORMAL']) if 'NORMAL' in a else None
            if Nn is not None: Nn = (Rn @ Nn.T).T; Nn /= np.linalg.norm(Nn, axis=1)[:, None] + 1e-12
            UV = acc(J, BIN, a['TEXCOORD_0']) if 'TEXCOORD_0' in a else np.zeros((len(P), 2))
            I = acc(J, BIN, pr['indices']).astype(int).reshape(-1, 3) if 'indices' in pr else np.arange(len(P)).reshape(-1, 3)
            parts.append(dict(P=P[I].reshape(-1, 3), N=(Nn[I].reshape(-1, 3) if Nn is not None else None), UV=UV[I].reshape(-1, 2)))
    return parts   # every part as a flat triangle list (3 rows per triangle)

def image_bytes(J, BIN):
    im = J['images'][0]; bv = J['bufferViews'][im['bufferView']]
    return BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']], im.get('mimeType', 'image/png')

def flat_normals(P):
    T = P.reshape(-1, 3, 3); n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
    return np.repeat(n, 3, axis=0)

def components(P):
    """connected pieces of a triangle list (triangles sharing a welded vertex)"""
    key = np.round(P / (np.ptp(P, 0).max()*1e-4 + 1e-12)).astype(np.int64)
    _, vid = np.unique(key, axis=0, return_inverse=True); vid = vid.ravel().reshape(-1, 3)
    parent = list(range(vid.max() + 1))
    def f(x):
        while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
        return x
    for a, b, c in vid:
        ra, rb, rc = f(a), f(b), f(c); parent[rb] = ra; parent[f(rc)] = ra
    lab = np.array([f(v[0]) for v in vid])
    return lab

def prep(src, out, front, length, keep_white=None, hood=False, name='', loader=None, wheel_test=None):
    J, BIN = load(src)
    meta = None
    if loader: parts, atlas, meta = loader(J, BIN)    # flat-coloured models: parts with atlas UVs + the baked atlas
    else: parts, atlas = gather(J, BIN), None
    allP = np.concatenate([p['P'] for p in parts])
    ext = np.ptp(allP, 0)
    # 1) orientation: length along z, front at +z
    def rot(fn):
        for p in parts:
            p['P'] = fn(p['P'])
            if p['N'] is not None: p['N'] = fn(p['N'])
    if ext[0] > ext[2]: rot(lambda A: np.stack([-A[:, 2], A[:, 1], A[:, 0]], 1))   # x-length → z
    if front == 'flip': rot(lambda A: np.stack([-A[:, 0], A[:, 1], -A[:, 2]], 1))
    # 2) scale and place: centred in x/z, wheels on y = 0
    allP = np.concatenate([p['P'] for p in parts]); mn, mx = allP.min(0), allP.max(0)
    k = length / (mx[2] - mn[2]); ctr = (mn + mx)/2
    for p in parts: p['P'] = (p['P'] - [ctr[0], mn[1], ctr[2]])*k
    # 3) find wheels: separate small round parts, or small round pieces inside the body
    body_P, body_N, body_UV, wheels = [], [], [], []
    def is_wheel(P):
        if wheel_test: return wheel_test(P)
        s = np.ptp(P, 0); c = (P.max(0) + P.min(0))/2
        return 0.4 < s[1] < 0.95 and 0.4 < s[2] < 0.95 and s[0] < 0.45 and abs(s[1] - s[2]) < 0.12 and c[1] < 0.55 and abs(c[0]) > 0.35
    for p in parts:
        if is_wheel(p['P']): wheels.append(p); continue
        lab = components(p['P'])
        keep = np.ones(len(lab), bool)
        for L in np.unique(lab):
            m = lab == L; tri = np.repeat(m, 3)
            sub = p['P'][tri]
            if m.sum() >= 8 and is_wheel(sub):
                wheels.append(dict(P=sub, N=p['N'][tri] if p['N'] is not None else None, UV=p['UV'][tri])); keep[m] = False
        t = np.repeat(keep, 3)
        body_P.append(p['P'][t]); body_N.append(p['N'][t] if p['N'] is not None else flat_normals(p['P'])[t]); body_UV.append(p['UV'][t])
    P = np.concatenate(body_P); N = np.concatenate(body_N); UV = np.concatenate(body_UV)
    # merge wheel pieces that belong to the same corner (tyre + rim pieces)
    corners = {}
    for w in wheels:
        c = (w['P'].max(0) + w['P'].min(0))/2; key = (int(np.sign(c[0])), int(np.sign(c[2])))
        if key in corners:
            o = corners[key]; o['P'] = np.concatenate([o['P'], w['P']]); o['UV'] = np.concatenate([o['UV'], w['UV']])
            o['N'] = None if (o['N'] is None or w['N'] is None) else np.concatenate([o['N'], w['N']])
        else: corners[key] = dict(w)
    # rims, hubs and brake discs that are separate pieces inside a tyre's box go with that wheel
    if corners:
        lab = components(P); keepB = np.ones(len(lab), bool)
        for L in np.unique(lab):
            m = lab == L; sub = P[np.repeat(m, 3)]; lo, hi_ = sub.min(0), sub.max(0)
            for key, w in corners.items():
                wl, wh = w['P'].min(0) - 0.04, w['P'].max(0) + 0.04
                if (lo >= wl).all() and (hi_ <= wh).all():
                    t = np.repeat(m, 3); w['P'] = np.concatenate([w['P'], P[t]]); w['UV'] = np.concatenate([w['UV'], UV[t]])
                    w['N'] = None if w['N'] is None else np.concatenate([w['N'], N[t]]); keepB[m] = False; break
        t = np.repeat(keepB, 3); P, N, UV = P[t], N[t], UV[t]
    # 4) a corner still missing: mirror the opposite wheel on that axle and cut the merged wheel out of the body
    for sx in (-1, 1):
        for sz in (-1, 1):
            if (sx, sz) in corners: continue
            src_ = corners.get((-sx, sz))
            if src_ is None: raise SystemExit(f'{name}: cannot find wheels for corner {sx},{sz}')
            c = (src_['P'].max(0) + src_['P'].min(0))/2; s = np.ptp(src_['P'], 0)
            Pm = src_['P']*[-1, 1, 1]; Nm = None if src_['N'] is None else src_['N']*[-1, 1, 1]
            # keep outward winding after the mirror
            Pm = Pm.reshape(-1, 3, 3)[:, [0, 2, 1]].reshape(-1, 3); UVm = src_['UV'].reshape(-1, 3, 2)[:, [0, 2, 1]].reshape(-1, 2)
            if Nm is not None: Nm = Nm.reshape(-1, 3, 3)[:, [0, 2, 1]].reshape(-1, 3)
            corners[(sx, sz)] = dict(P=Pm, N=Nm, UV=UVm)
            cc = np.array([-c[0], c[1], c[2]]); T = P.reshape(-1, 3, 3).mean(1)
            cut = (np.abs(T[:, 0] - cc[0]) < s[0]/2 + 0.04) & (np.abs(T[:, 1] - cc[1]) < s[1]/2 + 0.03) & (np.abs(T[:, 2] - cc[2]) < s[2]/2 + 0.03)
            t = np.repeat(~cut, 3); P, N, UV = P[t], N[t], UV[t]
            print(f'  {name}: mirrored wheel into corner {sx},{sz}, cut {cut.sum()} body triangles')
    # wheels posed steered in the original model: turn each piece back to straight (pieces that are already straight stay)
    for key, w in corners.items():
        c = (w['P'].max(0) + w['P'].min(0))/2; lab = components(w['P']); turned = 0
        for L in np.unique(lab):
            t = np.repeat(lab == L, 3); d = w['P'][t][:, [0, 2]] - c[[0, 2]]
            if t.sum() < 12: continue
            angs = np.radians(np.arange(-60, 60.5, 0.5))
            widths = [np.ptp(d[:, 0]*np.cos(-a_) - d[:, 1]*np.sin(-a_)) for a_ in angs]
            ang = angs[int(np.argmin(widths))]
            if abs(ang) <= np.radians(3) or widths[int(np.argmin(widths))] > 0.98*np.ptp(d[:, 0]): continue
            ca, sa = np.cos(-ang), np.sin(-ang)
            rot = lambda A, o: np.stack([o[0] + (A[:, 0] - o[0])*ca - (A[:, 2] - o[2])*sa, A[:, 1], o[2] + (A[:, 0] - o[0])*sa + (A[:, 2] - o[2])*ca], 1)
            w['P'][t] = rot(w['P'][t], c)
            if w['N'] is not None: w['N'][t] = rot(w['N'][t], np.zeros(3))
            turned += 1
        if turned: print(f'  {name}: straightened {turned} pieces of wheel {key}')
    # 5) optional hood panel (upward faces between windshield and nose, inside the fenders)
    hoodP = None
    if hood:
        T = P.reshape(-1, 3, 3); C = T.mean(1); n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
        m = (C[:, 2] > 0.55) & (C[:, 2] < 2.06) & (C[:, 1] > 0.66) & (C[:, 1] < 1.0) & (np.abs(n[:, 1]) > 0.75) & (np.abs(C[:, 0]) < 0.66)
        t = np.repeat(m, 3); hoodP = (P[t], N[t], UV[t]); P, N, UV = P[~t], N[~t], UV[~t]
    # 6) paint colour: the most common colour on the body's side panels
    img_bytes, mime = atlas if atlas else image_bytes(J, BIN)
    tex = np.array(Image.open(io.BytesIO(img_bytes)).convert('RGB'))
    T = P.reshape(-1, 3, 3); n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); area = np.linalg.norm(n, axis=1); n /= area[:, None] + 1e-12
    side = (np.abs(n[:, 0]) > 0.75) & (T.mean(1)[:, 1] > 0.45) & (T.mean(1)[:, 1] < 0.95)
    uvc = UV.reshape(-1, 3, 2).mean(1)[side]; h, w = tex.shape[:2]
    cols = tex[np.clip((uvc[:, 1] % 1)*h, 0, h - 1).astype(int), np.clip((uvc[:, 0] % 1)*w, 0, w - 1).astype(int)]
    q = (cols // 24)*24 + 12; vals, cnt = np.unique(q, axis=0, return_counts=True)
    wgt = np.array([area[side][(q == v).all(1)].sum() for v in vals]); base = vals[wgt.argmax()]
    near = cols[(np.abs(cols.astype(int) - base).sum(1) < 60)]; base = np.median(near, 0).astype(int) if len(near) else base
    print(f'  {name}: paint colour #{base[0]:02x}{base[1]:02x}{base[2]:02x}')
    # 7) write the prepared .glb
    paint = dict(base=[int(x) for x in base], keep=keep_white or [])
    if meta:
        # repaint only the body-colour swatches (and the model's own texture, if it has one)
        sideA = area[side]; tot = sideA.sum() + 1e-9
        only = [r for rgb, r in meta['swatches'] if sideA[(uvc[:, 0] >= r[0]) & (uvc[:, 0] < r[2]) & (uvc[:, 1] >= r[1]) & (uvc[:, 1] < r[3])].sum()/tot > 0.12]
        if meta['image']: only.append(meta['image'])
        paint['only'] = only
        print(f'  {name}: paint swatches {len(only)}')
    write_glb(out, P, N, UV, hoodP, corners, img_bytes, mime, J['asset'].get('extras', {}), paint, length)
    tri = len(P)//3 + sum(len(c['P'])//3 for c in corners.values()) + (len(hoodP[0])//3 if hoodP else 0)
    print(f'  {name}: {tri} triangles, length {length} m, width {np.ptp(P[:, 0]):.2f} m, height {P[:, 1].max():.2f} m -> {out}')

def write_glb(out, P, N, UV, hoodP, corners, img_bytes, mime, credit, paint, length):
    bin_ = bytearray(); views = []; accs = []
    def view(data, target=None):
        while len(bin_) % 4: bin_.append(0)
        off = len(bin_); bin_.extend(data); v = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
        if target: v['target'] = target
        views.append(v); return len(views) - 1
    def accessor(arr, typ, ct=5126, minmax=False):
        a = np.ascontiguousarray(arr, dtype=np.float32 if ct == 5126 else np.uint32)
        d = {'bufferView': view(a.tobytes(), 34962 if ct == 5126 else 34963), 'componentType': ct, 'count': len(a), 'type': typ}
        if minmax: d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
        accs.append(d); return len(accs) - 1
    meshes = []; nodes = []
    def mesh(P_, N_, UV_, name, translation=None):
        # compact: shared corners are stored once (indexed); no normals — the game rebuilds flat shading on load
        key = np.round(np.concatenate([P_*1000, UV_*4096], 1)).astype(np.int64)
        _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
        Pu, UVu, idx = P_[first], UV_[first], inv.ravel().astype(np.uint32)
        prim = {'attributes': {'POSITION': accessor(Pu, 'VEC3', minmax=True), 'TEXCOORD_0': accessor(UVu, 'VEC2')}, 'indices': accessor(idx, 'SCALAR', ct=5125), 'material': 0}
        meshes.append({'name': name, 'primitives': [prim]})
        nd = {'name': name, 'mesh': len(meshes) - 1}
        if translation is not None: nd['translation'] = [float(x) for x in translation]
        nodes.append(nd); return len(nodes) - 1
    kids = [mesh(P, N, UV, 'body')]
    if hoodP: kids.append(mesh(*hoodP, 'hood'))
    for key, nm in [((-1, 1), 'wheel_FL'), ((1, 1), 'wheel_FR'), ((-1, -1), 'wheel_RL'), ((1, -1), 'wheel_RR')]:
        wP = corners[key]['P']; c = (wP.max(0) + wP.min(0))/2
        kids.append(mesh(wP - c, corners[key]['N'], corners[key]['UV'], nm, c))
    img_view = view(img_bytes)
    nodes.append({'name': 'car', 'children': kids})
    J = {'asset': {'version': '2.0', 'generator': 'night-drift prep_car.py', 'extras': dict(credit, paint=paint, length=length)},
         'scene': 0, 'scenes': [{'nodes': [len(nodes) - 1]}], 'nodes': nodes, 'meshes': meshes,
         'materials': [{'name': 'car', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0.1, 'roughnessFactor': 0.5}, 'doubleSided': True}],
         'textures': [{'source': 0, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}],
         'images': [{'bufferView': img_view, 'mimeType': mime}],
         'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': 0}]}
    while len(bin_) % 4: bin_.append(0)
    J['buffers'][0]['byteLength'] = len(bin_)
    js = json.dumps(J, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    glb = struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(bin_)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bin_), b'BIN\x00') + bytes(bin_)
    open(out, 'wb').write(glb)

if __name__ == '__main__':
    U = '/mnt/user-data/uploads/'; O = '/home/claude/night-drift/public/models/'
    cars = [
        ('6a7c3ec7-toyota_corolla_ae86_-_super_drift_3d.glb', 'car.glb', 'flip', 4.3, dict(hood=True, keep_white=[[0.2, 0.15, 0.32, 0.21], [0.65, 0.31, 0.78, 0.43]]), 'hatchback (AE86)'),
        ('e253ad35-ford_mustang_gt_2005.glb', 'stallion.glb', 'auto', 4.78, dict(keep_white=[[0.0, 0.37, 0.21, 0.5], [0.2, 0.48, 0.45, 0.62], [0.46, 0.62, 0.63, 0.82]]), 'Mustang'),
        ('6db75622-mitsubishi_lancer_evolution_iv_fixed.glb', 'tsukuba.glb', 'keep', 4.33, {}, 'Lancer'),
        ('929cafe4-mazda_rx-7_fc_tuned_-_super_drift_3d_1.glb', 'rotor.glb', 'keep', 4.31, {}, 'RX-7'),
        ('201e6f91-honda_civic_ek9_-_super_drift_2.glb', 'hayate.glb', 'flip', 4.18, {}, 'Civic'),
        ('935e76ec-ford_escort_mk2_rally_car_-_super_rally_3d.glb', 'dustrunner.glb', 'flip', 4.06, dict(keep_white=[[0.68, 0.875, 0.745, 0.935], [0.925, 0.875, 0.995, 0.935]]), 'Escort'),
    ]
    only = sys.argv[1:]
    for src, out, front, L, opt, nm in cars:
        if only and nm.split()[0] not in only: continue
        prep(U + src, O + out, front, L, name=nm, **opt)
