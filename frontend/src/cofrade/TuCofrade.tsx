import { useMemo } from "react";
import { svgCofrade, type Version } from "./dibujo";
import type { Cofrade } from "./tipos";

/**
 * Tu cofrade dibujado. `tamano` en px: 40 (listas, cuadrilla), 72 (carnet, trivial) y 160 (editor) van en
 * círculo; sin tamaño, entero en su lámina (200 × 320, se ajusta al ancho que tenga).
 */
export function TuCofrade({
  cofrade,
  version = "habito",
  tamano,
  conseguidos,
  etiqueta,
}: {
  cofrade: Cofrade;
  version?: Version;
  tamano?: number;
  conseguidos?: Set<string>;
  etiqueta?: string;
}) {
  // Sin `conseguidos` (el de otro: rival, cuadrilla), lo puesto vale: el servidor solo guarda lo conseguido
  conseguidos ??= new Set(cofrade.puestos);
  const clave = JSON.stringify(cofrade) + version + (tamano ?? "") + [...(conseguidos ?? [])].join();
  // El SVG es nuestro (sin datos de nadie más que los valores validados): se pinta tal cual
  const html = useMemo(() => svgCofrade(cofrade, version, { redondo: !!tamano, conseguidos, etiqueta }), [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span
      className={tamano ? "cf-cofrade cf-cofrade--redondo" : "cf-cofrade"}
      style={tamano ? { width: tamano, height: tamano } : undefined}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
