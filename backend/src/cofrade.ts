import { consulta } from "./bd.js";
import { verAlbum } from "./album/album.js";
import { NIVELES } from "./cargo/cargo.js";
import { puntosDe } from "./cargo/puntos.js";

/**
 * Tu cofrade (F-60): el avatar de cada cuenta, tipo Bitmoji, en dos versiones (de calle, con su cara, y de
 * hábito, según su papel). Diseño: lienzo «Cofradar · Tu cofrade» de Claude Design (07/12/2026).
 *
 * Reglas que no se negocian:
 *   - Nunca se pregunta «hombre o mujer». Cualquier papel es para cualquier persona; lo único que se elige es
 *     cómo se nombra el papel y el cargo («Nazareno» o «Nazarena»): `forma`.
 *   - «Soy hermano de…» lo dice cada uno: es «me visto de», no un dato oficial.
 *   - Los detalles que se consiguen (cargo, estampas, dar fe) no se guardan aquí: se calculan. Aquí solo va
 *     cuáles ha decidido llevar puestos.
 */
export const PAPELES = ["nazareno", "costalero", "capataz", "acolito", "musico", "mantilla", "monaguillo", "bulla", "junta", "aguador"] as const;
export const PELOS = ["corto", "raya", "rizado", "rapado", "calvo", "melena", "largo", "recogido", "coleta"] as const;
export const COLORES_PELO = ["negro", "castano", "castano-claro", "rubio", "pelirrojo", "canoso", "blanco"] as const;
export const BARBAS = ["no", "dias", "bigote", "perilla", "barba"] as const;
export const GAFAS = ["no", "redondas", "cuadradas", "pasta"] as const;
export const MANOS = ["cirio", "cruz", "vara", "insignia"] as const;
export const MUSICOS = ["negro", "azul", "burdeos", "verde"] as const;

export type Cofrade = {
  papel: (typeof PAPELES)[number];
  forma: "m" | "f";
  /** null: «No salgo con ninguna: voy de bulla» (solo de bulla) */
  hermandad: string | null;
  tramo: "cristo" | "virgen" | null;
  otras: string[];
  cara: { piel: number; pelo: (typeof PELOS)[number]; color: (typeof COLORES_PELO)[number]; barba: (typeof BARBAS)[number]; gafas: (typeof GAFAS)[number] };
  mano: (typeof MANOS)[number];
  capirote: boolean;
  uniforme: (typeof MUSICOS)[number];
  puestos: string[];
  /** Los detalles conseguidos que ya se le han anunciado con la hoja de estreno (se anuncia una vez) */
  anunciados: string[];
};

const ID = /^[a-z0-9-]{1,60}$/;
const uno = <T extends string>(lista: readonly T[], v: unknown, defecto: T): T => (lista.includes(v as T) ? (v as T) : defecto);

/** Comprueba y limpia lo que manda el teléfono. Lo que no se entiende toma su valor por defecto; sin papel o sin hermandad, no vale. */
export function validar(v: unknown): Cofrade | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (!PAPELES.includes(o.papel as never)) return null;
  const hermandad = typeof o.hermandad === "string" && ID.test(o.hermandad) ? o.hermandad : null;
  if (!hermandad && o.papel !== "bulla") return null;
  const c = (o.cara && typeof o.cara === "object" ? o.cara : {}) as Record<string, unknown>;
  const piel = Number(c.piel);
  const otras = Array.isArray(o.otras) ? o.otras.filter((x): x is string => typeof x === "string" && ID.test(x) && x !== hermandad) : [];
  const puestos = Array.isArray(o.puestos) ? o.puestos.filter((x): x is string => typeof x === "string" && ID.test(x)) : [];
  return {
    papel: o.papel as Cofrade["papel"],
    forma: o.forma === "f" ? "f" : "m",
    hermandad,
    tramo: o.tramo === "cristo" || o.tramo === "virgen" ? o.tramo : null,
    otras: [...new Set(otras)].slice(0, 6),
    cara: {
      piel: Number.isInteger(piel) && piel >= 1 && piel <= 6 ? piel : 2,
      pelo: uno(PELOS, c.pelo, "corto"),
      color: uno(COLORES_PELO, c.color, "castano"),
      barba: uno(BARBAS, c.barba, "no"),
      gafas: uno(GAFAS, c.gafas, "no"),
    },
    mano: uno(MANOS, o.mano, "cirio"),
    capirote: o.capirote !== false,
    uniforme: uno(MUSICOS, o.uniforme, "negro"),
    puestos: [...new Set(puestos)].slice(0, 20),
    anunciados: Array.isArray(o.anunciados) ? [...new Set(o.anunciados.filter((x): x is string => typeof x === "string" && ID.test(x)))].slice(0, 40) : [],
  };
}

