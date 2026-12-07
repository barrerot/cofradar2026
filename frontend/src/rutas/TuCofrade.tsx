import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Boton, HojaDecision } from "../marco";
import { PantallaSecundaria } from "../marco/PantallaSecundaria";
import { useCargo } from "../datos/cargo";
import { useCofrade } from "../datos/cofrade";
import { useDato } from "../datos/useDato";
import { useSesion } from "../datos/sesion";
import { COLORES_PELO, PIELES, UNIFORMES, cofradePorDefecto, tieneTramos, habitoDe } from "../cofrade/dibujo";
import { ORDEN_PAPELES, PAPEL_AMBOS, cargoEn, hermanoEn, nombrePapel } from "../cofrade/nombres";
import { TuCofrade } from "../cofrade/TuCofrade";
import type { Barba, ColorPelo, Cofrade, Gafas, Mano, Papel, Pelo, Uniforme } from "../cofrade/tipos";

/**
 * Tu cofrade (F-60, P-38). Diseño: lienzo «Cofradar · Tu cofrade» de Claude Design (C y D), aprobado por
 * Carlos el 07/12/2026.
 *
 *   /mi-cofradar/cofrade/nuevo   crearlo al dar de alta la cuenta: papel y forma, hermandad, «Ya está».
 *                                Obligatorio (ExigirCofrade), en unos 20 segundos.
 *   /mi-cofradar/cofrade         retocarlo: cara, pelo, papel, hermandades y detalles.
 *
 * Nunca se pregunta «hombre o mujer»: cualquier papel es para cualquiera y solo se elige cómo se nombra.
 * «Soy hermano de…» lo dice cada uno: es de qué se viste, no un dato oficial.
 */

type CofradiaApi = { id: string; nombre: string; jornada: string };

/** Lo que se puede ver sin haber creado el cofrade: la cuenta, lo legal, la creación misma */
const LIBRES = ["/mi-cofradar/cofrade", "/mi-cofradar/cuenta", "/mi-cofradar/ajustes/privacidad", "/mi-cofradar/ayuda", "/admin", "/introduccion", "/estados"];

/** Con cuenta y sin cofrade, se crea antes de seguir (como el avatar de Snapchat). Sin cuenta, nada cambia. */
export function ExigirCofrade({ children }: { children: ReactNode }) {
  const { usuario } = useSesion();
  const { cofrade } = useCofrade();
  const { pathname, search } = useLocation();
  if (usuario && cofrade === null && !LIBRES.some((r) => pathname.startsWith(r))) {
    return <Navigate to={`/mi-cofradar/cofrade/nuevo?vuelta=${encodeURIComponent(pathname + search)}`} replace />;
  }
  return <>{children}</>;
}

