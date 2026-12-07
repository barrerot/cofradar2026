-- Tablas de los datos base de Cofradar en Supabase (Postgres).
-- Son las ocho entidades de docs/datos/MODELO.md, con los mismos nombres y columnas, y `recorrido`,
-- la línea de cada salida (docs/datos/itinerarios/<año>/).
-- Se puede ejecutar las veces que haga falta: solo crea lo que no existe. Los datos los carga
-- `npm run cargar:datos -w backend` (scripts/cargar-supabase.ts).
--
-- Seguridad: RLS activado y sin políticas. Nadie lee estas tablas con la clave pública;
-- solo el servidor Express, con la clave secreta o la conexión directa.

create table if not exists punto_geografico (
  id        integer primary key,
  nombre    text not null,
  tipo      text not null check (tipo in ('calle', 'plaza', 'templo', 'puente', 'otro')),
  latitud   numeric(8, 5),
  longitud  numeric(8, 5)
);

create table if not exists templo (
  id                   integer primary key,
  nombre               text not null,
  direccion            text,
  punto_geografico_id  integer not null references punto_geografico (id)
);

create table if not exists hermandad (
  id                integer primary key,
  nombre            text not null,
  nombre_oficial    text not null,
  templo_id         integer not null references templo (id),
  escudo            text,
  web               text,
  historia          text,
  fundacion         text,
  numero_hermanos   integer,
  numero_nazarenos  integer,
  duracion_cortejo  integer
);

-- Los tipos de elemento del cortejo (5.4, aprobada por Carlos el 22/10/2026): «Cruz de guía · La cruz que
-- abre el cortejo», «Palio · El paso de la Virgen». `clave` marca los que la app necesita reconocer
-- ('cruz_guia'). Se corrigen en el panel (Taxonomías) y se exportan a docs/datos/elemento.csv.
create table if not exists elemento (
  id      integer primary key,
  nombre  text not null,
  llano   text not null,
  orden   integer not null,
  clave   text unique
);

-- Los lugares de la ciudad que importan, en orden (5.4, aprobada el 22/10/2026): la carrera oficial
-- (La Campana… Catedral) y otros como la Plaza del Duque. Antes estaban escritos en el código.
create table if not exists hito (
  id                   integer primary key,
  punto_geografico_id  integer not null unique references punto_geografico (id),
  orden                integer not null,
  carrera_oficial      boolean not null default false
);

create table if not exists paso (
  id            integer primary key,
  hermandad_id  integer not null references hermandad (id),
  nombre        text not null,
  orden         integer not null,
  autor         text,
  capataz       text,
  musica        text,
  fotografia    text,
  unique (hermandad_id, orden)
);

create table if not exists edicion (
  id    integer primary key,
  anio  integer not null unique
);

create table if not exists jornada (
  id      integer primary key,
  nombre  text not null,
  orden   integer not null unique
);

create table if not exists salida_procesional (
  id            integer primary key,
  hermandad_id  integer not null references hermandad (id),
  edicion_id    integer not null references edicion (id),
  jornada_id    integer not null references jornada (id),
  estado        text
);

-- fecha_hora es la hora de Sevilla tal como la da el programa ('2026-04-03T02:30'), sin zona horaria.
create table if not exists punto_itinerario (
  id                     integer primary key,
  salida_procesional_id  integer not null references salida_procesional (id),
  punto_geografico_id    integer not null references punto_geografico (id),
  referencia             text not null check (referencia in ('cruz_guia', 'ultimo_paso')),
  fecha_hora             timestamp not null,
  hora_publicada         boolean not null,
  orden                  integer not null
);

-- Una línea continua, ordenada y orientada por salida: el GeoJSON entero de docs/datos/itinerarios/<año>/.
create table if not exists recorrido (
  salida_procesional_id  integer primary key references salida_procesional (id),
  geojson                jsonb not null,
  metros                 integer,
  provisional            boolean not null default true
);

-- De qué tipo es cada paso (5.4): misterio, palio… Vacío mientras no se sepa.
alter table paso add column if not exists elemento_id integer references elemento (id);

