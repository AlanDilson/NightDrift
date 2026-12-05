import json, struct, sys, numpy as np
DT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8,5122:np.int16,5120:np.int8}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def load(p):
    b=open(p,'rb').read(); off=12; ch=[]
    while off<len(b):
        cl,ct=struct.unpack('<I4s',b[off:off+8]); ch.append(b[off+8:off+8+cl]); off+=8+cl
    return json.loads(ch[0]), (ch[1] if len(ch)>1 else b'')
def qmat(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def localM(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
    M=np.eye(4)
    if 'rotation' in n: M[:3,:3]=qmat(n['rotation'])
    if 'scale' in n: M[:3,:3]=M[:3,:3]@np.diag(n['scale'])
    if 'translation' in n: M[:3,3]=n['translation']
    return M
def acc(J,BIN,i):
    a=J['accessors'][i]; bv=J['bufferViews'][a['bufferView']]; dt=DT[a['componentType']]; n=NC[a['type']]
    o=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0); isz=np.dtype(dt).itemsize*n
    if st and st!=isz: arr=np.frombuffer(BIN,np.uint8,a['count']*st,o).reshape(a['count'],st)[:,:isz].copy().view(dt).reshape(a['count'],n)
    else: arr=np.frombuffer(BIN,dt,a['count']*n,o).reshape(a['count'],n)
    return arr.astype(np.float64)
def parts(J,BIN):
    world={}
    def walk(i,P):
        M=P@localM(J['nodes'][i]); world[i]=M
        for c in J['nodes'][i].get('children',[]): walk(c,M)
    for r in J['scenes'][J.get('scene',0)]['nodes']: walk(r,np.eye(4))
    out=[]
    for ni,n in enumerate(J['nodes']):
        if 'mesh' in n:
            for pr in J['meshes'][n['mesh']]['primitives']:
                if pr.get('mode',4)!=4: continue
                P=acc(J,BIN,pr['attributes']['POSITION']); M=world[ni]; Pw=(M[:3,:3]@P.T).T+M[:3,3]
                I=acc(J,BIN,pr['indices']).astype(int).reshape(-1,3) if 'indices' in pr else np.arange(len(P)).reshape(-1,3)
                out.append(dict(node=n.get('name'),mesh=J['meshes'][n['mesh']].get('name'),mat=pr.get('material'),P=Pw,I=I,uv='TEXCOORD_0' in pr['attributes'],pr=pr))
    return out
if __name__=='__main__':
    for p in sys.argv[1:]:
        J,BIN=load(p); ex=J['asset'].get('extras',{})
        print('=====',p.split('/')[-1]); print('  title:',ex.get('title'),'| author:',ex.get('author'),'| license:',ex.get('license'))
        print('  extensions:',J.get('extensionsUsed'),'required:',J.get('extensionsRequired'))
        ps=parts(J,BIN); allP=np.concatenate([q['P'] for q in ps]); mn,mx=allP.min(0),allP.max(0)
        print('  parts',len(ps),'tris',sum(len(q['I']) for q in ps),'materials',len(J.get('materials',[])),'images',len(J.get('images',[])),'size',(mx-mn).round(2),'min',mn.round(2))
        for q in ps:
            s=q['P'].max(0)-q['P'].min(0); c=(q['P'].max(0)+q['P'].min(0))/2
            mat=J['materials'][q['mat']] if q['mat'] is not None else {}
            print('   -',(q['node'] or '')[:34].ljust(34),'tris',str(len(q['I'])).rjust(5),'size',s.round(2),'ctr',c.round(2),'mat',mat.get('name'),'tex' if 'baseColorTexture' in mat.get('pbrMetallicRoughness',{}) else '', 'ds' if mat.get('doubleSided') else '', mat.get('alphaMode',''))
