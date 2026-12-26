# Metrorunners · arma las Pesadillas: "blender -b -P tools/blender/pesadillas/hacer.py -- apretados [foto.png]" y después "npm run trajes t_p_"
# TEX=256 para una prueba rápida. Los huesos que necesita el juego viajan dentro del glb (extras.hu y extras.pu).
import sys, os, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import comun
a = sys.argv[sys.argv.index("--") + 1:]
m = importlib.import_module(a[0])
comun.hacer(a[0], m.arma, tex=getattr(m, "TEX", 1024), tris=getattr(m, "TRIS", 1.0), huesos=m.HU, punta=m.PU, foto=a[1] if len(a) > 1 else None, mugre=getattr(m, "MUGRE", 0.25), sal=os.environ.get("SAL"))