-- Las imágenes titulares de cada paso, su autor y su año (22/10/2026, del archivo de Carlos
-- semana_santa_sevilla_2025.csv). Texto libre: un paso con varias imágenes las separa con « / »
-- («Bonilla Cornejo (Cristo) / Miguel Láinez Capote (Virgen)») y el año admite «1994 (remodelado
-- en 2002)». `autor` se queda como la explicación larga.
alter table paso add column if not exists titulares    text;
alter table paso add column if not exists autor_imagen text;
alter table paso add column if not exists anio_imagen  text;

create index if not exists paso_hermandad on paso (hermandad_id);
create index if not exists salida_jornada on salida_procesional (edicion_id, jornada_id);
create index if not exists salida_hermandad on salida_procesional (hermandad_id);
create index if not exists itinerario_salida on punto_itinerario (salida_procesional_id, referencia, orden);

alter table punto_geografico   enable row level security;
alter table templo             enable row level security;
alter table hermandad          enable row level security;
alter table paso               enable row level security;
alter table edicion            enable row level security;
alter table jornada            enable row level security;
alter table salida_procesional enable row level security;
alter table punto_itinerario   enable row level security;
alter table recorrido          enable row level security;
alter table elemento           enable row level security;
alter table hito               enable row level security;

-- ── Lo personal de cada cuenta (decisión del 20/10/2026: seguir y marcar vista piden cuenta) ──
-- No son datos base: la carga (cargar-supabase.ts) no las toca nunca. Por eso NO llevan clave ajena a
-- `hermandad`: la carga vacía y vuelve a llenar las tablas base, y con la clave lo impediría (o, en
-- cascada, borraría lo de todos). `hermandad_id` es el id del CSV, que no cambia al recargar.
-- Al borrar la cuenta en Supabase Auth se borra todo lo suyo (on delete cascade).

-- Las cofradías que sigue cada persona
create table if not exists seguida (
  usuario_id    uuid not null references auth.users (id) on delete cascade,
  hermandad_id  integer not null,
  creada        timestamptz not null default now(),
  primary key (usuario_id, hermandad_id)
);

-- Las que ha visto, por año: Mi colección (P-21) junta las de todos los años
create table if not exists vista (
  usuario_id    uuid not null references auth.users (id) on delete cascade,
  hermandad_id  integer not null,
  anio          integer not null,
  creada        timestamptz not null default now(),
  primary key (usuario_id, hermandad_id, anio)
);

alter table seguida enable row level security;
alter table vista   enable row level security;

-- ── Las aportaciones de «Dar fe» (aprobada por Carlos el 21/10/2026; MODELO.md, «Abierto», 7) ──
-- Una fila por cada vez que alguien da fe. Guarda por separado el REGISTRO PERSONAL (quién, qué, cuándo,
-- desde dónde, y sus puntos base, que no cambian nunca) y el VALOR COLABORATIVO que le da el motor
-- (`resultado` y `bonus`), que se calcula después y nunca se enseña como «rechazada».
-- Como `seguida` y `vista`: sin clave ajena a `hermandad` y borrada con la cuenta.
create table if not exists aportacion (
  id            uuid primary key default gen_random_uuid(),
  usuario_id    uuid not null references auth.users (id) on delete cascade,
  -- El id que le pone el teléfono: si la reenvía (sin conexión, reintentos), no se duplica
  cliente_id    text not null,
  hermandad_id  integer not null,
  -- 0 la cruz de guía, 1..3 los pasos en el orden del cortejo; null es «Estoy viendo la cofradía»
  elemento      smallint check (elemento between 0 and 3),
  -- Dónde estaba quien dio fe, si el teléfono lo sabía, y con qué precisión (metros)
  latitud       numeric(8, 5),
  longitud      numeric(8, 5),
  precision_m   integer,
  -- Cuándo lo vio (lo dice el teléfono, no se da por fiable sin más) y cuándo llegó aquí
  observada     timestamptz not null,
  recibida      timestamptz not null default now(),
  -- Los cuatro controles del momento (BUL-186): si los supera, puntos base
  plausible     boolean not null,
  puntos_base   integer not null default 0,
  -- Lo que hizo el motor con ella: consolidada, sin_resolver, contradicha o fuera_del_calculo
  resultado     text,
  bonus         integer not null default 0,
  -- Hecha con el reloj de prueba (?ahora=): se borra antes del lanzamiento
  de_prueba     boolean not null default false,
  unique (usuario_id, cliente_id)
);

