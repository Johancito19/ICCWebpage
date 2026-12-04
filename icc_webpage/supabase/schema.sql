-- =====================================================================
--  Portal ICC · UNICAH — Esquema completo para Supabase
--  Pegar completo en: Supabase → SQL Editor → New query → Run
--
--  Es idempotente: se puede volver a ejecutar sin perder datos
--  (usa IF NOT EXISTS, CREATE OR REPLACE y ON CONFLICT DO NOTHING).
--
--  Contenido:
--    1. Tipos (enums)
--    2. Tablas
--    3. Funciones de roles y utilidades
--    4. Triggers (updated_at, bitácora, perfiles)
--    5. Seguridad a nivel de fila (RLS)
--    6. Permisos de la API
--    7. Storage (bucket "portal" para imágenes y PDF)
--    8. Datos iniciales (el contenido que hoy está en src/data)
--    9. Crear el primer Coordinador (paso manual, al final)
--
--  Roles del panel:
--    COORDINADOR → todo: contenido, borrar, usuarios y contenido
--                  institucional (misión, plan de estudios, datos de carrera).
--    EDITOR      → crea y edita contenido (hero, cifras, noticias, eventos,
--                  áreas, aliados, docentes, junta AEICC). No borra ni
--                  administra usuarios.
--  Visitante (anon) → solo lee lo publicado y puede enviar sugerencias.
-- =====================================================================


-- =====================================================================
-- 1. TIPOS
-- =====================================================================
do $$ begin
  create type public.rol_admin as enum ('COORDINADOR', 'EDITOR');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_usuario as enum ('activo', 'pendiente', 'suspendido');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_publicacion as enum ('publicado', 'borrador');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.tamano_tarjeta as enum ('principal', 'secundaria');
exception when duplicate_object then null; end $$;


-- =====================================================================
-- 2. TABLAS
-- =====================================================================

-- Perfiles del panel (1 a 1 con auth.users)
create table if not exists public.perfiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  nombre         text not null,
  correo         text not null unique,
  rol            public.rol_admin not null default 'EDITOR',
  estado         public.estado_usuario not null default 'pendiente',
  ultimo_acceso  timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  updated_by     uuid references auth.users (id) on delete set null
);

-- Hero de la página de inicio (una sola fila, id = 1)
create table if not exists public.contenido_hero (
  id                     smallint primary key default 1 check (id = 1),
  antetitulo             text not null,
  titular                text not null,
  subtitulo              text not null,
  boton_primario         text not null,
  boton_primario_href    text not null default '/academico',
  boton_secundario       text not null,
  boton_secundario_href  text not null default '/nosotros',
  imagen_url             text,
  imagen_alt             text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  updated_by             uuid references auth.users (id) on delete set null
);

-- Cifras clave (Estudiantes, Docentes, Laboratorios, Convenios)
create table if not exists public.indicadores (
  id          uuid primary key default gen_random_uuid(),
  clave       text not null unique,
  nombre      text not null,
  valor       text not null,
  sufijo      text not null default '',
  orden       smallint not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users (id) on delete set null
);

-- Áreas y laboratorios (Home + /academico)
create table if not exists public.areas (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  titulo          text not null,
  titulo_detalle  text,
  etiqueta_lab    text,
  descripcion     text not null default '',
  herramientas    text[] not null default '{}',
  tamano          public.tamano_tarjeta not null default 'secundaria',
  imagen_url      text,
  imagen_alt      text,
  pie_foto        text,
  orden           smallint not null default 0,
  estado          public.estado_publicacion not null default 'borrador',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  updated_by      uuid references auth.users (id) on delete set null
);

-- Noticias
create table if not exists public.noticias (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique,
  titulo             text not null,
  resumen            text not null default '',
  contenido          text not null default '',
  categoria          text not null default 'Institucional',
  fecha_publicacion  date not null default current_date,
  imagen_url         text,
  imagen_alt         text,
  destacada          boolean not null default false,
  estado             public.estado_publicacion not null default 'borrador',
  autor_id           uuid references auth.users (id) on delete set null default auth.uid(),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  updated_by         uuid references auth.users (id) on delete set null
);