export async function cofradeDe(usuario: string): Promise<Cofrade | null> {
  const { rows } = await consulta<{ datos: unknown }>("select datos from cofrade where usuario_id = $1", [usuario]);
  return rows[0] ? validar(rows[0].datos) : null;
}

export async function guardarCofrade(usuario: string, c: Cofrade): Promise<void> {
  await consulta(
    `insert into cofrade (usuario_id, datos, actualizado) values ($1, $2, now())
     on conflict (usuario_id) do update set datos = excluded.datos, actualizado = now()`,
    [usuario, JSON.stringify(c)],
  );
}

/** El de varios a la vez (cuadrillas, trivial online). */
export async function cofradesDe(ids: string[]): Promise<Map<string, Cofrade>> {
  if (!ids.length) return new Map();
  const { rows } = await consulta<{ usuario_id: string; datos: unknown }>("select usuario_id, datos from cofrade where usuario_id = any($1)", [ids]);
  const m = new Map<string, Cofrade>();
  for (const r of rows) {
    const c = validar(r.datos);
    if (c) m.set(r.usuario_id, c);
  }
  return m;
}

/**
 * Lo que se consigue (F-60, lámina F2 del diseño). Sale de lo que ya existe y se calcula cada vez: no se guarda.
 *   vara-diputado  llegas al cargo «Diputado de tramo» en Cofradar (de hábito, en la mano)
 *   sello-dar-fe   la primera vez que das fe de una cofradía (de calle, en la solapa; granate: es lo tuyo)
 *   estampita      tienes en el álbum la estampa de la hermandad que viste a tu cofrade (de calle, en el bolsillo)
 *   ramita-olivo   viste una cofradía del Domingo de Ramos y está en Mi colección (de calle, en la solapa)
 * Lo que no se tiene no existe: ni en gris, ni con candado, ni «te falta».
 */
export const DETALLES = ["vara-diputado", "sello-dar-fe", "estampita", "ramita-olivo"] as const;
const VARA = NIVELES.find((n) => n.nombre === "Diputado de tramo")!.desde;

export async function conseguidosDe(usuario: string, c: Cofrade | null): Promise<string[]> {
  const [puntos, album, fe] = await Promise.all([
    puntosDe(usuario),
    verAlbum(usuario),
    consulta<{ hay: boolean }>("select exists (select 1 from aportacion where usuario_id = $1) as hay", [usuario]),
  ]);
  const estampas = album.jornadas.flatMap((j) => j.estampas.map((e) => ({ ...e, jornada: j.nombre })));
  const suya = c?.hermandad ? estampas.find((e) => e.cofradia === c.hermandad) : undefined;
  const lista: string[] = [];
  if (puntos.cargo.puntos >= VARA) lista.push("vara-diputado");
  if (fe.rows[0]?.hay) lista.push("sello-dar-fe");
  if (suya && (suya.conoces || suya.vista.length || suya.fe.length)) lista.push("estampita");
  if (estampas.some((e) => e.jornada === "Domingo de Ramos" && e.vista.length)) lista.push("ramita-olivo");
  return lista;
}
