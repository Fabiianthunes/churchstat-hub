-- Criar trigger para configurar admin automaticamente após cadastro
create or replace function public.auto_setup_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Se o email for do admin, adicionar role de admin
  if new.email = 'tecnologia@5re.metodista.org.br' then
    insert into public.user_roles (user_id, role)
    values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  
  return new;
end;
$$;

-- Adicionar trigger para configurar admin automaticamente
drop trigger if exists auto_setup_admin_trigger on public.profiles;
create trigger auto_setup_admin_trigger
  after insert on public.profiles
  for each row execute function public.auto_setup_admin();