-- Solo una noticia destacada a la vez
create unique index if not exists noticias_una_destacada
  on public.noticias (destacada) where destacada;
create index if not exists noticias_publicadas_idx
  on public.noticias (estado, fecha_publicacion desc);

-- Eventos (agenda)
create table if not exists public.eventos (
  id                  uuid primary key default gen_random_uuid(),
  nombre              text not null,
  tipo                text not null default 'Taller',
  modalidad           text not null default 'Presencial',
  fecha               date not null,
  hora                time,
  lugar               text not null default '',
  descripcion         text not null default '',
  enlace_inscripcion  text,
  estado              public.estado_publicacion not null default 'borrador',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  updated_by          uuid references auth.users (id) on delete set null
);

create index if not exists eventos_agenda_idx on public.eventos (estado, fecha);

-- Aliados de vinculación (logos)
create table if not exists public.aliados (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null unique,
  logo_url    text,
  sitio_web   text,
  orden       smallint not null default 0,
  estado      public.estado_publicacion not null default 'borrador',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users (id) on delete set null
);

-- Docentes y coordinación académica
create table if not exists public.docentes (
  id               uuid primary key default gen_random_uuid(),
  nombre           text not null,
  cargo            text not null default '',
  especialidad     text not null default '',
  jornada          text,
  correo           text unique,
  foto_url         text,
  foto_alt         text,
  es_coordinacion  boolean not null default false,
  descripcion      text,
  horario          text,
  whatsapp         text check (whatsapp is null or whatsapp ~ '^[0-9]{8,15}$'),
  periodo          text,
  destacado        boolean not null default false,
  orden            smallint not null default 0,
  estado           public.estado_publicacion not null default 'borrador',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  updated_by       uuid references auth.users (id) on delete set null
);

-- Proyectos creados con una versión anterior de este script
alter table public.docentes add column if not exists whatsapp text
  check (whatsapp is null or whatsapp ~ '^[0-9]{8,15}$');

-- Solo una persona en coordinación
create unique index if not exists docentes_una_coordinacion
  on public.docentes (es_coordinacion) where es_coordinacion;

-- Junta directiva AEICC
create table if not exists public.junta_aeicc (
  id            uuid primary key default gen_random_uuid(),
  cargo         text not null,
  nombre        text not null,
  anio_carrera  text,
  enfoque       text,
  periodo       text,
  foto_url      text,
  destacado     boolean not null default false,
  orden         smallint not null default 0,
  estado        public.estado_publicacion not null default 'borrador',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  updated_by    uuid references auth.users (id) on delete set null,
  unique (cargo, nombre)
);

-- Misión, visión y valores
create table if not exists public.principios (
  id           text primary key check (id in ('mision', 'vision', 'valores')),
  titulo       text not null,
  descripcion  text not null,
  orden        smallint not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  updated_by   uuid references auth.users (id) on delete set null
);

-- Datos generales de la carrera (/academico)
create table if not exists public.datos_carrera (
  id          uuid primary key default gen_random_uuid(),
  etiqueta    text not null unique,
  valor       text not null,
  orden       smallint not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users (id) on delete set null
);

-- Documentos descargables (plan de estudios, etc.)
create table if not exists public.documentos (
  id              uuid primary key default gen_random_uuid(),
  clave           text not null unique,
  etiqueta        text not null,
  nombre_archivo  text not null,
  archivo_url     text not null,
  detalle         text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  updated_by      uuid references auth.users (id) on delete set null
);

