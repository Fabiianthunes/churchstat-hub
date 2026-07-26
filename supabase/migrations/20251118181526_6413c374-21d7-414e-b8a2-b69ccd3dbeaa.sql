-- Habilitar extensão pgcrypto se não estiver habilitada
create extension if not exists pgcrypto;

-- Inserir o usuário admin padrão no auth.users
-- Nota: Isso precisa ser feito manualmente via SQL no Supabase pois não podemos criar usuários auth via migration
-- O admin precisa fazer o primeiro login via interface para criar sua conta

-- Criar uma função para setup inicial do admin
create or replace function public.setup_admin()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  admin_user_id uuid;
begin
  -- Verificar se já existe um admin
  if exists (select 1 from public.user_roles where role = 'admin') then
    return;
  end if;
  
  -- Buscar o usuário com email do admin
  select id into admin_user_id
  from public.profiles
  where email = 'tecnologia@5re.metodista.org.br'
  limit 1;
  
  -- Se encontrou, tornar admin
  if admin_user_id is not null then
    insert into public.user_roles (user_id, role)
    values (admin_user_id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
end;
$$;