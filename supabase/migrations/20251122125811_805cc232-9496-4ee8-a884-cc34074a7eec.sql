-- Atualizar a função handle_new_user para incluir telefone
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
begin
  insert into public.profiles (id, nome, email, telefone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', new.email),
    new.email,
    new.raw_user_meta_data->>'telefone'
  );
  
  -- Adicionar papel de clérigo por padrão
  insert into public.user_roles (user_id, role)
  values (new.id, 'clerigo');
  
  return new;
end;
$$;