function Opciones<T extends string>({
  etiqueta,
  valor,
  opciones,
  alElegir,
  muestra,
}: {
  etiqueta: string;
  valor: T;
  opciones: readonly (readonly [T, string])[];
  alElegir: (v: T) => void;
  muestra?: (v: T) => ReactNode;
}) {
  return (
    <fieldset className="cf-cofrade-opciones">
      <legend>{etiqueta}</legend>
      <div className={muestra ? "cf-cofrade-rejilla" : "cf-cofrade-chips"}>
        {opciones.map(([v, texto]) => (
          <button key={v} type="button" aria-pressed={v === valor} onClick={() => alElegir(v)} aria-label={muestra ? texto : undefined}>
            {muestra ? muestra(v) : texto}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ElegirHermandad({ valor, alElegir, quitar, conBulla }: { valor: string | null; alElegir: (id: string | null) => void; quitar?: string[]; conBulla?: boolean }) {
  const lista = useDato<CofradiaApi[]>("/cofradias", { cadaMs: 600_000 }).datos;
  const [busca, setBusca] = useState("");
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const filtradas = (lista ?? []).filter((c) => !quitar?.includes(c.id) && norm(c.nombre + " " + c.jornada).includes(norm(busca)));
  return (
    <div className="cf-cofrade-hermandades">
      <input type="search" placeholder="Buscar hermandad" aria-label="Buscar hermandad" value={busca} onChange={(e) => setBusca(e.target.value)} />
      <ul aria-label="Hermandades">
        {filtradas.map((c) => (
          <li key={c.id}>
            <button type="button" aria-pressed={c.id === valor} onClick={() => alElegir(c.id)}>
              <span className="nombre">{c.nombre}</span>
              <span className="jornada">{c.jornada}</span>
            </button>
          </li>
        ))}
      </ul>
      {conBulla ? (
        <button type="button" className="cf-cofrade-bulla" aria-pressed={valor === null} onClick={() => alElegir(null)}>
          No salgo con ninguna: voy de bulla
        </button>
      ) : null}
    </div>
  );
}

function ElegirForma({ c, alCambiar }: { c: Pick<Cofrade, "forma" | "papel">; alCambiar: (f: Cofrade["forma"]) => void }) {
  return (
    <Opciones
      etiqueta="¿Cómo te nombramos?"
      valor={c.forma}
      opciones={[
        ["m", `${nombrePapel(c.papel, "m")}, hermano`],
        ["f", `${nombrePapel(c.papel, "f")}, hermana`],
      ]}
      alElegir={alCambiar}
    />
  );
}

/** C · Crear tu cofrade, al dar de alta la cuenta */
export function CrearCofrade() {
  const navegar = useNavigate();
  const [params] = useSearchParams();
  const vuelta = params.get("vuelta")?.startsWith("/") ? params.get("vuelta")! : "/mi-cofradar";
  const { usuario } = useSesion();
  const { cofrade, guardar } = useCofrade();
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [papel, setPapel] = useState<Papel>("nazareno");
  const [forma, setForma] = useState<Cofrade["forma"]>("m");
  const [hermandad, setHermandad] = useState<string | null | undefined>(undefined);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(false);
  const [hecho, setHecho] = useState<Cofrade | null>(null);
  const [base] = useState(() => cofradePorDefecto("nazareno", "m", null));
  const nombres = useDato<CofradiaApi[]>("/cofradias", { cadaMs: 600_000 }).datos;

  if (usuario === null) return <Navigate to="/mi-cofradar" replace />;
  // Ya lo tenía (otra pestaña, otro teléfono): al editor
  if (cofrade && !hecho && !guardando) return <Navigate to="/mi-cofradar/cofrade" replace />;

  const nombreDe = (id: string | null) => nombres?.find((c) => c.id === id)?.nombre ?? "";
  // Una cara cualquiera, la misma mientras se elige (y la que se guarda)
  const muestra = { ...base, papel, forma, hermandad: hermandad ?? "el-gran-poder" };

  const crear = async () => {
    setGuardando(true);
    setError(false);
    const nuevo: Cofrade = { ...base, papel, forma, hermandad: hermandad ?? null };
    if (tieneTramos(nuevo.hermandad)) nuevo.tramo = "cristo";
    const ok = await guardar(nuevo);
    setGuardando(false);
    if (ok) {
      setHecho(nuevo);
      setPaso(3);
    } else setError(true);
  };

  if (paso === 3 && hecho) {
    const ninguna = !hecho.hermandad;
    return (
      <PantallaSecundaria titulo="Ya está" vuelta={{ etiqueta: "Mi Cofradar", ruta: vuelta }} registro="editorial">
        <div className="cf-cofrade-listo">
          <div className="cf-cofrade-par">
            <TuCofrade cofrade={hecho} version="habito" etiqueta={`Tu cofrade de hábito: ${nombrePapel(hecho.papel, hecho.forma).toLowerCase()}`} />
            <TuCofrade cofrade={hecho} version="calle" etiqueta="Tu cofrade de calle" />
          </div>
          <p>
            Tu cofrade sale de <strong>{nombrePapel(hecho.papel, hecho.forma).toLowerCase()}</strong>
            {ninguna ? null : (
              <>
                {" "}de <strong>{nombreDe(hecho.hermandad)}</strong>
              </>
            )}
            . Le hemos puesto una cara de calle cualquiera. La tuya, el pelo y los detalles, cuando quieras desde Mi Cofradar.
          </p>
          <div className="cf-cofrade-botones">
            <Boton variante="primario" tamano="52" onClick={() => navegar(vuelta, { replace: true })}>
              Seguir
            </Boton>
            <Boton variante="secundario" tamano="52" onClick={() => navegar("/mi-cofradar/cofrade", { replace: true })}>
              Personalizar más
            </Boton>
          </div>
        </div>
      </PantallaSecundaria>
    );
  }

  return (
    <PantallaSecundaria
      titulo={paso === 1 ? "Crea tu cofrade" : "¿De qué hermandad te vistes?"}
      vuelta={paso === 1 ? { etiqueta: "Tu cuenta", ruta: "/mi-cofradar/cuenta" } : { etiqueta: "Atrás", accion: () => setPaso(1) }}
      registro="editorial"
    >
      <div className="cf-cofrade-alta">
        <p className="cf-cofrade-paso">{paso} de 2</p>
        <div className="cf-cofrade-vista" aria-hidden="true">
          <TuCofrade cofrade={muestra} version="habito" />
        </div>
        {paso === 1 ? (
          <>
            <p className="cf-cofrade-intro">¿Cómo vives la Semana Santa? Cualquier papel es para cualquiera. Lo cambias cuando quieras.</p>
            <Opciones etiqueta="Tu papel" valor={papel} opciones={ORDEN_PAPELES.map((p) => [p, PAPEL_AMBOS[p]] as const)} alElegir={setPapel} />
            <ElegirForma c={{ papel, forma }} alCambiar={setForma} />
            <Boton variante="primario" tamano="52" onClick={() => setPaso(2)}>
              Seguir
            </Boton>
          </>
        ) : (
          <>
            <p className="cf-cofrade-intro">Lo dices tú. Si eres de varias, eliges aquí la que viste a tu cofrade y las demás luego.</p>
            <ElegirHermandad valor={hermandad ?? null} alElegir={setHermandad} conBulla={papel === "bulla"} />
            {error ? <p className="cf-cofrade-error" role="alert">No se ha podido guardar. Comprueba la conexión y vuelve a intentarlo.</p> : null}
            <Boton variante="primario" tamano="52" cargando={guardando} disabled={hermandad === undefined || (hermandad === null && papel !== "bulla")} onClick={() => void crear()}>
              Hecho
            </Boton>
          </>
        )}
      </div>
    </PantallaSecundaria>
  );
}

const PELOS: readonly (readonly [Pelo, string])[] = [
  ["corto", "Corto"], ["raya", "Con raya"], ["rizado", "Rizado"], ["rapado", "Rapado"], ["calvo", "Calvo"],
  ["melena", "Media melena"], ["largo", "Largo"], ["recogido", "Recogido"], ["coleta", "Coleta"],
];
const COLORES: readonly (readonly [ColorPelo, string])[] = [
  ["negro", "Negro"], ["castano", "Castaño"], ["castano-claro", "Castaño claro"], ["rubio", "Rubio"], ["pelirrojo", "Pelirrojo"], ["canoso", "Canoso"], ["blanco", "Blanco"],
];
const BARBAS: readonly (readonly [Barba, string])[] = [["no", "Sin barba"], ["dias", "De días"], ["bigote", "Bigote"], ["perilla", "Perilla"], ["barba", "Barba"]];
const GAFAS: readonly (readonly [Gafas, string])[] = [["no", "Sin gafas"], ["redondas", "Redondas"], ["cuadradas", "Cuadradas"], ["pasta", "De pasta"]];
const UNIS: readonly (readonly [Uniforme, string])[] = [["negro", "Negro"], ["azul", "Azul"], ["burdeos", "Burdeos"], ["verde", "Verde"]];

type Pestana = "cara" | "pelo" | "papel" | "hermandades" | "detalles";

/** D · Personalizar */
export function EditarCofrade() {
  const navegar = useNavigate();
  const { usuario } = useSesion();
  const { cofrade, guardar, conseguidos } = useCofrade();
  const { cargo } = useCargo();
  const [borrador, setBorrador] = useState<Cofrade | null>(null);
  const [pestana, setPestana] = useState<Pestana>("cara");
  const [version, setVersion] = useState<"habito" | "calle">("calle");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(false);
  const [anadiendo, setAnadiendo] = useState(false);
  const nombres = useDato<CofradiaApi[]>("/cofradias", { cadaMs: 600_000 }).datos;
  const c = borrador ?? cofrade;
  const cambiar = (p: Partial<Cofrade>) => c && setBorrador({ ...c, ...p });
  const cara = (p: Partial<Cofrade["cara"]>) => c && setBorrador({ ...c, cara: { ...c.cara, ...p } });
  // La vara llega con el cargo «Diputado de tramo» en Cofradar (F2, F-58): la calcula el servidor
  const conVara = conseguidos.has("vara-diputado");
  const manos = useMemo(
    (): (readonly [Mano, string])[] => [["cirio", "Cirio"], ["cruz", "Cruz"], ["insignia", "Insignia"], ...(conVara ? [["vara", "Vara · por tu cargo"] as const] : [])],
    [conVara],
  );

  if (usuario === null) return <Navigate to="/mi-cofradar" replace />;
  if (cofrade === null) return <Navigate to="/mi-cofradar/cofrade/nuevo" replace />;
  const vuelta = { etiqueta: "Mi Cofradar", ruta: "/mi-cofradar" };
  if (!c) return <PantallaSecundaria titulo="Tu cofrade" vuelta={vuelta}><p className="cf-cofrade-intro">Cargando…</p></PantallaSecundaria>;

  const nombreDe = (id: string | null) => nombres?.find((x) => x.id === id)?.nombre ?? id ?? "";
  const hecho = async () => {
    if (!borrador) return navegar(vuelta.ruta);
    setGuardando(true);
    setError(false);
    const ok = await guardar(borrador);
    setGuardando(false);
    if (ok) {
      setBorrador(null);
      navegar(vuelta.ruta);
    } else setError(true);
  };
  const habito = habitoDe(c.hermandad, c.tramo);

  let cuerpo: ReactNode;
  if (pestana === "cara") {
    cuerpo = (
      <>
        <Opciones
          etiqueta="Piel"
          valor={String(c.cara.piel)}
          opciones={PIELES.map((_, i) => [String(i + 1), `Piel ${i + 1}`] as const)}
          alElegir={(v) => cara({ piel: Number(v) })}
          muestra={(v) => <span className="cf-cofrade-color" style={{ background: PIELES[Number(v) - 1] }} />}
        />
        <Opciones etiqueta="Barba" valor={c.cara.barba} opciones={BARBAS} alElegir={(barba) => cara({ barba })} />
        <Opciones etiqueta="Gafas" valor={c.cara.gafas} opciones={GAFAS} alElegir={(gafas) => cara({ gafas })} />
      </>
    );
  } else if (pestana === "pelo") {
    cuerpo = (
      <>
        <Opciones etiqueta="Corte" valor={c.cara.pelo} opciones={PELOS} alElegir={(pelo) => cara({ pelo })} />
        <Opciones
          etiqueta="Color"
          valor={c.cara.color}
          opciones={COLORES}
          alElegir={(color) => cara({ color })}
          muestra={(v) => <span className="cf-cofrade-color" style={{ background: COLORES_PELO[v] }} />}
        />
      </>
    );
  } else if (pestana === "papel") {
    cuerpo = (
      <>
        <ElegirForma c={c} alCambiar={(forma) => cambiar({ forma })} />
        <p className="cf-cofrade-nota">
          Vale para el papel, los cargos y «{hermanoEn("m", false)}» o «{hermanoEn("f", false)}». Capataz, contraguía y fiscal no cambian.
          {cargo ? (
            <>
              {" "}Así sales: <strong>{hermanoEn(c.forma)} · {nombrePapel(c.papel, c.forma)} · {cargoEn(cargo.nombre, c.forma)}</strong>.
            </>
          ) : null}
        </p>
        <Opciones
          etiqueta="Cómo sales"
          valor={c.papel}
          opciones={ORDEN_PAPELES.map((p) => [p, nombrePapel(p, c.forma)] as const)}
          alElegir={(papel) => {
            setVersion("habito");
            cambiar({ papel });
          }}
        />
        {!c.hermandad && c.papel !== "bulla" ? <p className="cf-cofrade-error">Para salir así, elige tu hermandad en «Hermandades».</p> : null}
        {c.papel === "musico" ? (
          <>
            <p className="cf-cofrade-nota">El color del uniforme lo eliges tú: la banda no tiene por qué ser de tu hermandad.</p>
            <Opciones etiqueta="Uniforme" valor={c.uniforme} opciones={UNIS} alElegir={(uniforme) => cambiar({ uniforme })} muestra={(v) => <span className="cf-cofrade-color" style={{ background: UNIFORMES[v] }} />} />
          </>
        ) : null}
      </>
    );
  } else if (pestana === "hermandades") {
    cuerpo = anadiendo ? (
      <>
        <p className="cf-cofrade-nota">Elige otra hermandad de la que también eres.</p>
        <ElegirHermandad
          valor={null}
          quitar={[...(c.hermandad ? [c.hermandad] : []), ...c.otras]}
          alElegir={(id) => {
            if (id) cambiar({ otras: [...c.otras, id] });
            setAnadiendo(false);
          }}
        />
      </>
    ) : (
      <>
        <section className="cf-cofrade-opciones">
          <h3>La tuya</h3>
          <p className="cf-cofrade-nota">La que viste a tu cofrade de hábito.{tieneTramos(c.hermandad) ? " Tiene dos tramos: elige el tuyo." : ""}</p>
          <ElegirHermandad
            valor={c.hermandad}
            conBulla={c.papel === "bulla"}
            alElegir={(id) => cambiar({ hermandad: id, tramo: tieneTramos(id) ? "cristo" : null, otras: c.otras.filter((o) => o !== id) })}
          />
          {tieneTramos(c.hermandad) ? (
            <Opciones
              etiqueta="Tu tramo"
              valor={c.tramo ?? "cristo"}
              opciones={[["cristo", "Tramo de Cristo"], ["virgen", "Tramo de Virgen"]]}
              alElegir={(tramo) => cambiar({ tramo })}
            />
          ) : null}
        </section>
        <section className="cf-cofrade-opciones">
          <h3>También eres de</h3>
          <p className="cf-cofrade-nota">De calle llevas sus pines en la solapa. De hábito solo se ve la tuya.</p>
          <ul className="cf-cofrade-otras">
            {c.otras.map((o) => (
              <li key={o}>
                <span>{nombreDe(o)}</span>
                <Boton variante="terciario" tamano="44" aria-label={`Quitar ${nombreDe(o)}`} onClick={() => cambiar({ otras: c.otras.filter((x) => x !== o) })}>
                  Quitar
                </Boton>
              </li>
            ))}
          </ul>
          {c.otras.length < 6 ? (
            <Boton variante="secundario" tamano="44" onClick={() => setAnadiendo(true)}>
              Añadir otra
            </Boton>
          ) : null}
          <p className="cf-cofrade-nota">«Soy {hermanoEn(c.forma, false)} de…» lo dices tú: es de qué te vistes, no un dato oficial. Nadie lo comprueba.</p>
        </section>
      </>
    );
  } else {
    cuerpo = (
      <>
        {c.papel === "nazareno" ? (
          <>
            <Opciones etiqueta="En la mano" valor={c.mano} opciones={manos} alElegir={(mano) => cambiar({ mano })} />
            <Opciones
              etiqueta="Capirote"
              valor={c.capirote ? "si" : "no"}
              opciones={[["si", "Con capirote"], ["no", "Sin capirote"]]}
              alElegir={(v) => cambiar({ capirote: v === "si" })}
            />
            {c.mano === "cruz" ? <p className="cf-cofrade-nota">Con la cruz se sale sin capirote.</p> : null}
            <section className="cf-cofrade-opciones">
              <h3>La túnica</h3>
              <p className="cf-cofrade-nota">
                {habito ? descripcionHabito(habito) : "Sin datos de su túnica"}. Sale de la ficha de {nombreDe(c.hermandad)}: no se elige. Lo que la ficha no dice se dibuja neutro.
              </p>
            </section>
          </>
        ) : (
          <p className="cf-cofrade-nota">Los detalles de la mano son del nazareno. Tu hermandad viste la túnica, la dalmática o la sotana; en los demás papeles se lleva su medalla.</p>
        )}
<Estrenados c={c} conseguidos={conseguidos} alCambiar={(puestos) => cambiar({ puestos })} />
      </>
    );
  }

  return (
    <PantallaSecundaria
      titulo="Tu cofrade"
      vuelta={vuelta}
      registro="editorial"
      acciones={
        <Boton variante="primario" tamano="36" cargando={guardando} disabled={!c.hermandad && c.papel !== "bulla"} onClick={() => void hecho()}>
          Hecho
        </Boton>
      }
    >
      <div className="cf-cofrade-editor">
        <div className="cf-cofrade-vista">
          <TuCofrade cofrade={c} version={version} conseguidos={conseguidos} etiqueta={`Vista previa: tu cofrade ${version === "calle" ? "de calle" : "de hábito"}`} />
        </div>
        <div className="cf-cofrade-chips cf-cofrade-version" role="group" aria-label="Versión">
          <button type="button" aria-pressed={version === "habito"} onClick={() => setVersion("habito")}>
            De hábito
          </button>
          <button type="button" aria-pressed={version === "calle"} onClick={() => setVersion("calle")}>
            De calle
          </button>
        </div>
        <nav className="cf-cofrade-pestanas" aria-label="Partes de tu cofrade">
          {(
            [
              ["cara", "Cara"],
              ["pelo", "Pelo"],
              ["papel", "Papel"],
              ["hermandades", "Hermandades"],
              ["detalles", "Detalles"],
            ] as const
          ).map(([p, t]) => (
            <button
              key={p}
              type="button"
              aria-current={pestana === p ? "page" : undefined}
              onClick={() => {
                setPestana(p);
                setAnadiendo(false);
                if (p === "cara" || p === "pelo") setVersion("calle");
                if (p === "detalles") setVersion("habito");
              }}
            >
              {t}
            </button>
          ))}
        </nav>
        {error ? <p className="cf-cofrade-error" role="alert">No se ha podido guardar. Comprueba la conexión y vuelve a intentarlo.</p> : null}
        {cuerpo}
      </div>
    </PantallaSecundaria>
  );
}

const NOMBRE_TINTA: Record<string, string> = {
  negro: "negra", blanco: "blanca", marfil: "crema", verde: "verde", azul: "azul", morado: "morada", burdeos: "burdeos", rojo: "roja", celeste: "celeste", marron: "marrón", oro: "oro",
};

const MASCULINO: Record<string, string> = {
  negro: "negro", blanco: "blanco", marfil: "crema", verde: "verde", azul: "azul", morado: "morado", burdeos: "burdeos", rojo: "rojo", celeste: "celeste", marron: "marrón", oro: "oro",
};

function descripcionHabito(h: NonNullable<ReturnType<typeof habitoDe>>): string {
  const partes = [`Túnica ${h.tunica ? NOMBRE_TINTA[h.tunica] : "sin dato"}${h.cola ? " de cola" : ""}`];
  if (h.capa) partes.push(`capa ${NOMBRE_TINTA[h.capa]}`);
  partes.push(h.antifaz ? `antifaz ${MASCULINO[h.antifaz]}` : "antifaz sin dato");
  if (h.cintura === "esparto") partes.push("cinturón de esparto");
  else if (h.cintura === "cingulo") partes.push("cíngulo");
  else if (h.cintura === "correa") partes.push("correa");
  return partes.join(" · ");
}

/** En el carnet de Mi Cofradar (E1): tu cofrade de hábito y de calle, con su papel y sus hermandades */
export function CofradeEnCarnet() {
  const { cofrade, conseguidos } = useCofrade();
  const lista = useDato<CofradiaApi[]>("/cofradias", { cadaMs: 600_000 }).datos;
  const nombreDe = (id: string) => lista?.find((x) => x.id === id)?.nombre;
  const navegar = useNavigate();
  if (!cofrade) return null;
  const papel = nombrePapel(cofrade.papel, cofrade.forma);
  const suya = cofrade.hermandad ? nombreDe(cofrade.hermandad) : undefined;
  const otras = cofrade.otras.map((o) => nombreDe(o)).filter(Boolean);
  return (
    <button type="button" className="cf-cofrade-carnet" onClick={() => navegar("/mi-cofradar/cofrade")} aria-label="Tu cofrade: personalizarlo">
      <TuCofrade cofrade={cofrade} version="habito" tamano={72} conseguidos={conseguidos} etiqueta="Tu cofrade de hábito" />
      <TuCofrade cofrade={cofrade} version="calle" tamano={40} conseguidos={conseguidos} etiqueta="Tu cofrade de calle" />
      <span className="tx">
        <span className="papel">
          {papel}
          {suya ? ` de ${suya}` : ""}
        </span>
        {otras.length ? <span className="otras">{otras.join(", ")}</span> : null}
      </span>
    </button>
  );
}

// ── Lo que se consigue (F1 y F2 del diseño) ──────────────────────────────────────────────────────────

type Detalle = { titulo: string; texto: (forma: Cofrade["forma"]) => string; boton: string; deCalle: boolean };

/** Solo existe lo que ya es tuyo: ni en gris, ni con candado, ni «te falta». */
const DETALLES: Record<string, Detalle> = {
  "vara-diputado": {
    titulo: "La vara de diputado de tramo",
    texto: (f) => `Es tuya desde que llegaste a ${cargoEn("Diputado de tramo", f)} en Cofradar. Tu cofrade de hábito la lleva en la mano en lugar del cirio.`,
    boton: "Ponérsela",
    deCalle: false,
  },
  "sello-dar-fe": {
    titulo: "El sello de dar fe",
    texto: () => "Es tuyo desde la primera vez que diste fe de una cofradía. Va en la solapa, de calle.",
    boton: "Ponérselo",
    deCalle: true,
  },
  estampita: {
    titulo: "La estampita de tu hermandad",
    texto: () => "Es tuya porque tienes en el álbum la estampa de la hermandad que viste a tu cofrade. Asoma del bolsillo, de calle.",
    boton: "Ponérsela",
    deCalle: true,
  },
  "ramita-olivo": {
    titulo: "La ramita de olivo",
    texto: () => "Es tuya porque viste una cofradía el Domingo de Ramos y la tienes en Mi colección. Va en la solapa, de calle.",
    boton: "Ponérsela",
    deCalle: true,
  },
};

const puesto = (c: Cofrade, d: string) => (d === "vara-diputado" ? c.mano === "vara" : c.puestos.includes(d));
const poner = (c: Cofrade, d: string, si: boolean): Cofrade =>
  d === "vara-diputado"
    ? { ...c, mano: si ? "vara" : c.mano === "vara" ? "cirio" : c.mano }
    : { ...c, puestos: si ? [...new Set([...c.puestos, d])] : c.puestos.filter((x) => x !== d) };

/** En Detalles: lo estrenado de calle, para ponérselo o quitárselo (la vara va en «En la mano») */
function Estrenados({ c, conseguidos, alCambiar }: { c: Cofrade; conseguidos: Set<string>; alCambiar: (puestos: string[]) => void }) {
  const lista = Object.keys(DETALLES).filter((d) => DETALLES[d]!.deCalle && conseguidos.has(d));
  return (
    <section className="cf-cofrade-opciones">
      <h3>Lo que has estrenado</h3>
      {lista.length ? (
        <ul className="cf-cofrade-otras">
          {lista.map((d) => (
            <li key={d}>
              <span>{DETALLES[d]!.titulo}</span>
              <Boton variante={puesto(c, d) ? "secundario" : "primario"} tamano="44" onClick={() => alCambiar(poner(c, d, !puesto(c, d)).puestos)}>
                {puesto(c, d) ? "Quitar" : "Ponérselo"}
              </Boton>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="cf-cofrade-nota">Aparece aquí cuando lo consigues usando Cofradar. Te lo pones o te lo quitas cuando quieras.</p>
    </section>
  );
}

/**
 * F1 · «Tu cofrade estrena…»: la próxima vez que abres Mi Cofradar, una vez por detalle. Nunca al dar fe
 * (dar fe no se celebra). Con «Ahora no», queda en Tu cofrade › Detalles.
 */
export function EstrenoCofrade() {
  const { cofrade, conseguidos, guardar, recargar } = useCofrade();
  const [ocupado, setOcupado] = useState(false);
  const [cerrado, setCerrado] = useState<string | null>(null);
  useEffect(() => recargar(), [recargar]);
  if (!cofrade) return null;
  const nuevo = Object.keys(DETALLES).find((d) => conseguidos.has(d) && !cofrade.anunciados.includes(d) && d !== cerrado);
  if (!nuevo) return null;
  const det = DETALLES[nuevo]!;
  const responder = async (ponerlo: boolean) => {
    setOcupado(true);
    const base = ponerlo ? poner(cofrade, nuevo, true) : cofrade;
    await guardar({ ...base, anunciados: [...cofrade.anunciados, nuevo] });
    setCerrado(nuevo);
    setOcupado(false);
  };
  const conEl = poner(cofrade, nuevo, true);
  return (
    <HojaDecision
      abierta
      titulo="Tu cofrade estrena"
      alCerrar={() => void responder(false)}
      acciones={
        <>
          <Boton variante="primario" tamano="52" cargando={ocupado} onClick={() => void responder(true)}>
            {det.boton}
          </Boton>
          <Boton variante="secundario" tamano="52" disabled={ocupado} onClick={() => void responder(false)}>
            Ahora no
          </Boton>
        </>
      }
      nota="Si no, queda en Tu cofrade › Detalles, para cuando quieras."
    >
      <div className="cf-cofrade-estreno">
        <div className="cf-cofrade-vista">
          <TuCofrade cofrade={conEl} version={det.deCalle ? "calle" : "habito"} conseguidos={conseguidos} etiqueta={`Tu cofrade con ${det.titulo.toLowerCase()}`} />
        </div>
        <p className="titulo">{det.titulo}</p>
        <p>{det.texto(cofrade.forma)}</p>
      </div>
    </HojaDecision>
  );
}
