// Generado por docs/design/cofrade/generar-habitos.py desde docs/design/estampas/tunicas-piezas.csv. No se edita a mano.
import type { Habito } from "./tipos";

/** De cada hermandad, su hábito por tramo («todos», o «cristo» y «virgen»). null: la ficha no lo dice. */
export const HABITOS: Record<string, Partial<Record<"todos" | "cristo" | "virgen", Habito>>> = {
 "bendicion-y-esperanza": {
  "todos": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "verde",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "pino-montano": {
  "todos": {
   "tunica": null,
   "cola": false,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "la-mision": {
  "todos": {
   "tunica": "blanco",
   "cola": false,
   "capa": null,
   "antifaz": "azul",
   "esclavina": "azul",
   "escapulario": "azul",
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": "azul"
  }
 },
 "bellavista": {
  "todos": {
   "tunica": null,
   "cola": false,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "pasion-y-muerte": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "cristo-de-la-corona": {
  "todos": {
   "tunica": "morado",
   "cola": true,
   "capa": null,
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "salud-y-clemencia-padre-pio": {
  "todos": {
   "tunica": "marfil",
   "cola": false,
   "capa": "marfil",
   "antifaz": "burdeos",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "burdeos",
   "botonadura": "burdeos"
  }
 },
 "torreblanca": {
  "todos": {
   "tunica": "morado",
   "cola": false,
   "capa": "blanco",
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": "blanco"
  }
 },
 "alcosa": {
  "todos": {
   "tunica": null,
   "cola": false,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "san-jose-obrero": {
  "todos": {
   "tunica": null,
   "cola": false,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "la-milagrosa": {
  "todos": {
   "tunica": null,
   "cola": false,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "la-borriquita": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "la-cena": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "blanco",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": "rojo"
  }
 },
 "jesus-despojado": {
  "todos": {
   "tunica": "marfil",
   "cola": false,
   "capa": "negro",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "morado",
   "botonadura": "morado"
  }
 },
 "la-hiniesta": {
  "cristo": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "azul",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  },
  "virgen": {
   "tunica": "azul",
   "cola": false,
   "capa": null,
   "antifaz": "azul",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "la-paz": {
  "cristo": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "burdeos",
   "botonadura": "burdeos"
  },
  "virgen": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "san-roque": {
  "cristo": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": "morado"
  },
  "virgen": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "verde",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": "verde"
  }
 },
 "la-estrella": {
  "cristo": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "morado",
   "botonadura": "morado"
  },
  "virgen": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "azul",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "azul",
   "botonadura": "azul"
  }
 },
 "la-amargura": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "blanco",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "el-amor": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "san-pablo": {
  "todos": {
   "tunica": "marfil",
   "cola": false,
   "capa": "marfil",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "burdeos",
   "botonadura": null
  }
 },
 "la-redencion": {
  "cristo": {
   "tunica": "marfil",
   "cola": true,
   "capa": null,
   "antifaz": "verde",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  },
  "virgen": {
   "tunica": "marfil",
   "cola": true,
   "capa": null,
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "santa-genoveva": {
  "todos": {
   "tunica": "blanco",
   "cola": false,
   "capa": "negro",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "correa",
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "santa-marta": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": null
  }
 },
 "san-gonzalo": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "blanco",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "vera-cruz": {
  "todos": {
   "tunica": "negro",
   "cola": false,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "las-penas": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "las-aguas": {
  "todos": {
   "tunica": "blanco",
   "cola": false,
   "capa": null,
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "el-museo": {
  "cristo": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": "blanco"
  },
  "virgen": {
   "tunica": "negro",
   "cola": false,
   "capa": "blanco",
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "el-cerro": {
  "todos": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "burdeos",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "burdeos",
   "botonadura": "burdeos"
  }
 },
 "san-esteban": {
  "todos": {
   "tunica": "marfil",
   "cola": false,
   "capa": "celeste",
   "antifaz": "celeste",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "la-candelaria": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "blanco",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": "azul"
  }
 },
 "san-benito": {
  "todos": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "los-javieres": {
  "todos": {
   "tunica": "negro",
   "cola": false,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "el-dulce-nombre": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "blanco",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "los-estudiantes": {
  "todos": {
   "tunica": "negro",
   "cola": false,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "santa-cruz": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "el-carmen": {
  "todos": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "marron",
   "esclavina": null,
   "escapulario": "marron",
   "cintura": "cingulo",
   "cinturaColor": "marron",
   "botonadura": null
  }
 },
 "el-buen-fin": {
  "todos": {
   "tunica": "marron",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": null
  }
 },
 "la-sed": {
  "todos": {
   "tunica": "negro",
   "cola": false,
   "capa": "blanco",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": null
  }
 },
 "san-bernardo": {
  "todos": {
   "tunica": "morado",
   "cola": false,
   "capa": "negro",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "morado",
   "botonadura": null
  }
 },
 "la-lanzada": {
  "todos": {
   "tunica": "marfil",
   "cola": false,
   "capa": "marfil",
   "antifaz": "rojo",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "rojo",
   "botonadura": "rojo"
  }
 },
 "el-baratillo": {
  "cristo": {
   "tunica": "azul",
   "cola": true,
   "capa": null,
   "antifaz": "azul",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "rojo",
   "botonadura": "rojo"
  },
  "virgen": {
   "tunica": "azul",
   "cola": true,
   "capa": null,
   "antifaz": "azul",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": "blanco"
  }
 },
 "los-panaderos": {
  "cristo": {
   "tunica": "negro",
   "cola": false,
   "capa": "morado",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "morado",
   "botonadura": null
  },
  "virgen": {
   "tunica": "negro",
   "cola": false,
   "capa": "burdeos",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "burdeos",
   "botonadura": null
  }
 },
 "el-cristo-de-burgos": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "las-siete-palabras": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "blanco",
   "esclavina": null,
   "escapulario": "burdeos",
   "cintura": "cingulo",
   "cinturaColor": "oro",
   "botonadura": "burdeos"
  }
 },
 "los-negritos": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "blanco",
   "esclavina": null,
   "escapulario": "azul",
   "cintura": "cingulo",
   "cinturaColor": "azul",
   "botonadura": "azul"
  }
 },
 "la-exaltacion": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": "morado"
  }
 },
 "las-cigarreras": {
  "todos": {
   "tunica": "morado",
   "cola": false,
   "capa": "blanco",
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "morado",
   "botonadura": null
  }
 },
 "monte-sion": {
  "todos": {
   "tunica": "marfil",
   "cola": false,
   "capa": "marfil",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": "negro"
  }
 },
 "la-quinta-angustia": {
  "todos": {
   "tunica": "morado",
   "cola": false,
   "capa": "morado",
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "el-valle": {
  "todos": {
   "tunica": "morado",
   "cola": true,
   "capa": null,
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "pasion": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "oro",
   "botonadura": null
  }
 },
 "el-silencio": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "el-gran-poder": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "la-macarena": {
  "cristo": {
   "tunica": null,
   "cola": false,
   "capa": null,
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  },
  "virgen": {
   "tunica": null,
   "cola": false,
   "capa": null,
   "antifaz": "verde",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "el-calvario": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "la-esperanza-de-triana": {
  "cristo": {
   "tunica": "morado",
   "cola": false,
   "capa": null,
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  },
  "virgen": {
   "tunica": "verde",
   "cola": false,
   "capa": "blanco",
   "antifaz": "verde",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "los-gitanos": {
  "todos": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "morado",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "morado",
   "botonadura": "morado"
  }
 },
 "la-carreteria": {
  "todos": {
   "tunica": "azul",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "oro",
   "botonadura": null
  }
 },
 "la-soledad-de-san-buenaventura": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "el-cachorro": {
  "todos": {
   "tunica": "negro",
   "cola": false,
   "capa": "marfil",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": "blanco"
  }
 },
 "la-o": {
  "todos": {
   "tunica": "morado",
   "cola": true,
   "capa": null,
   "antifaz": null,
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "morado",
   "botonadura": null
  }
 },
 "san-isidoro": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "montserrat": {
  "cristo": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "azul",
   "esclavina": null,
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": "azul"
  },
  "virgen": {
   "tunica": "marfil",
   "cola": true,
   "capa": null,
   "antifaz": "azul",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "azul",
   "botonadura": "azul"
  }
 },
 "la-sagrada-mortaja": {
  "todos": {
   "tunica": "morado",
   "cola": false,
   "capa": "negro",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "el-sol": {
  "todos": {
   "tunica": "marfil",
   "cola": true,
   "capa": null,
   "antifaz": "verde",
   "esclavina": "verde",
   "escapulario": null,
   "cintura": "esparto",
   "cinturaColor": "marfil",
   "botonadura": null
  }
 },
 "los-servitas": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": "negro",
   "cintura": "correa",
   "cinturaColor": "negro",
   "botonadura": null
  }
 },
 "la-trinidad": {
  "todos": {
   "tunica": "marfil",
   "cola": false,
   "capa": "negro",
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": "marfil",
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "el-santo-entierro": {
  "todos": {
   "tunica": "negro",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": null,
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "la-soledad-de-san-lorenzo": {
  "todos": {
   "tunica": "blanco",
   "cola": true,
   "capa": null,
   "antifaz": "negro",
   "esclavina": null,
   "escapulario": "negro",
   "cintura": null,
   "cinturaColor": null,
   "botonadura": null
  }
 },
 "la-resurreccion": {
  "todos": {
   "tunica": "blanco",
   "cola": false,
   "capa": "blanco",
   "antifaz": "blanco",
   "esclavina": null,
   "escapulario": null,
   "cintura": "cingulo",
   "cinturaColor": "blanco",
   "botonadura": "azul"
  }
 }
};
