"""
Genera frontend/src/cofrade/habitos.ts desde docs/design/estampas/tunicas-piezas.csv: de cada hermandad (por su
id de la API) y tramo, la tinta de cada pieza del hábito del nazareno. Lo que la ficha no nombra va como null
y se dibuja neutro (el antifaz, del color de la túnica); «sin dato» no se inventa.

Uso: python3 docs/design/cofrade/generar-habitos.py frontend/src/cofrade/habitos.ts
"""
import csv, json, re, sys, unicodedata

def slug(n):
    n = unicodedata.normalize("NFD", n)
    n = "".join(c for c in n if not unicodedata.combining(c)).lower()
    return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", n))

# Nombre del color en la ficha → tinta aprobada (frontend/src/datos/tunicas.ts). El oro no es tinta de túnica:
# solo sale en cíngulos, como cera.
TINTA = {
    "negro": "negro", "blanco": "blanco", "marfil": "marfil", "crema": "marfil", "beige": "marfil", "natural": "marfil",
    "verde": "verde", "azul": "azul", "azul pavo": "azul", "morado": "morado", "burdeos": "burdeos", "granate": "burdeos",
    "carmesí": "burdeos", "rojo": "rojo", "celeste": "celeste", "marrón": "marron", "oro": "oro", "amarillo": "oro",
}

def tinta(v):
    v = (v or "").strip().lower()
    if not v or v == "sin dato":
        return None
    return TINTA.get(v.split(" y ")[0].strip())

out = {}
for f in csv.DictReader(open("docs/design/estampas/tunicas-piezas.csv", encoding="utf-8")):
    cintura = (f["cintura"] or "").lower()
    esparto = cintura in ("esparto", "abacá", "cinturón de pita")
    if esparto:
        forma, color = "esparto", tinta(f["cintura_color"]) or "marfil"
    elif cintura.startswith(("cinturón de cuero", "correa")):
        forma, color = "correa", tinta(f["cintura_color"])
    elif cintura:
        forma, color = "cingulo", tinta(f["cintura_color"])
    else:
        forma, color = None, None
    h = {
        "tunica": tinta(f["tunica"]),
        "cola": f["cola"] == "sí",
        "capa": tinta(f["capa"]),
        "antifaz": tinta(f["antifaz"]),
        "esclavina": tinta(f["esclavina"]),
        "escapulario": tinta(f["escapulario"]),
        "cintura": forma,
        "cinturaColor": color,
        "botonadura": tinta(f["botonadura"]),
    }
    out.setdefault(slug(f["hermandad"]), {})[f["tramo"]] = h

lineas = [
    "// Generado por docs/design/cofrade/generar-habitos.py desde docs/design/estampas/tunicas-piezas.csv. No se edita a mano.",
    'import type { Habito } from "./tipos";',
    "",
    "/** De cada hermandad, su hábito por tramo («todos», o «cristo» y «virgen»). null: la ficha no lo dice. */",
    "export const HABITOS: Record<string, Partial<Record<\"todos\" | \"cristo\" | \"virgen\", Habito>>> = " + json.dumps(out, ensure_ascii=False, indent=1) + ";",
]
open(sys.argv[1], "w", encoding="utf-8").write("\n".join(lineas) + "\n")
print(len(out), "hermandades")
