-- ════════════════════════════════════════════════════════════════
-- Migración única: preparar la base para VARIAS bodas (boda01, boda02…)
-- Correr UNA vez en Supabase → SQL Editor → New query → Run.
-- No borra invitados. Se puede volver a correr sin problema.
-- ════════════════════════════════════════════════════════════════

-- 1) Columna «evento» (a qué boda pertenece cada invitado)
alter table public.boda_invitados add column if not exists evento text not null default 'demo';
create index if not exists boda_invitados_evento on public.boda_invitados (evento);

-- 2) Los invitados que ya existían pasan a boda01
update public.boda_invitados set evento = 'boda01' where evento = 'demo';

-- 3) El usuario del panel de boda01 (los novios) queda ligado a boda01
--    (biancaypedro01@gmail.com hay que crearlo ANTES en Authentication → Users → Add user,
--     con Auto Confirm User; si aún no existe, esta línea no hace nada y se puede volver a correr)
update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"panel":"boda","evento":"boda01"}'
 where email = 'biancaypedro01@gmail.com';

-- lista_boda01@gmail.com ya no se usa: sin acceso a ningún panel de boda
update auth.users
   set raw_app_meta_data = raw_app_meta_data - 'panel' - 'evento'
 where email = 'lista_boda01@gmail.com';

-- 4) Nombres únicos dentro de cada boda (no entre bodas distintas)
drop index if exists public.boda_invitados_nombre_unico;
do $$
begin
  create unique index if not exists boda_invitados_evento_nombre_unico
    on public.boda_invitados (evento, public.boda_clave(nombre));
exception when unique_violation then
  raise notice 'Hay nombres repetidos en una misma boda.';
end $$;

-- 5) Cada usuario del panel ve solo los invitados de SU boda
drop policy if exists "boda panel lee"    on public.boda_invitados;
drop policy if exists "boda panel agrega" on public.boda_invitados;
drop policy if exists "boda panel edita"  on public.boda_invitados;
drop policy if exists "boda panel borra"  on public.boda_invitados;
create policy "boda panel lee" on public.boda_invitados for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'panel') = 'boda' and evento = (auth.jwt() -> 'app_metadata' ->> 'evento'));
create policy "boda panel agrega" on public.boda_invitados for insert to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'panel') = 'boda' and evento = (auth.jwt() -> 'app_metadata' ->> 'evento'));
create policy "boda panel edita" on public.boda_invitados for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'panel') = 'boda' and evento = (auth.jwt() -> 'app_metadata' ->> 'evento'))
  with check (evento = (auth.jwt() -> 'app_metadata' ->> 'evento'));
create policy "boda panel borra" on public.boda_invitados for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'panel') = 'boda' and evento = (auth.jwt() -> 'app_metadata' ->> 'evento'));

-- 6) La tarjeta registra dentro de su boda (nuevo parámetro p_evento)
drop function if exists public.boda_registrar(text, boolean, int, text, text[], text);
drop function if exists public.boda_registrar(text, boolean, int, text, text[], text, text);

create or replace function public.boda_registrar(
  p_nombre text, p_asiste boolean default true, p_asistentes int default 1, p_mensaje text default null,
  p_acompanantes text[] default '{}', p_codigo text default null, p_evento text default 'demo')
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_nombre text := nullif(left(regexp_replace(btrim(coalesce(p_nombre, '')), '\s+', ' ', 'g'), 80), '');
  v_cant   int  := least(greatest(coalesce(p_asistentes, 1), 1), 10);
  v_msg    text := nullif(left(btrim(coalesce(p_mensaje, '')), 500), '');
  v_propio text := nullif(lower(btrim(coalesce(p_codigo, ''))), '');
  v_evento text := lower(btrim(coalesce(p_evento, '')));
  v_acomp  text[];
  v_codigo text;
begin
  if v_nombre is null then
    return null;
  end if;
  if v_evento !~ '^[a-z0-9_-]{1,40}$' then
    raise exception 'evento_invalido';
  end if;
  if not coalesce(p_asiste, true) then
    v_cant := 1;
  end if;
  v_acomp := case when p_asiste then public.boda_limpiar_nombres(p_acompanantes, v_cant - 1) else '{}'::text[] end;

  if v_propio is not null then
    select i.codigo into v_codigo
      from public.boda_invitados i
     where i.codigo = v_propio and i.origen = 'tarjeta' and i.evento = v_evento;
  end if;

  if exists (select 1 from public.boda_invitados i
              where i.evento = v_evento
                and public.boda_clave(i.nombre) = public.boda_clave(v_nombre)
                and (v_codigo is null or i.codigo <> v_codigo)) then
    raise exception 'ya_existe' using hint = 'Ya existe un invitado con ese nombre';
  end if;

  begin
    if v_codigo is not null then
      update public.boda_invitados
         set nombre       = v_nombre,
             estado       = case when p_asiste then 'asiste' else 'no_asiste' end,
             pases        = greatest(pases, v_cant),
             asistentes   = case when p_asiste then v_cant else 0 end,
             acompanantes = v_acomp,
             mensaje      = v_msg,
             respondido   = now()
       where codigo = v_codigo;
    else
      insert into public.boda_invitados (evento, nombre, pases, estado, asistentes, acompanantes, mensaje, origen, respondido)
      values (v_evento, v_nombre, v_cant,
              case when p_asiste then 'asiste' else 'no_asiste' end,
              case when p_asiste then v_cant else 0 end,
              v_acomp, v_msg, 'tarjeta', now())
      returning codigo into v_codigo;
    end if;
  exception when unique_violation then
    raise exception 'ya_existe' using hint = 'Ya existe un invitado con ese nombre';
  end;

  return v_codigo;
end;
$$;

revoke execute on function public.boda_registrar(text, boolean, int, text, text[], text, text) from public;
grant execute on function public.boda_registrar(text, boolean, int, text, text[], text, text) to anon, authenticated;

-- Comprobación: usuarios del panel y su boda (solo biancaypedro01@gmail.com → boda01)
select email, raw_app_meta_data ->> 'evento' as evento
  from auth.users where raw_app_meta_data ->> 'panel' = 'boda';
