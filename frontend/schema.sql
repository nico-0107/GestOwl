-- Esquema inicial para un proyecto Supabase nuevo. Ejecutar completo en SQL Editor.
begin;

create schema if not exists extensions;
create extension if not exists vector with schema extensions;
set local search_path = pg_catalog, extensions, public;

create table public."Usuario" (
    id uuid primary key references auth.users (id) on delete cascade,
    moneda text not null default 'S/.',
    pais text not null default 'Peru',
    tema text not null default '1' check (tema in ('0', '1'))
);

create table public."Cuenta" (
    id bigint generated always as identity primary key,
    usuario_id uuid not null unique references public."Usuario" (id) on delete cascade,
    nombre text not null default 'Cuenta principal'
);

create table public."Categoria" (
    id bigint generated always as identity primary key,
    id_usuario uuid not null references public."Usuario" (id) on delete cascade,
    tipo text not null check (tipo in ('i', 'g')),
    descrip text not null check (btrim(descrip) <> ''),
    color text not null,
    icono text not null,
    unique (id, tipo)
);

create unique index categoria_usuario_tipo_descrip_idx
    on public."Categoria" (id_usuario, tipo, lower(btrim(descrip)));

create table public."Movimiento" (
    id bigint generated always as identity primary key,
    id_cuenta bigint not null references public."Cuenta" (id) on delete cascade,
    id_categoria bigint not null,
    tipo text not null check (tipo in ('i', 'g')),
    estado text not null default '0' check (estado in ('0', '1')),
    fecha date not null,
    descrip text not null,
    valor numeric(14, 2) not null,
    embedding vector(3072),
    foreign key (id_categoria, tipo) references public."Categoria" (id, tipo) on delete cascade
);

create index movimiento_cuenta_tipo_fecha_idx
    on public."Movimiento" (id_cuenta, tipo, fecha);
create index movimiento_categoria_idx on public."Movimiento" (id_categoria);

create table public."Chats" (
    id bigint generated always as identity primary key,
    usuario_id uuid not null references public."Usuario" (id) on delete cascade,
    role text not null check (role in ('user', 'assistant')),
    content text not null check (btrim(content) <> ''),
    create_at timestamptz not null default now()
);

create index chats_usuario_fecha_idx on public."Chats" (usuario_id, create_at, id);

-- Se necesita un perfil y exactamente una cuenta para las consultas .single().
create function public.inicializar_usuario_gastos()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public."Usuario" (id) values (new.id) on conflict (id) do nothing;
    insert into public."Cuenta" (usuario_id) values (new.id) on conflict (usuario_id) do nothing;
    return new;
end;
$$;

revoke execute on function public.inicializar_usuario_gastos() from public, anon, authenticated;

create trigger inicializar_usuario_gastos
after insert on auth.users
for each row execute function public.inicializar_usuario_gastos();

-- Cubre usuarios que ya iniciaron sesión antes de instalar el esquema.
insert into public."Usuario" (id) select id from auth.users on conflict (id) do nothing;
insert into public."Cuenta" (usuario_id) select id from public."Usuario" on conflict (usuario_id) do nothing;

alter table public."Usuario" enable row level security;
alter table public."Cuenta" enable row level security;
alter table public."Categoria" enable row level security;
alter table public."Movimiento" enable row level security;
alter table public."Chats" enable row level security;

revoke all on public."Usuario", public."Cuenta", public."Categoria", public."Movimiento", public."Chats"
    from public, anon, authenticated;
grant usage on schema public, extensions to authenticated;
grant select on public."Usuario", public."Cuenta", public."Chats" to authenticated;
grant update (moneda, pais, tema) on public."Usuario" to authenticated;
grant select, insert, delete on public."Categoria", public."Movimiento" to authenticated;
grant update (descrip, color, icono) on public."Categoria" to authenticated;
grant update (id_cuenta, id_categoria, tipo, estado, fecha, descrip, valor, embedding)
    on public."Movimiento" to authenticated;
grant insert (usuario_id, role, content) on public."Chats" to authenticated;

create policy usuario_propio_lectura on public."Usuario"
for select to authenticated using (id = (select auth.uid()));

create policy usuario_propio_ajustes on public."Usuario"
for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy cuenta_propia_lectura on public."Cuenta"
for select to authenticated using (usuario_id = (select auth.uid()));

create policy categorias_propias on public."Categoria"
for all to authenticated
using (id_usuario = (select auth.uid())) with check (id_usuario = (select auth.uid()));

