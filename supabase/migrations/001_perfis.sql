-- Rota 10 Moto GPS: perfis e aprovação de acesso (Etapa 1, parte A).
-- A chave service_role nunca é usada no navegador.

create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  tipo text not null default 'loja' check (tipo in ('loja', 'motoboy')),
  nome text not null default '',
  telefone text not null default '',
  aprovado boolean not null default false,
  recusado boolean not null default false,
  criado_em timestamptz not null default now(),
  constraint perfis_aprovacao_coerente check (not (aprovado and recusado))
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now()
);

create table if not exists public.lojas (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null unique references public.perfis (id) on delete cascade,
  nome text not null default '',
  rua text not null default '',
  numero text not null default '',
  bairro text not null default '',
  complemento text not null default '',
  regiao text not null default '',
  lat double precision,
  lon double precision,
  criado_em timestamptz not null default now()
);

create table if not exists public.motoboys (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null unique references public.perfis (id) on delete cascade,
  placa text not null default '',
  regioes text[] not null default '{}',
  online boolean not null default false,
  ultimo_ping timestamptz,
  criado_em timestamptz not null default now()
);

alter table public.perfis enable row level security;
alter table public.admins enable row level security;
alter table public.lojas enable row level security;
alter table public.motoboys enable row level security;

-- Sem políticas e sem privilégios REST: a lista de administradores só é usada
-- pelas funções SECURITY DEFINER e por SQL executado pelo dono no painel Supabase.
revoke all on table public.admins from anon, authenticated;
revoke all on table public.perfis, public.lojas, public.motoboys from anon, authenticated;
grant select on table public.perfis, public.lojas, public.motoboys to authenticated;
grant update (nome, telefone, tipo, aprovado, recusado)
  on table public.perfis to authenticated;

create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  );
$$;

revoke all on function public.eh_admin() from public, anon;
grant execute on function public.eh_admin() to authenticated;

drop policy if exists perfis_le_proprio_ou_admin on public.perfis;
create policy perfis_le_proprio_ou_admin
  on public.perfis for select to authenticated
  using (id = (select auth.uid()) or (select public.eh_admin()));

drop policy if exists perfis_edita_proprio_ou_admin on public.perfis;
create policy perfis_edita_proprio_ou_admin
  on public.perfis for update to authenticated
  using (id = (select auth.uid()) or (select public.eh_admin()))
  with check (id = (select auth.uid()) or (select public.eh_admin()));

drop policy if exists lojas_le_propria_ou_admin on public.lojas;
create policy lojas_le_propria_ou_admin
  on public.lojas for select to authenticated
  using (perfil_id = (select auth.uid()) or (select public.eh_admin()));

drop policy if exists motoboys_le_proprio_ou_admin on public.motoboys;
create policy motoboys_le_proprio_ou_admin
  on public.motoboys for select to authenticated
  using (perfil_id = (select auth.uid()) or (select public.eh_admin()));

-- Impede escalada de privilégio por edição do próprio perfil. Os campos podem
-- ser atualizados via PostgREST apenas após a checagem; a trigger compara NEW e OLD.
create or replace function public.proteger_aprovacao_perfil()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if not public.eh_admin() and (
    new.tipo is distinct from old.tipo
    or new.aprovado is distinct from old.aprovado
    or new.recusado is distinct from old.recusado
  ) then
    raise exception 'Somente o administrador pode alterar o tipo ou a aprovação do perfil.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists proteger_aprovacao_perfil on public.perfis;
create trigger proteger_aprovacao_perfil
  before update on public.perfis
  for each row execute function public.proteger_aprovacao_perfil();

-- O tipo do cadastro nunca é admin, mesmo que o cliente tente enviar esse valor.
create or replace function public.criar_perfil_no_cadastro()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  tipo_informado text;
begin
  tipo_informado := lower(coalesce(new.raw_user_meta_data ->> 'tipo', ''));
  if tipo_informado not in ('loja', 'motoboy') then
    tipo_informado := 'loja';
  end if;

  insert into public.perfis (id, tipo, nome, telefone, aprovado, recusado)
  values (
    new.id,
    tipo_informado,
    left(trim(coalesce(new.raw_user_meta_data ->> 'nome', '')), 120),
    left(trim(coalesce(new.raw_user_meta_data ->> 'telefone', '')), 30),
    false,
    false
  );
  return new;
end;
$$;

drop trigger if exists auth_user_cria_perfil on auth.users;
create trigger auth_user_cria_perfil
  after insert on auth.users
  for each row execute function public.criar_perfil_no_cadastro();

-- O dono executa este SQL manualmente no SQL Editor após trocar o e-mail.
-- insert into public.admins (user_id)
-- select id from auth.users where lower(email) = lower('dono@exemplo.com')
-- on conflict (user_id) do nothing;