-- Voz Estudiantil: sugerencias enviadas desde la web pública
create table if not exists public.sugerencias (
  id          uuid primary key default gen_random_uuid(),
  nombre      text check (nombre is null or char_length(nombre) <= 120),
  correo      text check (correo is null or char_length(correo) <= 200),
  mensaje     text not null check (char_length(mensaje) between 10 and 2000),
  leida       boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Bitácora de cambios del panel (se llena sola con triggers)
create table if not exists public.bitacora (
  id           bigint generated always as identity primary key,
  tabla        text not null,
  registro_id  text,
  accion       text not null,
  usuario_id   uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now()
);

create index if not exists bitacora_tabla_idx on public.bitacora (tabla, created_at desc);


-- =====================================================================
-- 3. FUNCIONES DE ROLES Y UTILIDADES
-- =====================================================================

-- Rol del usuario actual (null si no es un perfil activo)
create or replace function public.rol_actual()
returns public.rol_admin
language sql stable security definer set search_path = ''
as $$
  select p.rol from public.perfiles p
  where p.id = auth.uid() and p.estado = 'activo'
$$;

create or replace function public.es_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select public.rol_actual() is not null $$;

create or replace function public.es_coordinador()
returns boolean
language sql stable security definer set search_path = ''
as $$ select public.rol_actual() = 'COORDINADOR' $$;

-- Se llama al iniciar sesión: guarda el último acceso y activa
-- a los usuarios invitados (pendiente → activo). No reactiva suspendidos.
create or replace function public.registrar_acceso()
returns public.perfiles
language plpgsql security definer set search_path = ''
as $$
declare
  v public.perfiles;
begin
  update public.perfiles
     set ultimo_acceso = now(),
         estado = case when estado = 'pendiente'
                       then 'activo'::public.estado_usuario
                       else estado end
   where id = auth.uid()
  returning * into v;
  return v;
end
$$;

-- Las funciones de rol se usan dentro de las políticas RLS, que también
-- evalúa el visitante anónimo (para él devuelven null/false).
revoke execute on function public.rol_actual()       from public;
revoke execute on function public.es_admin()         from public;
revoke execute on function public.es_coordinador()   from public;
revoke execute on function public.registrar_acceso() from public, anon;
grant  execute on function public.rol_actual()       to anon, authenticated;
grant  execute on function public.es_admin()         to anon, authenticated;
grant  execute on function public.es_coordinador()   to anon, authenticated;
grant  execute on function public.registrar_acceso() to authenticated;


-- =====================================================================
-- 4. TRIGGERS
-- =====================================================================

-- updated_at / updated_by automáticos
create or replace function public.set_updated_at()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end
$$;

-- Bitácora de cambios
create or replace function public.registrar_bitacora()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.bitacora (tabla, registro_id, accion, usuario_id)
  values (
    tg_table_name,
    case when tg_op = 'DELETE' then to_jsonb(old) ->> 'id' else to_jsonb(new) ->> 'id' end,
    tg_op,
    auth.uid()
  );
  return null;
end
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'perfiles', 'contenido_hero', 'indicadores', 'areas', 'noticias',
    'eventos', 'aliados', 'docentes', 'junta_aeicc', 'principios',
    'datos_carrera', 'documentos'
  ] loop
    execute format('drop trigger if exists %I on public.%I', 'trg_' || t || '_updated_at', t);
    execute format(
      'create trigger %I before update on public.%I
         for each row execute function public.set_updated_at()',
      'trg_' || t || '_updated_at', t);

    execute format('drop trigger if exists %I on public.%I', 'trg_' || t || '_bitacora', t);
    execute format(
      'create trigger %I after insert or update or delete on public.%I
         for each row execute function public.registrar_bitacora()',
      'trg_' || t || '_bitacora', t);
  end loop;
end $$;

-- Crear perfil automáticamente al crear/invitar un usuario en Auth.
-- El rol se toma de app_metadata (solo lo puede poner el servidor con la
-- service role), nunca de user_metadata, para evitar que alguien se
-- registre como COORDINADOR.
create or replace function public.manejar_nuevo_usuario()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.perfiles (id, correo, nombre, rol, estado)
  values (
    new.id,
    coalesce(lower(new.email), new.id::text),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    case when new.raw_app_meta_data ->> 'rol' = 'COORDINADOR'
         then 'COORDINADOR'::public.rol_admin
         else 'EDITOR'::public.rol_admin end,
    'pendiente'
  )
  on conflict (id) do nothing;
  return new;
end
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.manejar_nuevo_usuario();