create index if not exists aportacion_hermandad on aportacion (hermandad_id, observada);
create index if not exists aportacion_usuario on aportacion (usuario_id, observada);

alter table aportacion enable row level security;

-- ── El registro del panel de administración (aprobada por Carlos el 22/10/2026; 5.2, F-39, F-40) ──
-- Las excepciones que el motor no puede deducir, una fila por cada cosa que se publica desde el panel:
--   aviso_jornada       afecta a toda la jornada; `clase` 'lluvia' u 'otro'          («Lluvia · Las hermandades están valorando su salida»)
--   incidencia          de una cofradía, en texto                                  («La Macarena · El palio vuelve a su templo por la Campana»)
--   cancelada           una cofradía que no sale; `texto` es la nota               («Los Gitanos · decisión del cabildo por la lluvia»)
--   retirar_alteracion  esconde una alteración que publicó el motor; `clase` es su tipo, `detalle` como se
--                       veía («Retraso 12 min») y `texto` el motivo
-- Nada se borra: retirar es rellenar `retirada`, con quién y por qué. Va aparte de `salida_procesional`
-- porque la carga de los CSV vacía las tablas base, y porque así queda quién lo hizo y cuándo.
-- Sin clave ajena a `hermandad` (como `aportacion`). Al borrar la cuenta de quien publicó, la fila se
-- queda (es el histórico del día) y conserva el correo.
create table if not exists registro_panel (
  id               uuid primary key default gen_random_uuid(),
  anio             integer not null,
  jornada_id       integer not null,
  tipo             text not null check (tipo in ('aviso_jornada', 'incidencia', 'cancelada', 'retirar_alteracion')),
  hermandad_id     integer,
  clase            text,
  detalle          text,
  texto            text not null check (length(trim(texto)) > 0),
  autor_id         uuid references auth.users (id) on delete set null,
  autor_email      text not null,
  creada           timestamptz not null default now(),
  retirada         timestamptz,
  retirada_email   text,
  retirada_motivo  text,
  -- Hecha con el reloj de prueba: se borra antes del lanzamiento (como en `aportacion`)
  de_prueba        boolean not null default false,
  check (tipo = 'aviso_jornada' or hermandad_id is not null),
  check ((retirada is null) = (retirada_motivo is null))
);

create index if not exists registro_panel_jornada on registro_panel (anio, jornada_id, creada);

alter table registro_panel enable row level security;

-- Corregir un aviso de jornada o una incidencia (BUL-329, opción A aprobada por Carlos el 28/10/2026):
-- en un solo paso, retira la fila con el motivo «Corregido» y publica otra igual con el texto nuevo.
-- Nada se sobrescribe: el registro guarda los dos textos. Devuelve la fila nueva, o null si la de antes
-- no existe, no se puede corregir o ya estaba retirada.
create or replace function corregir_registro(p_id uuid, p_texto text, p_autor uuid, p_email text, p_cuando timestamptz)
returns uuid language plpgsql as $$
declare
  antes registro_panel;
  nueva uuid;
begin
  update registro_panel set retirada = p_cuando, retirada_email = p_email, retirada_motivo = 'Corregido'
  where id = p_id and retirada is null and tipo in ('aviso_jornada', 'incidencia')
  returning * into antes;
  if not found then return null; end if;
  insert into registro_panel (anio, jornada_id, tipo, hermandad_id, clase, detalle, texto, autor_id, autor_email, creada, de_prueba)
  values (antes.anio, antes.jornada_id, antes.tipo, antes.hermandad_id, antes.clase, antes.detalle, p_texto, p_autor, p_email, p_cuando, antes.de_prueba)
  returning id into nueva;
  return nueva;
end;
$$;
revoke all on function corregir_registro(uuid, text, uuid, text, timestamptz) from public, anon, authenticated;

-- ── Cuánta gente abre Cofradar cada jornada (aprobada por Carlos el 25/10/2026; BUL-213) ──
-- Solo dos contadores por jornada, sin saber quién: el teléfono se apunta él mismo qué jornadas ha
-- abierto y avisa una vez por jornada, diciendo si ya la abrió otra jornada de esa Semana Santa.
--   abiertas   cuántos teléfonos la han abierto esa jornada          («¿Lo entienden?», con los que dan fe)
--   vuelven    de ellos, cuántos ya la habían abierto otra jornada   («¿Les resulta útil?»)
-- Sin usuario, sin IP, sin ningún id del teléfono. Quien borra los datos del navegador cuenta dos veces.
create table if not exists metrica_apertura (
  anio        integer not null,
  jornada_id  integer not null,
  -- Con el reloj de prueba (?ahora=): se borra antes del lanzamiento
  de_prueba   boolean not null default false,
  abiertas    integer not null default 0,
  vuelven     integer not null default 0,
  primary key (anio, jornada_id, de_prueba)
);

