import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { Cofrade } from "../cofrade/tipos";
import { cabecerasSesion, useSesion } from "./sesion";

/**
 * Tu cofrade (F-60), de GET /api/yo/cofrade. Uno por cuenta, compartido por todas las pantallas: se pide una
 * vez y se avisa a todas cuando cambia. Sin cuenta no hay cofrade (la app se consulta igual).
 *
 *   undefined  aún no se sabe (o sin conexión)
 *   null       la cuenta todavía no lo ha creado: toca crearlo (obligatorio)
 */
type Estado = { usuario: string | null; cofrade: Cofrade | null | undefined; conseguidos: Set<string> };

let estado: Estado = { usuario: null, cofrade: undefined, conseguidos: new Set() };
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());
let pidiendo: string | null = null;

async function pedir(usuario: string) {
  if (pidiendo === usuario) return;
  pidiendo = usuario;
  try {
    const r = await fetch("/api/yo/cofrade", { headers: { Accept: "application/json", ...(await cabecerasSesion()) } });
    if (!r.ok) return;
    const d = (await r.json()) as { cofrade: Cofrade | null; conseguidos?: string[] };
    if (estado.usuario === usuario) {
      estado = { usuario, cofrade: d.cofrade, conseguidos: new Set(d.conseguidos ?? []) };
      avisar();
    }
  } catch {
    /* sin conexión: se queda sin saber y no se exige nada */
  } finally {
    pidiendo = null;
  }
}

/**
 * `conseguidos`: lo que se consigue usando Cofradar (vara, sello, estampita, ramita), calculado por el
 * servidor. `recargar` lo vuelve a pedir (al abrir Mi Cofradar, por si se ha conseguido algo nuevo).
 */
export function useCofrade(): { cofrade: Cofrade | null | undefined; conseguidos: Set<string>; guardar: (c: Cofrade) => Promise<boolean>; recargar: () => void } {
  const { usuario } = useSesion();
  const id = usuario?.id ?? null;
  const actual = useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => estado,
  );
  useEffect(() => {
    if (estado.usuario !== id) {
      estado = { usuario: id, cofrade: undefined, conseguidos: new Set() };
      avisar();
    }
    if (id && estado.cofrade === undefined) void pedir(id);
  }, [id]);
  const guardar = useCallback(
    async (c: Cofrade) => {
      if (!id) return false;
      try {
        const r = await fetch("/api/yo/cofrade", {
          method: "PUT",
          headers: { "Content-Type": "application/json", Accept: "application/json", ...(await cabecerasSesion()) },
          body: JSON.stringify(c),
        });
        if (!r.ok) return false;
        const d = (await r.json()) as { cofrade: Cofrade };
        estado = { ...estado, usuario: id, cofrade: d.cofrade };
        avisar();
        return true;
      } catch {
        return false;
      }
    },
    [id],
  );
  const recargar = useCallback(() => {
    if (id) void pedir(id);
  }, [id]);
  const mio = actual.usuario === id;
  return { cofrade: mio ? actual.cofrade : undefined, conseguidos: mio ? actual.conseguidos : new Set(), guardar, recargar };
}
