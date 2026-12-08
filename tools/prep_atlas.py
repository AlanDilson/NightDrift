# Flat-coloured or multi-material car models -> one texture atlas, so the game's single-texture pipeline can use them.
# Each material's colour becomes a small swatch; a model's own texture (if any) fills the top of the atlas.
import io, numpy as np
from PIL import Image
from glbinfo import acc, localM

def _srgb(c): return [int(round(255*max(0, min(1, x))**(1/2.2))) for x in c[:3]]

def gather_atlas(J, BIN, skip=lambda name: False):
    world = {}
    def walk(i, P):
        M = P @ localM(J['nodes'][i]); world[i] = M
        for c in J['nodes'][i].get('children', []): walk(c, M)
    for r in J['scenes'][J.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    mats, texs, imgs = J.get('materials', []), J.get('textures', []), J.get('images', [])
    raw, palette, image_used = [], [], None
    for ni, n in enumerate(J['nodes']):
        if 'mesh' not in n: continue
        mesh = J['meshes'][n['mesh']]
        if skip(mesh.get('name', '') + ' ' + n.get('name', '')): continue
        M = world[ni]; R = M[:3, :3]; Rn = np.linalg.inv(R).T
        for pr in mesh['primitives']:
            if pr.get('mode', 4) != 4: continue
            a = pr['attributes']; P = acc(J, BIN, a['POSITION']); P = (R @ P.T).T + M[:3, 3]
            Nn = acc(J, BIN, a['NORMAL']) if 'NORMAL' in a else None
            if Nn is not None: Nn = (Rn @ Nn.T).T; Nn /= np.linalg.norm(Nn, axis=1)[:, None] + 1e-12
            UV = acc(J, BIN, a['TEXCOORD_0']) if 'TEXCOORD_0' in a else np.zeros((len(P), 2))
            I = acc(J, BIN, pr['indices']).astype(int).reshape(-1, 3) if 'indices' in pr else np.arange(len(P)).reshape(-1, 3)
            m = mats[pr['material']] if 'material' in pr else {}
            pb, ext = m.get('pbrMetallicRoughness', {}), m.get('extensions', {})
            sg = ext.get('KHR_materials_pbrSpecularGlossiness', {})
            tex = pb.get('baseColorTexture') or sg.get('diffuseTexture')
            col = pb.get('baseColorFactor') or sg.get('diffuseFactor') or [1, 1, 1, 1]
            em = m.get('emissiveFactor') or [0, 0, 0]
            if max(col[:3]) < 0.02 and max(em) > 0.02: col = em + [1]      # unlit models keep their colour in "emissive"
            if tex is not None and 'TEXCOORD_0' in a:
                image_used = texs[tex['index']]['source']; kind = ('img', None)
            else:
                rgb = tuple(_srgb(col))
                if rgb not in palette: palette.append(rgb)
                kind = ('col', palette.index(rgb))
            raw.append(dict(P=P[I].reshape(-1, 3), N=(Nn[I].reshape(-1, 3) if Nn is not None else None), UV=UV[I].reshape(-1, 2), kind=kind))
    # drop ground / shadow planes: flat pieces at the very bottom that cover most of the car's footprint
    allP = np.concatenate([r['P'] for r in raw]); lo, ext = allP.min(0), np.ptp(allP, 0)
    def ground(r):
        s = np.ptp(r['P'], 0); return s[1] < ext[1]*0.02 and r['P'][:, 1].max() < lo[1] + ext[1]*0.03 and s[0]*s[2] > ext[0]*ext[2]*0.5
    raw = [r for r in raw if not ground(r)]
    # atlas: model texture on top (if any), colour swatches in a band underneath
    SW = 16
    if image_used is not None:
        bv = J['bufferViews'][imgs[image_used]['bufferView']]; o = bv.get('byteOffset', 0)
        src = Image.open(io.BytesIO(BIN[o:o + bv['byteLength']])).convert('RGB')
        W = 1024; top = 896; atlas = Image.new('RGB', (W, W), (0, 0, 0)); atlas.paste(src.resize((W, top), Image.LANCZOS), (0, 0)); band0 = top
    else:
        W = 256; atlas = Image.new('RGB', (W, W), (0, 0, 0)); band0 = 0
    per_row = W//SW
    for k, rgb in enumerate(palette):
        x, y = (k % per_row)*SW, band0 + (k//per_row)*SW
        atlas.paste(rgb, (x, y, x + SW, y + SW))
    parts = []
    for r in raw:
        if r['kind'][0] == 'img':
            uv = r['UV'] % 1.0; uv = np.stack([uv[:, 0], uv[:, 1]*(band0/W)], 1)
        else:
            k = r['kind'][1]; cx, cy = (k % per_row)*SW + SW/2, band0 + (k//per_row)*SW + SW/2
            uv = np.tile([[cx/W, cy/W]], (len(r['P']), 1))
        parts.append(dict(P=r['P'], N=r['N'], UV=uv))
    buf = io.BytesIO()
    if band0: atlas.save(buf, 'JPEG', quality=88); mime = 'image/jpeg'      # photo-like texture: JPEG is far smaller
    else: atlas.save(buf, 'PNG', optimize=True); mime = 'image/png'
    sw = [(rgb, [((k % per_row)*SW)/W, (band0 + (k//per_row)*SW)/W, ((k % per_row)*SW + SW)/W, (band0 + (k//per_row)*SW + SW)/W]) for k, rgb in enumerate(palette)]
    return parts, (buf.getvalue(), mime), {'swatches':sw, 'image':[0, 0, 1, band0/W] if band0 else None}