create policy movimientos_propios on public."Movimiento"
for all to authenticated
using (
    id_cuenta in (select c.id from public."Cuenta" c where c.usuario_id = (select auth.uid()))
)
with check (
    id_cuenta in (select c.id from public."Cuenta" c where c.usuario_id = (select auth.uid()))
    and id_categoria in (select c.id from public."Categoria" c where c.id_usuario = (select auth.uid()))
);

create policy chats_propios_lectura on public."Chats"
for select to authenticated using (usuario_id = (select auth.uid()));

create policy chats_propios_insercion on public."Chats"
for insert to authenticated with check (usuario_id = (select auth.uid()));

-- p_month usa la numeración del calendario JS: enero = 0, diciembre = 11.
create function public.movimiento_month_year(p_year integer, p_month integer, p_iduser uuid, p_tipo text)
returns table (
    id bigint, id_cuenta bigint, id_categoria bigint, tipo text, estado text,
    fecha date, descrip text, valor numeric, categoria text, cuenta text, valormoneda text
)
language sql
stable
security invoker
set search_path = ''
as $$
    select m.id, m.id_cuenta, m.id_categoria, m.tipo, m.estado, m.fecha, m.descrip, m.valor,
           cat.descrip, c.nombre, u.moneda || ' ' || to_char(m.valor, 'FM999999999990.00')
    from public."Movimiento" m
    join public."Cuenta" c on c.id = m.id_cuenta
    join public."Categoria" cat on cat.id = m.id_categoria
    join public."Usuario" u on u.id = c.usuario_id
    where c.usuario_id = p_iduser and p_iduser = (select auth.uid())
      and m.tipo = p_tipo
      and m.fecha >= make_date(p_year, p_month + 1, 1)
      and m.fecha < make_date(p_year, p_month + 1, 1) + interval '1 month'
    order by m.fecha desc, m.id desc;
$$;

create function public.report_movimiento_month_year(p_year integer, p_month integer, p_iduser uuid, p_tipo text)
returns table (descrip text, icono text, total numeric)
language sql
stable
security invoker
set search_path = ''
as $$
    select c.descrip, c.icono, sum(m.valor) as total
    from public.movimiento_month_year(p_year, p_month, p_iduser, p_tipo) m
    join public."Categoria" c on c.id = m.id_categoria
    group by c.id, c.descrip, c.icono
    order by total desc, c.id;
$$;

-- El tipo vector de la firma acepta el JSON de PostgREST. Se valida su dimensión
-- porque PostgreSQL no conserva los modificadores de tipo en argumentos de funciones.
create function public.buscar_contexto_ia(
    query_embedding vector(3072),
    similarity_threshold double precision default 0.3,
    match_count integer default 7
)
returns table (datos_legibles text, similitud double precision)
language plpgsql
stable
security invoker
set search_path = pg_catalog, extensions, public
as $$
begin
    if query_embedding is null or vector_dims(query_embedding) <> 3072 then
        raise exception 'query_embedding debe tener 3072 dimensiones' using errcode = '22023';
    end if;

    return query
    select format('%s | %s | Categoría: %s | Descripción: %s | Monto: %s %s | Estado: %s',
                  m.fecha,
                  case m.tipo when 'i' then 'Ingreso' else 'Gasto' end,
                  cat.descrip, m.descrip, u.moneda, m.valor,
                  case when m.estado = '0' then 'Pendiente'
                       when m.tipo = 'i' then 'Recibido' else 'Pagado' end),
           1 - (m.embedding <=> query_embedding)
    from public."Movimiento" m
    join public."Cuenta" c on c.id = m.id_cuenta
    join public."Categoria" cat on cat.id = m.id_categoria
    join public."Usuario" u on u.id = c.usuario_id
    where c.usuario_id = (select auth.uid())
      and m.embedding is not null
      and 1 - (m.embedding <=> query_embedding) >= similarity_threshold
    order by m.embedding <=> query_embedding, m.fecha desc, m.id desc
    limit least(greatest(coalesce(match_count, 7), 0), 50);
end;
$$;

revoke execute on function public.movimiento_month_year(integer, integer, uuid, text),
    public.report_movimiento_month_year(integer, integer, uuid, text),
    public.buscar_contexto_ia(vector, double precision, integer) from public, anon, authenticated;
grant execute on function public.movimiento_month_year(integer, integer, uuid, text),
    public.report_movimiento_month_year(integer, integer, uuid, text),
    public.buscar_contexto_ia(vector, double precision, integer) to authenticated;

notify pgrst, 'reload schema';
commit;