alter table metrica_apertura enable row level security;

-- El servidor junta los avisos en memoria y los suma de vez en cuando, en una sola escritura
create or replace function sumar_aperturas(p_anio integer, p_jornada integer, p_prueba boolean, p_abiertas integer, p_vuelven integer)
returns void language sql as $$
  insert into metrica_apertura (anio, jornada_id, de_prueba, abiertas, vuelven)
  values (p_anio, p_jornada, p_prueba, p_abiertas, p_vuelven)
  on conflict (anio, jornada_id, de_prueba)
  do update set abiertas = metrica_apertura.abiertas + excluded.abiertas, vuelven = metrica_apertura.vuelven + excluded.vuelven;
$$;
revoke all on function sumar_aperturas(integer, integer, boolean, integer, integer) from public, anon, authenticated;

-- ── Trivial online por turnos (F-51, P-33; aprobada por Carlos el 10/11/2026) ──
-- Partidas a distancia entre dos cuentas, con el tablero cofrade y seis estrellas. El servidor manda:
-- dado, posiciones, preguntas, plazos y resultado (backend/src/trivial/). Las transiciones se hacen en
-- una transacción con la partida bloqueada (select … for update) y `version` sube en cada una.
-- Al borrar una cuenta (decisión de Carlos, «A»): sus partidas en marcha las gana el rival como por
-- rendición (rutas/cuenta.ts), las terminadas se quedan y su puesto queda vacío («Jugador eliminado»).

-- El alias público: lo único que ve el rival. Único sin distinguir mayúsculas.
create table if not exists trivial_jugador (
  usuario_id  uuid primary key references auth.users (id) on delete cascade,
  alias       text not null check (alias ~ '^[A-Za-z0-9_ÁÉÍÓÚÜÑáéíóúüñ]{3,20}$'),
  creado      timestamptz not null default now(),
  cambiado    timestamptz not null default now()
);
create unique index if not exists trivial_jugador_alias on trivial_jugador (lower(alias));

-- Cada versión publicada del banco. Una sola activa: la que usan las invitaciones y búsquedas nuevas.
-- Se conserva mientras la use alguna partida, invitación o búsqueda (no se borra nunca sola).
create table if not exists trivial_banco (
  version     integer primary key,
  titulo      text not null,
  categorias  jsonb not null,          -- [{ id, nombre, temas: [..], preguntas }]
  huella      text not null,           -- sha256 del CSV de origen: si no cambia, no se publica otra
  preguntas   integer not null,
  activa      boolean not null default false,
  publicada   timestamptz not null default now()
);
create unique index if not exists trivial_banco_activa on trivial_banco (activa) where activa;

create table if not exists trivial_pregunta (
  banco_version  integer not null references trivial_banco (version) on delete cascade,
  id             integer not null,     -- el id del CSV
  categoria      text not null,
  tema           text not null,
  hermandad      text not null,
  dificultad     text not null,
  lote           integer,
  enunciado      text not null,
  opciones       jsonb not null,       -- [{ id, texto }]: ids opacos, no dicen cuál es la buena
  correcta       text not null,        -- id de la opción buena
  explicacion    text not null default '',
  fuente         text not null,
  primary key (banco_version, id)
);
create index if not exists trivial_pregunta_categoria on trivial_pregunta (banco_version, categoria);

create table if not exists trivial_invitacion (
  token          text primary key,     -- aleatorio, va en el enlace
  anfitrion_id   uuid not null references auth.users (id) on delete cascade,
  banco_version  integer not null references trivial_banco (version),
  estado         text not null default 'pendiente' check (estado in ('pendiente', 'aceptada', 'cancelada')),
  creada         timestamptz not null default now(),
  vence          timestamptz not null,
  partida_id     uuid
);
create index if not exists trivial_invitacion_anfitrion on trivial_invitacion (anfitrion_id, estado);

