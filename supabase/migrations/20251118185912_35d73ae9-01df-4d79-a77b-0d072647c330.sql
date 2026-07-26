-- Função para aprovar e criar usuário admin automaticamente
create or replace function public.auto_approve_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_user_id uuid;
begin
  -- Se o email for do admin, aprovar e criar usuário automaticamente
  if new.email = 'tecnologia@5re.metodista.org.br' and new.status = 'pendente' then
    -- Atualizar status para aprovado
    new.status := 'aprovado';
    new.reviewed_at := now();
    
    -- Criar usuário no auth (isso será feito via edge function ou manualmente)
    -- Por enquanto apenas marcamos como aprovado
  end if;
  
  return new;
end;
$$;

-- Trigger para aprovar admin automaticamente ao inserir
drop trigger if exists auto_approve_admin_trigger on public.cadastro_requests;
create trigger auto_approve_admin_trigger
  before insert on public.cadastro_requests
  for each row execute function public.auto_approve_admin();

-- Atualizar o cadastro existente para aprovado
update public.cadastro_requests 
set status = 'aprovado', reviewed_at = now()
where email = 'tecnologia@5re.metodista.org.br' and status = 'pendente';