import sys
from prep_car import prep
from prep_atlas import gather_atlas
U = '/mnt/user-data/uploads/'; O = '/home/claude/night-drift/public/models/'
skip = lambda n: 'Floor' in n or 'floor' in n or 'Ground' in n or 'Plane_ground' in n
CARS = {  # file, output, front ('keep' or 'flip'), length in metres
  'ae86':    ('74c8aa9c-toyota_ae86_low_poly.glb',       'ae86.glb',    'keep', 4.20),
  'm3':      ('1104039f-1997_bmw_m3-_low_poly.glb',      'm3.glb',      'keep', 4.43),
  'muscle':  ('fe6391bb-classic_muscle_car.glb',         'muscle.glb',  'keep', 4.90),
  'rx7':     ('4addc862-mazda_rx7_stylised.glb',         'rx7.glb',     'keep', 4.30),
  'evo':     ('d7216e32-lancer_10_evo.glb',              'evo.glb',     'keep', 4.50),
  'r32':     ('13d77e7f-skyline_nissan_r32_low_poly.glb','r32.glb',     'keep', 4.55),
}
FRONT = dict(a.split('=') for a in sys.argv[1:] if '=' in a)
for k, (src, out, front, L) in CARS.items():
    if len(sys.argv) > 1 and k not in FRONT and k not in sys.argv[1:]: continue
    # the stylised RX-7 has extra-wide rear tyres
    wt = (lambda P: (lambda s, c: 0.45 < s[1] < 0.8 and 0.45 < s[2] < 0.8 and s[0] < 0.7 and c[1] < 0.5 and abs(c[0]) > 0.4)(P.max(0) - P.min(0), (P.max(0) + P.min(0))/2)) if k == 'rx7' else None
    try: prep(U + src, O + out, FRONT.get(k, front), L, name=k, loader=lambda J, B: gather_atlas(J, B, skip), wheel_test=wt)
    except SystemExit as e: print('  !!', e)
    except Exception as e: import traceback; traceback.print_exc()
