/**
 * Tu cofrade (F-60). Lo mismo que guarda el servidor (backend/src/cofrade.ts).
 * Nunca se pregunta «hombre o mujer»: `forma` solo dice cómo se nombra el papel y el cargo.
 */
export type Papel = "nazareno" | "costalero" | "capataz" | "acolito" | "musico" | "mantilla" | "monaguillo" | "bulla" | "junta" | "aguador";
export type Pelo = "corto" | "raya" | "rizado" | "rapado" | "calvo" | "melena" | "largo" | "recogido" | "coleta";
export type ColorPelo = "negro" | "castano" | "castano-claro" | "rubio" | "pelirrojo" | "canoso" | "blanco";
export type Barba = "no" | "dias" | "bigote" | "perilla" | "barba";
export type Gafas = "no" | "redondas" | "cuadradas" | "pasta";
export type Mano = "cirio" | "cruz" | "vara" | "insignia";
export type Uniforme = "negro" | "azul" | "burdeos" | "verde";

export type Cofrade = {
  papel: Papel;
  forma: "m" | "f";
  /** La que viste al cofrade. null: «No salgo con ninguna: voy de bulla» */
  hermandad: string | null;
  tramo: "cristo" | "virgen" | null;
  otras: string[];
  cara: { piel: number; pelo: Pelo; color: ColorPelo; barba: Barba; gafas: Gafas };
  mano: Mano;
  capirote: boolean;
  uniforme: Uniforme;
  /** Lo conseguido que se lleva puesto */
  puestos: string[];
  /** Lo conseguido que ya se anunció con la hoja de estreno */
  anunciados: string[];
};

export type Tinta = "negro" | "blanco" | "marfil" | "verde" | "azul" | "morado" | "burdeos" | "rojo" | "celeste" | "marron" | "oro";

/** El hábito de nazareno de una hermandad y tramo, pieza a pieza. null: la ficha no lo dice. */
export type Habito = {
  tunica: Tinta | null;
  cola: boolean;
  capa: Tinta | null;
  antifaz: Tinta | null;
  esclavina: Tinta | null;
  escapulario: Tinta | null;
  cintura: "esparto" | "cingulo" | "correa" | null;
  cinturaColor: Tinta | null;
  botonadura: Tinta | null;
};
