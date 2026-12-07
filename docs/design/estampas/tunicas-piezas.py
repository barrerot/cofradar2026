# Uso: python3 docs/design/estampas/tunicas-piezas.py docs/design/estampas/tunicas-piezas.csv (desde la raíz del repo).
# Separa en piezas la columna «tunica» de fichas.csv, a mano y sin añadir nada que la ficha no diga.
# Campos vacíos: la ficha no lo nombra (se dibuja sin esa pieza). «sin dato»: la pieza existe pero falta su color.
import csv, sys
SD = "sin dato"
C = ["id","hermandad","tramo","prenda","tunica","cola","capa","antifaz","esclavina","escapulario","cintura","cintura_color","botonadura","otros"]
def f(id, tramo="todos", prenda="túnica", tunica=SD, cola="", capa="", antifaz=SD, esclavina="", escapulario="", cintura="", cintura_color="", botonadura="", otros=""):
    return dict(id=id, tramo=tramo, prenda=prenda, tunica=tunica, cola=cola, capa=capa, antifaz=antifaz, esclavina=esclavina,
                escapulario=escapulario, cintura=cintura, cintura_color=cintura_color, botonadura=botonadura, otros=otros)
E = dict(cintura="esparto")
F = [
 f(1, tunica="blanco", capa="blanco", antifaz="verde"),
 f(3, tunica="blanco", cola="no", antifaz="azul pavo", esclavina="azul pavo", escapulario="azul pavo", cintura="cíngulo", cintura_color="blanco y azul pavo", botonadura="azul pavo"),
 f(5, tunica="negro", cola="sí", antifaz="negro", **E),
 f(6, tunica="morado", cola="sí", antifaz="morado", **E),
 f(7, tunica="marfil", capa="marfil", antifaz="burdeos", cintura="cíngulo", cintura_color="burdeos", botonadura="burdeos"),
 f(8, tunica="morado", capa="blanco", antifaz="morado", cintura="cíngulo", cintura_color="blanco", botonadura="blanco", otros="escudo de los Dolores en el antifaz"),
 f(12, tunica="blanco", cola="sí", **E),
 f(13, tunica="blanco", cola="sí", antifaz="blanco", botonadura="rojo", **E),
 f(14, prenda="sotana", tunica="crema", capa="negro", antifaz="negro", cintura="cíngulo", cintura_color="morado", botonadura="morado"),
 f(15, tramo="cristo", tunica="blanco", cola="sí", antifaz="azul", **E),
 f(15, tramo="virgen", prenda="sotana", tunica="azul", capa=SD, antifaz="azul"),
 f(16, tramo="cristo", tunica="blanco", capa="blanco", cintura="cíngulo", cintura_color="burdeos", botonadura="burdeos"),
 f(16, tramo="virgen", tunica="blanco", capa="blanco"),
 f(17, tramo="cristo", tunica="blanco", capa="blanco", antifaz="morado", botonadura="morado"),
 f(17, tramo="virgen", tunica="blanco", capa="blanco", antifaz="verde", botonadura="verde"),
 f(18, tramo="cristo", tunica="blanco", capa="blanco", antifaz="morado", cintura="cíngulo", cintura_color="morado", botonadura="morado"),
 f(18, tramo="virgen", tunica="blanco", capa="blanco", antifaz="azul", cintura="cíngulo", cintura_color="azul", botonadura="azul"),
 f(19, tunica="blanco", cola="sí", antifaz="blanco", **E),
 f(20, tunica="negro", cola="sí", **E),
 f(21, tunica="beige", capa="beige", antifaz="negro", cintura="cíngulo", cintura_color="granate y morado"),
 f(22, tramo="cristo", tunica="crema", cola="sí", antifaz="verde"),
 f(22, tramo="virgen", tunica="crema", cola="sí", antifaz="morado"),
 f(23, tunica="blanco", capa="negro", antifaz="negro", cintura="correa mercedaria", cintura_color=SD),
 f(24, tunica="negro", cola="sí", antifaz="negro", cintura="cordón franciscano", cintura_color="blanco", otros="escudo bordado en el antifaz"),
 f(25, tunica="blanco", cola="sí", antifaz="blanco", **E),
 f(26, tunica="negro", antifaz="negro", cintura="esparto", otros="cordón franciscano de esparto"),
 f(27, tunica="negro", cola="sí", **E),
 f(28, tunica="blanco", antifaz="morado"),
 f(29, tramo="cristo", tunica="negro", cola="sí", cintura="cíngulo", cintura_color="blanco", botonadura="blanco"),
 f(29, tramo="virgen", tunica="negro", capa="blanco"),
 f(30, tunica="blanco", capa="blanco", antifaz="burdeos", cintura="cíngulo", cintura_color="burdeos", botonadura="burdeos"),
 f(31, tunica="crema", capa="celeste", antifaz="celeste"),
 f(32, tunica="blanco", cola="sí", antifaz="blanco", botonadura="azul"),
 f(33, tunica="blanco", capa="blanco", antifaz="morado"),
 f(34, tunica="negro", antifaz="negro", otros="escudo bordado en plata"),
 f(35, tunica="blanco", cola="sí", antifaz="blanco", cintura="esparto", otros="cruz trinitaria roja y azul en el antifaz"),
 f(36, tunica="negro", antifaz="negro", **E),
 f(37, tunica="negro", cola="sí", antifaz="negro", **E),
 f(38, tunica="blanco", capa="blanco", antifaz="marrón", escapulario="marrón", cintura="cíngulo", cintura_color="marrón y blanco"),
 f(39, prenda="hábito franciscano", tunica="marrón", cola="sí", cintura="cíngulo", cintura_color="blanco"),
 f(40, tunica="negro", capa="blanco", antifaz="negro", cintura="cíngulo", cintura_color="blanco"),
 f(41, tunica="morado", capa="negro", antifaz="negro", cintura="cíngulo", cintura_color="morado y negro"),
 f(42, tunica="crema", capa="crema", antifaz="rojo", cintura="cíngulo", cintura_color="rojo", botonadura="rojo"),
 f(43, tramo="cristo", tunica="azul", cola="sí", antifaz="azul", cintura="cíngulo", cintura_color="rojo", botonadura="rojo"),
 f(43, tramo="virgen", tunica="azul", cola="sí", antifaz="azul", cintura="cíngulo", cintura_color="blanco", botonadura="blanco"),
 f(44, tramo="cristo", tunica="negro", capa="morado", antifaz="negro", cintura="cíngulo", cintura_color="morado", otros="cruz de Santiago roja"),
 f(44, tramo="virgen", tunica="negro", capa="granate", antifaz="negro", cintura="cíngulo", cintura_color="granate", otros="cruz de Santiago roja"),
 f(45, tunica="negro", cola="sí", **E),
 f(46, tunica="blanco", cola="sí", antifaz="blanco", escapulario="carmesí", cintura="cíngulo", cintura_color="amarillo", botonadura="carmesí"),
 f(47, tunica="blanco", cola="sí", antifaz="blanco", escapulario="azul", cintura="cíngulo", cintura_color="azul", botonadura="azul", otros="bocamangas ribeteadas de azul"),
 f(48, tunica="blanco", cola="sí", antifaz="morado", botonadura="morado"),
 f(49, prenda="sotana", tunica="morado", capa="blanco", antifaz="morado", cintura="cíngulo", cintura_color="morado y oro"),
 f(50, tunica="crema", capa="crema", antifaz="negro", cintura="cordón", cintura_color="blanco y negro", botonadura="negro"),
 f(51, tunica="morado", capa="morado", otros="bocamangas blancas"),
 f(52, tunica="morado", cola="sí", antifaz="morado"),
 f(53, tunica="negro", cola="sí", antifaz="negro", cintura="abacá", cintura_color="amarillo", otros="escudo mercedario"),
 f(54, tunica="negro", cola="sí", **E),
 f(55, tunica="negro", cola="sí", **E),
 f(56, tramo="cristo", capa=SD, antifaz="morado"),
 f(56, tramo="virgen", capa=SD, antifaz="verde"),
 f(57, tunica="negro", cola="sí", antifaz="negro", otros="alpargatas de esparto negras", **E),
 f(58, tramo="cristo", tunica="morado", capa=SD, antifaz="morado"),
 f(58, tramo="virgen", tunica="verde", capa="blanco", antifaz="verde"),
 f(59, tunica="blanco", capa="blanco", antifaz="morado", cintura="cíngulo", cintura_color="morado", botonadura="morado"),
 f(60, tunica="azul", cola="sí", cintura="cíngulo", cintura_color="oro"),
 f(61, tunica="blanco", cola="sí", antifaz="negro", **E),
 f(62, tunica="negro", capa="marfil", antifaz="negro", cintura="cíngulo", cintura_color="blanco", botonadura="blanco"),
 f(63, tunica="morado", cola="sí", cintura="cíngulo", cintura_color="morado y oro"),
 f(64, tunica="negro", cola="sí", antifaz="negro", **E),
 f(65, tramo="cristo", tunica="blanco", cola="sí", antifaz="azul", cintura="cinturón de pita", cintura_color="natural", botonadura="azul"),
 f(65, tramo="virgen", tunica="crema", cola="sí", antifaz="azul", cintura="cíngulo", cintura_color="azul y oro", botonadura="azul"),
 f(66, tunica="morado", capa="negro", antifaz="negro"),
 f(67, tunica="crema", cola="sí", antifaz="verde", esclavina="verde", **E),
 f(68, tunica="negro", cola="sí", antifaz="negro", escapulario="negro", cintura="cinturón de cuero", cintura_color="negro", otros="Corazón de María en grana en el antifaz"),
 f(69, tunica="crema", capa="negro", antifaz="negro", escapulario="crema", otros="cruz trinitaria roja y azul"),
 f(70, prenda="ropón", tunica="negro", cola="sí", antifaz="negro", otros="escudo en paño rojo en el antifaz"),
 f(71, tunica="blanco", cola="sí", antifaz="negro", escapulario="negro", otros="manguitos negros"),
 f(72, prenda="sotana", tunica="blanco", capa="blanco", antifaz="blanco", cintura="cíngulo", cintura_color="blanco y azul", botonadura="azul", otros="ribetes azules"),
]
REGLAS = {3,19,24,39,43,47,57,68}  # Torreblanca (8) y Montserrat (65) ya lo dicen en fichas.csv
fichas = {int(r["id"]): r for r in csv.DictReader(open("docs/design/estampas/fichas.csv"))}
hechas = {x["id"] for x in F}
for i, r in fichas.items():
    if i not in hechas: F.append(f(i, prenda=SD))
F.sort(key=lambda x: (x["id"], x["tramo"] != "todos", x["tramo"] != "cristo"))
w = csv.DictWriter(open(sys.argv[1], "w", newline=""), fieldnames=C + ["fuente", "revisar"])
w.writeheader()
for x in F:
    r = fichas[x["id"]]
    w.writerow({**x, "hermandad": r["hermandad"], "fuente": r["fuente_tunica"] + (" · reglas en su web (~/.cofradar/webs)" if x["id"] in REGLAS else ""), "revisar": r["revisar"]})
