-- ════════════════════════════════════════════════════════════════
-- Un único correo para TODOS los paneles de boda: listaboda.tarjetas@gmail.com
-- Correr UNA vez en Supabase → SQL Editor → New query → Run,
-- DESPUÉS de crear el usuario en Authentication → Users → Add user
-- (listaboda.tarjetas@gmail.com, con su contraseña y «Auto Confirm User»).
-- Se puede volver a correr sin problema. No borra invitados.
-- ════════════════════════════════════════════════════════════════

-- 1) Reglas de seguridad: evento '*' = acceso a todas las bodas
drop policy if exists "boda panel lee"    on public.boda_invitados;
drop policy if exists "boda panel agrega" on public.boda_invitados;
drop policy if exists "boda panel edita"  on public.boda_invitados;
drop policy if exists "boda panel borra"  on public.boda_invitados;
create policy "boda panel lee" on public.boda_invitados for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'panel') = 'boda' and (evento = (auth.jwt() -> 'app_metadata' ->> 'evento') or (auth.jwt() -> 'app_metadata' ->> 'evento') = '*'));
create policy "boda panel agrega" on public.boda_invitados for insert to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'panel') = 'boda' and (evento = (auth.jwt() -> 'app_metadata' ->> 'evento') or (auth.jwt() -> 'app_metadata' ->> 'evento') = '*'));
create policy "boda panel edita" on public.boda_invitados for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'panel') = 'boda' and (evento = (auth.jwt() -> 'app_metadata' ->> 'evento') or (auth.jwt() -> 'app_metadata' ->> 'evento') = '*'))
  with check ((evento = (auth.jwt() -> 'app_metadata' ->> 'evento') or (auth.jwt() -> 'app_metadata' ->> 'evento') = '*'));
create policy "boda panel borra" on public.boda_invitados for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'panel') = 'boda' and (evento = (auth.jwt() -> 'app_metadata' ->> 'evento') or (auth.jwt() -> 'app_metadata' ->> 'evento') = '*'));

-- 2) listaboda.tarjetas@gmail.com entra a todas las bodas
update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"panel":"boda","evento":"*"}'
 where email = 'listaboda.tarjetas@gmail.com';

-- 3) Los demás correos ya no entran a ningún panel de boda (un solo correo para todo)
update auth.users
   set raw_app_meta_data = raw_app_meta_data - 'panel' - 'evento'
 where email in ('biancaypedro01@gmail.com', 'lista_boda01@gmail.com');

-- Comprobación: debe quedar SOLO listaboda.tarjetas@gmail.com con evento *
select email, raw_app_meta_data ->> 'evento' as evento
  from auth.users where raw_app_meta_data ->> 'panel' = 'boda';