-- Mantener el correo del perfil igual al de Auth
create or replace function public.sincronizar_correo_usuario()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.perfiles set correo = lower(new.email) where id = new.id;
  end if;
  return new;
end
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute function public.sincronizar_correo_usuario();

-- Un coordinador no puede quitarse su propio rol ni suspenderse
-- (evita quedarse sin nadie que administre el panel).
-- Única excepción: la activación de un invitado (pendiente → activo)
-- que hace registrar_acceso() al primer inicio de sesión.
create or replace function public.proteger_perfil_propio()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if auth.uid() is not null and new.id = auth.uid()
     and new.rol is not distinct from old.rol
     and old.estado = 'pendiente' and new.estado = 'activo' then
    return new;
  end if;

  if auth.uid() is not null and new.id = auth.uid()
     and (new.rol is distinct from old.rol or new.estado is distinct from old.estado) then
    raise exception 'No puedes cambiar tu propio rol o estado.';
  end if;
  return new;
end
$$;

drop trigger if exists trg_perfiles_proteger on public.perfiles;
create trigger trg_perfiles_proteger
  before update on public.perfiles
  for each row execute function public.proteger_perfil_propio();


-- =====================================================================
-- 5. SEGURIDAD A NIVEL DE FILA (RLS)
-- =====================================================================
alter table public.perfiles        enable row level security;
alter table public.contenido_hero  enable row level security;
alter table public.indicadores     enable row level security;
alter table public.areas           enable row level security;
alter table public.noticias        enable row level security;
alter table public.eventos         enable row level security;
alter table public.aliados         enable row level security;
alter table public.docentes        enable row level security;
alter table public.junta_aeicc     enable row level security;
alter table public.principios      enable row level security;
alter table public.datos_carrera   enable row level security;
alter table public.documentos      enable row level security;
alter table public.sugerencias     enable row level security;
alter table public.bitacora        enable row level security;

-- Contenido con estado (publicado/borrador):
--   todos leen lo publicado; el panel lee todo;
--   Editor y Coordinador crean/editan; solo Coordinador borra.
do $$
declare
  t text;
begin
  foreach t in array array['areas', 'noticias', 'eventos', 'aliados', 'docentes', 'junta_aeicc'] loop
    execute format('drop policy if exists %I on public.%I', t || '_lectura', t);
    execute format('drop policy if exists %I on public.%I', t || '_crear', t);
    execute format('drop policy if exists %I on public.%I', t || '_editar', t);
    execute format('drop policy if exists %I on public.%I', t || '_borrar', t);

    execute format(
      'create policy %I on public.%I for select to anon, authenticated
         using (estado = ''publicado'' or (select public.es_admin()))',
      t || '_lectura', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated
         with check ((select public.es_admin()))',
      t || '_crear', t);
    execute format(
      'create policy %I on public.%I for update to authenticated
         using ((select public.es_admin())) with check ((select public.es_admin()))',
      t || '_editar', t);
    execute format(
      'create policy %I on public.%I for delete to authenticated
         using ((select public.es_coordinador()))',
      t || '_borrar', t);
  end loop;
end $$;

-- Contenido sin estado que edita el Editor: hero e indicadores
do $$
declare
  t text;
begin
  foreach t in array array['contenido_hero', 'indicadores'] loop
    execute format('drop policy if exists %I on public.%I', t || '_lectura', t);
    execute format('drop policy if exists %I on public.%I', t || '_crear', t);
    execute format('drop policy if exists %I on public.%I', t || '_editar', t);
    execute format('drop policy if exists %I on public.%I', t || '_borrar', t);

    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (true)',
      t || '_lectura', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated
         with check ((select public.es_coordinador()))',
      t || '_crear', t);
    execute format(
      'create policy %I on public.%I for update to authenticated
         using ((select public.es_admin())) with check ((select public.es_admin()))',
      t || '_editar', t);
    execute format(
      'create policy %I on public.%I for delete to authenticated
         using ((select public.es_coordinador()))',
      t || '_borrar', t);
  end loop;
end $$;

-- Contenido institucional: solo Coordinador escribe
do $$
declare
  t text;