-- Quien busca rival. Una búsqueda activa por cuenta; caduca a las 24 horas.
create table if not exists trivial_cola (
  id             uuid primary key default gen_random_uuid(),
  usuario_id     uuid not null references auth.users (id) on delete cascade,
  banco_version  integer not null references trivial_banco (version),
  estado         text not null default 'buscando' check (estado in ('buscando', 'emparejada', 'cancelada')),
  creada         timestamptz not null default now(),
  vence          timestamptz not null,
  partida_id     uuid
);
create unique index if not exists trivial_cola_una on trivial_cola (usuario_id) where estado = 'buscando';

create table if not exists trivial_partida (
  id                     uuid primary key default gen_random_uuid(),
  -- Puesto 0 y puesto 1. Se vacían si la persona borra su cuenta.
  jugador_0              uuid references auth.users (id) on delete set null,
  jugador_1              uuid references auth.users (id) on delete set null,
  banco_version          integer not null references trivial_banco (version),
  reglas                 text not null,
  tablero                text not null,
  origen                 text not null check (origen in ('invitacion', 'cola', 'revancha')),
  estado                 text not null default 'activa' check (estado in ('activa', 'finalizada')),
  motivo                 text check (motivo in ('estrellas', 'rendicion', 'inactividad')),
  ganador                smallint check (ganador in (0, 1)),   -- vacío en inactividad
  posiciones             jsonb not null,       -- [casilla del 0, casilla del 1]
  estrellas              jsonb not null,       -- [[categorías del 0], [categorías del 1]]
  turno                  smallint not null check (turno in (0, 1)),
  turno_n                integer not null default 1,
  turno_desde            timestamptz not null,
  turno_vence            timestamptz not null,
  fase                   text not null check (fase in ('tirar', 'mover', 'responder')),
  tirada                 smallint,
  destinos               jsonb,                -- casillas a las que se puede ir con la tirada
  pregunta               jsonb,                -- la pendiente: { jugada, id, categoria, casilla, estrella, opciones }
  vencimientos_seguidos  smallint not null default 0,
  acciones               jsonb not null default '{}',   -- la última acción de cada puesto, para reintentos
  version                integer not null default 1,
  creada                 timestamptz not null default now(),
  terminada              timestamptz
);
create index if not exists trivial_partida_0 on trivial_partida (jugador_0, estado);
create index if not exists trivial_partida_1 on trivial_partida (jugador_1, estado);

-- Cada pregunta que ha salido en una partida y lo que pasó con ella
create table if not exists trivial_jugada (
  partida_id   uuid not null references trivial_partida (id) on delete cascade,
  n            integer not null,
  turno_n      integer not null,
  puesto       smallint not null,
  pregunta_id  integer not null,
  categoria    text not null,
  casilla      text not null,
  mostrada     timestamptz not null default now(),
  respuesta    text,                 -- id de la opción elegida
  acierto      boolean,
  resultado    text check (resultado in ('acierto', 'fallo', 'vencida')),
  resuelta     timestamptz,
  primary key (partida_id, n)
);

alter table trivial_jugador    enable row level security;
alter table trivial_banco      enable row level security;
alter table trivial_pregunta   enable row level security;
alter table trivial_invitacion enable row level security;
alter table trivial_cola       enable row level security;
alter table trivial_partida    enable row level security;
alter table trivial_jugada     enable row level security;

-- La revancha (F-52) es otro origen de partida. Para las bases creadas antes de que existiera:
alter table trivial_partida drop constraint if exists trivial_partida_origen_check;
alter table trivial_partida add constraint trivial_partida_origen_check check (origen in ('invitacion', 'cola', 'revancha'));

-- Revancha (F-52): al acabar una partida, uno de los dos se la pide al otro. Llega a su bandeja, vale 72
-- horas y solo hay una pendiente por pareja. Si la acepta, empieza una partida normal (origen 'revancha').
create table if not exists trivial_revancha (
  id              uuid primary key default gen_random_uuid(),
  partida_origen  uuid not null references trivial_partida (id) on delete cascade,
  de_id           uuid not null references auth.users (id) on delete cascade,
  para_id         uuid not null references auth.users (id) on delete cascade,
  estado          text not null default 'pendiente' check (estado in ('pendiente', 'aceptada', 'rechazada', 'cancelada', 'caducada')),
  creada          timestamptz not null default now(),
  vence           timestamptz not null,
  partida_id      uuid
);
create unique index if not exists trivial_revancha_una on trivial_revancha (least(de_id, para_id), greatest(de_id, para_id)) where estado = 'pendiente';
create index if not exists trivial_revancha_para on trivial_revancha (para_id, estado);
create index if not exists trivial_revancha_de on trivial_revancha (de_id, estado);
alter table trivial_revancha enable row level security;

