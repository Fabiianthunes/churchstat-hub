-- Criar enum para tipos de papel
create type public.app_role as enum ('admin', 'clerigo');

-- Criar tabela de perfis de usuários
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  nome text not null,
  email text not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Habilitar RLS
alter table public.profiles enable row level security;

-- Policies para profiles
create policy "Usuários podem ver todos os perfis"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Usuários podem atualizar seu próprio perfil"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Criar tabela de papéis de usuário
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

-- Policies para user_roles
create policy "Admins podem ver todos os papéis"
  on public.user_roles for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      where ur.user_id = auth.uid() and ur.role = 'admin'
    )
  );

create policy "Admins podem inserir papéis"
  on public.user_roles for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      where ur.user_id = auth.uid() and ur.role = 'admin'
    )
  );

-- Função para verificar papel do usuário
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

-- Tabela de solicitações de cadastro pendentes
create table public.cadastro_requests (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  email text not null unique,
  senha_hash text not null,
  status text default 'pendente' check (status in ('pendente', 'aprovado', 'rejeitado')),
  created_at timestamp with time zone default now() not null,
  reviewed_at timestamp with time zone,
  reviewed_by uuid references public.profiles(id)
);

alter table public.cadastro_requests enable row level security;

-- Policies para cadastro_requests
create policy "Qualquer um pode criar solicitação"
  on public.cadastro_requests for insert
  to anon, authenticated
  with check (true);

create policy "Admins podem ver solicitações"
  on public.cadastro_requests for select
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "Admins podem atualizar solicitações"
  on public.cadastro_requests for update
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Tabela de sede regional
create table public.sede_regional (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

alter table public.sede_regional enable row level security;

-- Policies para sede_regional
create policy "Todos podem ver sedes regionais"
  on public.sede_regional for select
  to authenticated
  using (true);

create policy "Admins podem gerenciar sedes"
  on public.sede_regional for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Tabela de distritos
create table public.distritos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  sede_regional_id uuid references public.sede_regional(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  unique (nome, sede_regional_id)
);

alter table public.distritos enable row level security;

-- Policies para distritos
create policy "Todos podem ver distritos"
  on public.distritos for select
  to authenticated
  using (true);

create policy "Admins podem gerenciar distritos"
  on public.distritos for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Tabela de igrejas
create table public.igrejas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  distrito_id uuid references public.distritos(id) on delete cascade not null,
  clerigo_responsavel_id uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  unique (nome, distrito_id)
);

alter table public.igrejas enable row level security;

-- Policies para igrejas
create policy "Todos podem ver igrejas"
  on public.igrejas for select
  to authenticated
  using (true);

create policy "Admins podem gerenciar igrejas"
  on public.igrejas for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create policy "Clérigos podem ver suas igrejas"
  on public.igrejas for select
  to authenticated
  using (clerigo_responsavel_id = auth.uid());

-- Função para criar perfil automaticamente
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', new.email),
    new.email
  );
  
  -- Adicionar papel de clérigo por padrão
  insert into public.user_roles (user_id, role)
  values (new.id, 'clerigo');
  
  return new;
end;
$$;

-- Trigger para criar perfil
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Função para atualizar updated_at
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Triggers para updated_at
create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

create trigger update_sede_regional_updated_at
  before update on public.sede_regional
  for each row execute function public.update_updated_at_column();

create trigger update_distritos_updated_at
  before update on public.distritos
  for each row execute function public.update_updated_at_column();

create trigger update_igrejas_updated_at
  before update on public.igrejas
  for each row execute function public.update_updated_at_column();