begin
  foreach t in array array['principios', 'datos_carrera', 'documentos'] loop
    execute format('drop policy if exists %I on public.%I', t || '_lectura', t);
    execute format('drop policy if exists %I on public.%I', t || '_escritura', t);

    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (true)',
      t || '_lectura', t);
    execute format(
      'create policy %I on public.%I for all to authenticated
         using ((select public.es_coordinador())) with check ((select public.es_coordinador()))',
      t || '_escritura', t);
  end loop;
end $$;

-- Perfiles: cada quien ve el suyo; el Coordinador ve y edita a todos.
-- Altas y bajas se hacen desde el servidor (service role) al invitar/eliminar.
drop policy if exists perfiles_lectura on public.perfiles;
drop policy if exists perfiles_editar  on public.perfiles;
create policy perfiles_lectura on public.perfiles for select to authenticated
  using (id = (select auth.uid()) or (select public.es_coordinador()));
create policy perfiles_editar on public.perfiles for update to authenticated
  using ((select public.es_coordinador())) with check ((select public.es_coordinador()));

-- Sugerencias: cualquiera envía; solo el panel lee y gestiona.
drop policy if exists sugerencias_enviar on public.sugerencias;
drop policy if exists sugerencias_leer   on public.sugerencias;
drop policy if exists sugerencias_editar on public.sugerencias;
drop policy if exists sugerencias_borrar on public.sugerencias;
create policy sugerencias_enviar on public.sugerencias for insert to anon, authenticated
  with check (leida = false);
create policy sugerencias_leer on public.sugerencias for select to authenticated
  using ((select public.es_admin()));
create policy sugerencias_editar on public.sugerencias for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
create policy sugerencias_borrar on public.sugerencias for delete to authenticated
  using ((select public.es_coordinador()));

-- Bitácora: solo lectura para el panel
drop policy if exists bitacora_leer on public.bitacora;
create policy bitacora_leer on public.bitacora for select to authenticated
  using ((select public.es_admin()));


-- =====================================================================
-- 6. PERMISOS DE LA API (RLS decide qué filas)
-- =====================================================================
grant usage on schema public to anon, authenticated;

grant select on
  public.contenido_hero, public.indicadores, public.areas, public.noticias,
  public.eventos, public.aliados, public.docentes, public.junta_aeicc,
  public.principios, public.datos_carrera, public.documentos
to anon, authenticated;

grant insert, update, delete on
  public.contenido_hero, public.indicadores, public.areas, public.noticias,
  public.eventos, public.aliados, public.docentes, public.junta_aeicc,
  public.principios, public.datos_carrera, public.documentos
to authenticated;

grant select, update on public.perfiles to authenticated;
grant insert on public.sugerencias to anon, authenticated;
grant select, update, delete on public.sugerencias to authenticated;
grant select on public.bitacora to authenticated;


-- =====================================================================
-- 7. STORAGE: bucket público "portal"
--    Carpetas sugeridas: hero/, noticias/, areas/, aliados/, docentes/,
--    junta/, documentos/
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portal', 'portal', true, 10485760,  -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml', 'application/pdf']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists portal_lectura_panel on storage.objects;
drop policy if exists portal_subir         on storage.objects;
drop policy if exists portal_actualizar    on storage.objects;
drop policy if exists portal_borrar        on storage.objects;

-- La lectura pública de archivos no necesita política (bucket público);
-- esta permite al panel listar y reemplazar archivos.
create policy portal_lectura_panel on storage.objects for select to authenticated
  using (bucket_id = 'portal' and (select public.es_admin()));
create policy portal_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'portal' and (select public.es_admin()));
create policy portal_actualizar on storage.objects for update to authenticated
  using (bucket_id = 'portal' and (select public.es_admin()))
  with check (bucket_id = 'portal' and (select public.es_admin()));
create policy portal_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'portal' and (select public.es_admin()));


-- =====================================================================
-- 8. DATOS INICIALES (contenido actual del sitio)
--    Las imágenes apuntan a /public del proyecto. Al subir nuevas
--    imágenes desde el panel, se guardará la URL de Storage.
-- =====================================================================