-- ── Número de hermano (F-54) ────────────────────────────────────────────────────────────────────────
-- Cada cuenta, su número por orden de llegada, como la antigüedad en una hermandad («hermano nº 214 de
-- Cofradar»). No se reutiliza nunca: al borrar la cuenta la fila se queda, sin usuario. Las cuentas de
-- prueba (@cofradar.invalid, las de las pruebas de carga) no tienen número.
create table if not exists hermano (
  numero      integer generated always as identity primary key,
  usuario_id  uuid unique references auth.users (id) on delete set null,
  desde       timestamptz not null
);
alter table hermano enable row level security;

-- Las cuentas que ya existían, por su fecha de alta (solo las que aún no tienen número)
insert into hermano (usuario_id, desde)
  select u.id, u.created_at from auth.users u
  where not exists (select 1 from hermano h where h.usuario_id = u.id)
    and coalesce(u.email, '') not like '%@cofradar.invalid'
  order by u.created_at, u.id;

-- Las nuevas, al darse de alta. Si algo fallara aquí, el alta sigue: el servidor da el número la primera
-- vez que lo pide (backend/src/hermano.ts).
create or replace function public.dar_numero_de_hermano() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.email, '') like '%@cofradar.invalid' then
    return new;
  end if;
  begin
    insert into public.hermano (usuario_id, desde) values (new.id, coalesce(new.created_at, now()))
      on conflict (usuario_id) do nothing;
  exception when others then
    null;
  end;
  return new;
end;
$$;
drop trigger if exists dar_numero_de_hermano on auth.users;
create trigger dar_numero_de_hermano after insert on auth.users
  for each row execute function public.dar_numero_de_hermano();

-- ── La pregunta del día y el cirio encendido (F-55; aprobada por Carlos el 10/11/2026) ─────────────
-- Durante la Cuaresma, una pregunta al día, la misma para todos, que cambia a las 00:00 de Madrid. Sale
-- del banco del trivial. Contestar cada día (aciertes o no) mantiene el cirio encendido; dejar pasar un
-- día lo apaga. El calendario lo carga scripts/importar-cuaresma.ts desde docs/datos/trivial/cuaresma-AAAA.csv.
create table if not exists dia_pregunta (
  fecha        date primary key,       -- día de Madrid
  dia          smallint not null check (dia between 1 and 60),   -- «Día 23 de Cuaresma»
  pregunta_id  integer not null        -- el id del CSV del trivial (igual en todas las versiones del banco)
);
alter table dia_pregunta enable row level security;

-- Lo que contestó cada uno. Una por persona y día. Las contestadas con el reloj de prueba (RELOJ_DE_PRUEBA)
-- van aparte, marcadas de_prueba, y no se mezclan nunca con las de verdad.
create table if not exists dia_respuesta (
  usuario_id     uuid not null references auth.users (id) on delete cascade,
  de_prueba      boolean not null default false,
  fecha          date not null,
  pregunta_id    integer not null,
  banco_version  integer not null,
  respuesta      text not null,        -- id de la opción elegida
  acierto        boolean not null,
  creada         timestamptz not null default now(),
  primary key (usuario_id, de_prueba, fecha)
);
create index if not exists dia_respuesta_fecha on dia_respuesta (fecha);
alter table dia_respuesta enable row level security;

-- ── Cuadrillas (F-57; aprobadas por Carlos el 10/11/2026) ──────────────────────────────────────────
-- Un grupo privado de amigos, de 2 a 30. Quien la crea es el capataz; entra gente con un enlace (7 días,
-- varios usos). Dentro se ven el alias, el número de hermano, el cirio y las partidas entre miembros, por
-- orden alfabético y sin podio; nunca puntos ni dónde ha estado nadie. Si el capataz sale, lo es quien
-- lleve más tiempo dentro; si sale el último, la cuadrilla desaparece (backend/src/cuadrillas/).
create table if not exists cuadrilla (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null check (char_length(nombre) between 1 and 30),
  capataz_id  uuid references auth.users (id) on delete set null,
  creada      timestamptz not null default now()
);
alter table cuadrilla enable row level security;

