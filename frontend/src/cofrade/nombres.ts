import type { Cofrade, Papel } from "./tipos";

/**
 * Cómo se nombra cada papel y cada cargo, en la forma que eligió cada uno («Nazareno» o «Nazarena»). Cualquier
 * papel es para cualquiera: aquí no se decide quién puede, solo cómo se dice. Capataz, contraguía y fiscal no
 * cambian (regla de Carlos, 07/12/2026).
 */
const PAPELES: Record<Papel, [string, string]> = {
  nazareno: ["Nazareno", "Nazarena"],
  costalero: ["Costalero", "Costalera"],
  capataz: ["Capataz", "Capataz"],
  acolito: ["Acólito", "Acólita"],
  musico: ["Músico de banda", "Música de banda"],
  // Ellas van de mantilla; ellos, de chaqueta (traje oscuro y medalla). Corrección de Carlos, 07/12/2026.
  mantilla: ["De chaqueta", "Mantilla"],
  monaguillo: ["Monaguillo", "Monaguilla"],
  bulla: ["De bulla", "De bulla"],
  junta: ["De junta", "De junta"],
  aguador: ["Aguador", "Aguadora"],
};

/** Para elegir el papel antes de elegir la forma: «Nazareno/a» */
export const PAPEL_AMBOS: Record<Papel, string> = {
  nazareno: "Nazareno/a",
  costalero: "Costalero/a",
  capataz: "Capataz",
  acolito: "Acólito/a",
  musico: "Músico/a",
  mantilla: "Mantilla o chaqueta",
  monaguillo: "Monaguillo/a",
  bulla: "De bulla",
  junta: "De junta",
  aguador: "Aguador/a",
};

export const ORDEN_PAPELES = Object.keys(PAPELES) as Papel[];

export const nombrePapel = (p: Papel, forma: Cofrade["forma"] | undefined) => PAPELES[p][forma === "f" ? 1 : 0];

export const hermanoEn = (forma: Cofrade["forma"] | undefined, mayuscula = true) =>
  (forma === "f" ? "hermana" : "hermano").replace(/^h/, mayuscula ? "H" : "h");

const CARGOS: [RegExp, string][] = [
  [/\bMonaguillo\b/, "Monaguilla"],
  [/\bNazareno\b/, "Nazarena"],
  [/\bAcólito\b/, "Acólita"],
  [/\bCostalero\b/, "Costalera"],
  [/\bDiputado\b/, "Diputada"],
  [/\bHermano Mayor\b/, "Hermana Mayor"],
];

/** «Diputado de tramo» → «Diputada de tramo» si eligió la forma femenina. Capataz, contraguía y fiscal, igual. */
export function cargoEn(nombre: string, forma: Cofrade["forma"] | undefined): string {
  if (forma !== "f") return nombre;
  return CARGOS.reduce((n, [re, f]) => n.replace(re, f), nombre);
}