insert into public.contenido_hero
  (id, antetitulo, titular, subtitulo, boton_primario, boton_primario_href,
   boton_secundario, boton_secundario_href, imagen_url, imagen_alt)
values (
  1,
  'Ingeniería en Ciencias de la Computación',
  'Construye el futuro desde Honduras',
  'Programa, conecta y construye en UNICAH.',
  'Únete ahora', '/academico',
  'Conoce ICC', '/nosotros',
  null,
  'Estudiantes de Ingeniería en Ciencias de la Computación en laboratorio UNICAH'
)
on conflict (id) do nothing;

insert into public.indicadores (clave, nombre, valor, sufijo, orden) values
  ('estudiantes',  'Estudiantes',  '420', '+', 1),
  ('docentes',     'Docentes',     '24',  '',  2),
  ('laboratorios', 'Laboratorios', '06',  '',  3),
  ('convenios',    'Convenios',    '14',  '',  4)
on conflict (clave) do nothing;

insert into public.areas
  (slug, titulo, titulo_detalle, etiqueta_lab, descripcion, herramientas,
   tamano, imagen_url, imagen_alt, pie_foto, orden, estado)
values
  ('software', 'Desarrollo de software', 'Desarrollo de software', 'Laboratorios 1 y 2',
   'Espacios enfocados en programación colaborativa, ingeniería de software moderna, desarrollo web y móvil, pruebas automatizadas y despliegues en la nube.',
   array['Arquitectura Web', 'Git y CI/CD', 'Desarrollo Móvil'],
   'principal', '/img/publico/area-software.webp',
   'Dos estudiantes trabajan con código en el laboratorio de computación.',
   'Foto: programación colaborativa', 1, 'publicado'),
  ('datos', 'Análisis de datos', 'Análisis de datos e Inteligencia Artificial', 'Laboratorio de Analítica',
   'Entorno dedicado al procesamiento, modelado y visualización de datos, diseño de bases de datos a escala y entrenamiento de modelos predictivos.',
   array['Python y SQL', 'Machine Learning', 'Visualización'],
   'secundaria', '/img/publico/area-datos.webp',
   'Una estudiante consulta gráficos de datos en un monitor.',
   'Foto: análisis de datos en pantalla', 2, 'publicado'),
  ('redes', 'Redes y Telecomunicaciones', 'Redes y Telecomunicaciones', 'Laboratorio de Infraestructura',
   'Equipamiento físico de conmutación, enrutamiento, servidores Linux y entornos controlados para prácticas de ciberseguridad y administración de red.',
   array['Routing y Switching', 'Linux y Servidores', 'Ciberseguridad'],
   'secundaria', '/img/publico/area-redes.webp',
   'Gabinete de equipos de red con paneles y cables de conexión.',
   'Foto: equipos de redes', 3, 'publicado')
on conflict (slug) do nothing;

insert into public.noticias
  (slug, titulo, resumen, contenido, categoria, fecha_publicacion,
   imagen_url, imagen_alt, destacada, estado, autor_id)
values
  ('formando-profesionales-especializados',
   'Llevamos años formando profesionales especializados en las ciencias computacionales',
   'Conoce cómo nuestros estudiantes y egresados impulsan proyectos tecnológicos con impacto real.',
   'La carrera de Ingeniería en Ciencias de la Computación presenta su propuesta de formación profesional. Conoce más sobre nuestra comunidad académica, proyectos y oportunidades.',
   'Institucional', '2026-11-18', '/img/publico/noticia-proyecto.webp',
   'Un grupo de estudiantes presenta un proyecto en una computadora portátil.',
   true, 'publicado', null),
  ('aprender-haciendo',
   'Aprender haciendo',
   'Proyectos colaborativos en laboratorio que fortalecen la práctica profesional desde los primeros años.',
   'La Ingeniería en Ciencias de la Computación continúa promoviendo el aprendizaje práctico mediante talleres, actividades y proyectos colaborativos.',
   'Académica', '2026-11-15', '/img/publico/noticia-equipo.webp',
   'Estudiantes colaboran con sus computadoras en una mesa de trabajo.',
   false, 'publicado', null),
  ('conversaciones-sobre-el-futuro',
   'Conversaciones sobre el futuro',
   'Encuentros académicos para compartir tendencias, innovación y experiencias en tecnología.',
   'La comunidad académica participa en espacios de discusión relacionados con la inteligencia artificial, sus oportunidades y desafíos para Honduras.',
   'Tecnología', '2026-11-12', '/img/publico/noticia-encuentro.webp',
   'Participantes de un encuentro académico conversan alrededor de una mesa.',
   false, 'publicado', null),
  ('convocatoria-hackathon-icc-2026',
   'Convocatoria Hackathon ICC 2026',
   'Invitación a participar en una nueva actividad de innovación.',
   'La carrera prepara una convocatoria para estudiantes interesados en desarrollar soluciones tecnológicas e innovadoras.',
   'Eventos', '2026-11-20', null,
   'Actividad tecnológica de estudiantes',
   false, 'borrador', null)