create table if not exists cuadrilla_miembro (
  cuadrilla_id  uuid not null references cuadrilla (id) on delete cascade,
  usuario_id    uuid not null references auth.users (id) on delete cascade,
  desde         timestamptz not null default now(),
  primary key (cuadrilla_id, usuario_id)
);
create index if not exists cuadrilla_miembro_usuario on cuadrilla_miembro (usuario_id);
alter table cuadrilla_miembro enable row level security;

-- El enlace de invitación. Lo puede sacar cualquier miembro; anularlo, solo el capataz.
create table if not exists cuadrilla_enlace (
  token         text primary key,
  cuadrilla_id  uuid not null references cuadrilla (id) on delete cascade,
  creado_por    uuid references auth.users (id) on delete set null,
  creado        timestamptz not null default now(),
  vence         timestamptz not null,
  anulado       boolean not null default false
);
create index if not exists cuadrilla_enlace_cuadrilla on cuadrilla_enlace (cuadrilla_id);
alter table cuadrilla_enlace enable row level security;

-- Retar a un miembro: le llega a su bandeja como la revancha (72 horas, una pendiente por pareja). Si la
-- acepta, empieza una partida normal (origen 'cuadrilla').
create table if not exists cuadrilla_reto (
  id            uuid primary key default gen_random_uuid(),
  cuadrilla_id  uuid not null references cuadrilla (id) on delete cascade,
  de_id         uuid not null references auth.users (id) on delete cascade,
  para_id       uuid not null references auth.users (id) on delete cascade,
  estado        text not null default 'pendiente' check (estado in ('pendiente', 'aceptado', 'rechazado', 'cancelado', 'caducado')),
  creada        timestamptz not null default now(),
  vence         timestamptz not null,
  partida_id    uuid
);
create unique index if not exists cuadrilla_reto_uno on cuadrilla_reto (least(de_id, para_id), greatest(de_id, para_id)) where estado = 'pendiente';
create index if not exists cuadrilla_reto_para on cuadrilla_reto (para_id, estado);
create index if not exists cuadrilla_reto_de on cuadrilla_reto (de_id, estado);
alter table cuadrilla_reto enable row level security;

alter table trivial_partida drop constraint if exists trivial_partida_origen_check;
alter table trivial_partida add constraint trivial_partida_origen_check check (origen in ('invitacion', 'cola', 'revancha', 'cuadrilla'));

-- ── El álbum de estampas (F-56; aprobado por Carlos el 10/11/2026) ─────────────────────────────────
-- «La conoces»: 5 preguntas distintas de una hermandad acertadas con sesión, en el trivial en solitario,
-- online o en la pregunta del día. Los aciertos online y del día ya están en trivial_jugada y dia_respuesta;
-- aquí van solo los del trivial en solitario, que se juega en el teléfono y avisa al servidor de cada acierto
-- cuando hay sesión (el servidor comprueba la respuesta). Una fila por persona y pregunta. Los otros dos
-- grados salen de `vista` y de las aportaciones consolidadas. El álbum no da puntos.
create table if not exists trivial_acierto (
  usuario_id   uuid not null references auth.users (id) on delete cascade,
  pregunta_id  integer not null,       -- el id del CSV del trivial (igual en todas las versiones del banco)
  creado       timestamptz not null default now(),
  primary key (usuario_id, pregunta_id)
);
alter table trivial_acierto enable row level security;

-- ── Tu cofrade (F-60; diseño y ampliación del modelo aprobados por Carlos el 07/12/2026) ──────────────
-- El avatar de cada cuenta: papel, la hermandad que lo viste (y otras), la cara y los detalles elegidos.
-- Es obligatorio al crear la cuenta. Se guarda como JSON validado por el servidor (backend/src/cofrade.ts);
-- las hermandades van por su id de la API («la-macarena»). Se borra con la cuenta.
create table if not exists cofrade (
  usuario_id  uuid primary key references auth.users (id) on delete cascade,
  datos       jsonb not null,
  actualizado timestamptz not null default now()
);
alter table cofrade enable row level security;
