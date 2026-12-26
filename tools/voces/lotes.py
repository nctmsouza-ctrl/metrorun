# Metrorunners · tools/voces/lotes.py — junta las frases en tandas para grabar, con la entonación de direccion.txt. Avisa si a una frase le falta dirección o si sus palabras
# ya no son las del juego. Uso: python3 tools/voces/lotes.py [ruben|catalina|nacho|elisa...] [letras por tanda, 550] → cada tanda lista para pegar y sus créditos (0,5 por letra).
# Con más de unas 600 letras ElevenLabs no devuelve en qué segundo va cada palabra, y cortar por silencios falla con estas voces.
import json, os, re, subprocess, sys, unicodedata
AQUI = os.path.dirname(os.path.abspath(__file__))
SUENA = {"PM-01": "pe eme cero uno", "C. Desrosiers": "Catalina Desrosiers"}  # cómo se lee lo que la voz leería mal
nor = lambda s: re.sub("[^a-z0-9]", "", "".join(c for c in unicodedata.normalize("NFD", s.lower()) if not unicodedata.combining(c)))
def lotes(quien=None, tope=550):
    G = [f for f in json.loads(subprocess.check_output(["node", os.path.join(AQUI, "guion.js"), "--json"])) if "_grito_" not in f["id"]]
    D = dict(l.rstrip("\n").split("|", 1) for l in open(os.path.join(AQUI, "direccion.txt"), encoding="utf8") if "|" in l and l[0] != "#")
    mal = [f["id"] for f in G if nor(re.sub(r"\[[^]]*\]", "", D.get(f["id"], ""))) != nor(f["dice"])]
    if mal: sys.exit("Dirección que falta o no calza con el guion: " + ", ".join(mal))
    out = []
    for q in dict.fromkeys(f["quien"] for f in G):
        if quien and q != quien: continue
        cur = []
        for f in (f for f in G if f["quien"] == q):
            t = D[f["id"]].replace(" ... ", " … ")
            for a, b in SUENA.items(): t = t.replace(a, b)
            if cur and sum(len(x[1]) for x in cur) + len(t) > tope: out.append((q, cur)); cur = []
            cur.append((f["id"], t))
        if cur: out.append((q, cur))
    return [dict(quien=q, ids=[i for i, _ in c], prompt="\n[pause]\n".join(t for _, t in c)) for q, c in out]
if __name__ == "__main__":
    L = lotes(sys.argv[1] if len(sys.argv) > 1 else None, int(sys.argv[2]) if len(sys.argv) > 2 else 550)
    for i, b in enumerate(L): print(f"===== {i} {b['quien']} {len(b['ids'])} frases, {len(b['prompt'])} letras\n{b['prompt']}")
    print("créditos:", round(sum(len(b["prompt"]) for b in L) / 2))