on conflict (slug) do nothing;

insert into public.eventos
  (nombre, tipo, modalidad, fecha, hora, lugar, descripcion, estado)
select * from (values
  ('Un primer paso en código', 'Taller', 'Presencial', date '2027-01-20', time '09:00',
   'Laboratorio 1', 'Taller introductorio de programación dirigido a estudiantes.',
   'publicado'::public.estado_publicacion),
  ('Hablemos de tecnología', 'Conversatorio', 'Presencial', date '2027-02-03', time '14:00',
   'Auditorio', 'Conversatorio académico sobre temas actuales de tecnología.',
   'publicado'::public.estado_publicacion),
  ('Ideas en comunidad', 'Encuentro', 'Presencial', date '2027-02-17', time '10:00',
   'Sala ICC', 'Encuentro para compartir ideas y propuestas de la comunidad académica.',
   'publicado'::public.estado_publicacion)
) as v(nombre, tipo, modalidad, fecha, hora, lugar, descripcion, estado)
where not exists (select 1 from public.eventos);

insert into public.aliados (nombre, orden, estado) values
  ('Grupo Tech HN',   1, 'publicado'),
  ('Banco Atlántida', 2, 'publicado'),
  ('ClearCode Labs',  3, 'publicado')
on conflict (nombre) do nothing;

insert into public.docentes
  (nombre, cargo, especialidad, jornada, correo, es_coordinacion,
   descripcion, horario, periodo, destacado, orden, estado)
values
  ('Ing. Jocelynn Andrade',
   'Coordinadora Académica · Ingeniería en Ciencias de la Computación',
   'Ingeniería de Software y Arquitectura Web', 'Tiempo completo',
   'coordinacion.icc@unicah.edu', true,
   'Responsable de la dirección académica, actualización del plan de estudios y acompañamiento a estudiantes y docentes. Especialista en ingeniería de software y arquitectura web.',
   'Edificio de Ingenierías · Atención Lunes a Viernes, 08:00 – 17:00',
   'Activo · 2026', true, 0, 'publicado'),
  ('M.Sc. María José López', 'Docente Investigadora',
   'Ciencia de Datos, Inteligencia Artificial y Analítica Aplicada.', 'Tiempo completo',
   'maria.lopez@unicah.edu', false, null, null, 'Activo · 2026', false, 1, 'publicado'),
  ('Ing. Carlos Alberto Mejía', 'Especialista en Redes',
   'Redes, Ciberseguridad, Infraestructura y Telecomunicaciones.', 'Hora clase',
   'carlos.mejia@unicah.edu', false, null, null, 'Activo · 2026', false, 2, 'publicado'),
  ('M.Sc. Ana Lucía Rodríguez', 'Docente de Sistemas',
   'Bases de Datos Avanzadas, Modelado y Gestión de Proyectos.', 'Tiempo completo',
   'ana.rodriguez@unicah.edu', false, null, null, 'Activo · 2026', false, 3, 'publicado'),
  ('Ing. Roberto Eduardo Paz', 'Docente de Software',
   'Arquitectura Cloud, Microservicios y Desarrollo Móvil.', 'Tiempo completo',
   'roberto.paz@unicah.edu', false, null, null, 'Activo · 2026', false, 4, 'publicado'),
  ('M.Sc. Gabriela Fernanda Suazo', 'Docente Investigadora',
   'Ingeniería de Software, Calidad y Diseño de Experiencia.', 'Tiempo completo',
   'gabriela.suazo@unicah.edu', false, null, null, 'Activo · 2026', false, 5, 'publicado'),
  ('Ing. Fernando Javier Castro', 'Especialista en Sistemas',
   'Sistemas Operativos, Linux, Contenedores y DevOps.', 'Tiempo completo',
   'fernando.castro@unicah.edu', false, null, null, 'Activo · 2026', false, 6, 'publicado')
on conflict (correo) do nothing;

update public.docentes set whatsapp = '50495000563'
 where es_coordinacion and whatsapp is null;

insert into public.junta_aeicc
  (cargo, nombre, anio_carrera, enfoque, periodo, destacado, orden, estado)
values
  ('Presidencia',                  'Sofía Alejandra Herrera', '4.° año', 'Ingeniería de Software',               'Período 2026', true,  1, 'publicado'),
  ('Vicepresidencia',              'Diego Alejandro Zelaya',  '4.° año', 'Ciencia de Datos e IA',                'Período 2026', false, 2, 'publicado'),
  ('Secretaría General',           'Valeria Michelle Pineda', '3.° año', 'Desarrollo Web y UX',                  'Período 2026', false, 3, 'publicado'),
  ('Tesorería y Logística',        'Mateo Sebastián Flores',  '3.° año', 'Redes y Ciberseguridad',               'Período 2026', false, 4, 'publicado'),
  ('Vocalía Académica y Tutorías', 'Andrés Felipe Morales',   '2.° año', 'Algoritmos y Programación Competitiva', 'Período 2026', false, 5, 'borrador')
on conflict (cargo, nombre) do nothing;

insert into public.principios (id, titulo, descripcion, orden) values
  ('mision', 'Misión',
   'Formar profesionales en ciencias de la computación con sólido rigor científico, valores éticos y capacidad para diseñar soluciones tecnológicas que impulsen el desarrollo del país.', 1),
  ('vision', 'Visión',
   'Consolidarnos como la facultad referente en ingeniería de software, análisis de datos e infraestructura tecnológica en Honduras y la región centroamericana.', 2),
  ('valores', 'Valores',
   'Rigor técnico, integridad ética, espíritu de servicio, trabajo colaborativo y aprendizaje continuo frente a una industria en evolución constante.', 3)
on conflict (id) do nothing;

insert into public.datos_carrera (etiqueta, valor, orden) values
  ('Grado académico',   'Ingeniería en Ciencias de la Computación', 1),
  ('Duración estimada', '4 años · 12 períodos',                     2),
  ('Modalidad',         'Presencial · Campus UNICAH',               3),
  ('Plan vigente',      'Edición oficial 2026',                     4)
on conflict (etiqueta) do nothing;

insert into public.documentos (clave, etiqueta, nombre_archivo, archivo_url, detalle) values
  ('plan_estudios', 'Documento PDF Oficial', 'plan-estudios-icc-unicah.pdf',
   '/plan-estudios-icc-unicah.pdf', 'Versión 2026 · 1.5 MB · Descarga pública')
on conflict (clave) do nothing;


-- =====================================================================
-- 9. PRIMER COORDINADOR (paso manual)
--
--  a) Supabase → Authentication → Users → "Add user" → "Create new user"
--     con tu correo y contraseña (marca "Auto Confirm User").
--  b) Ejecuta esto cambiando el correo:
--
--     update public.perfiles
--        set rol = 'COORDINADOR', estado = 'activo', nombre = 'Tu Nombre'
--      where correo = 'tu.correo@unicah.edu';
--
--  c) Recomendado: Authentication → Sign In / Providers → Email →
--     desactiva "Allow new users to sign up". Los usuarios nuevos se
--     invitan desde el panel (/admin/usuarios).
-- =====================================================================
