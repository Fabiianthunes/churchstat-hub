-- Fix profiles RLS policy: restrict to own profile or admin only
-- Drop existing overly permissive policy if it still exists
DROP POLICY IF EXISTS "Usuários podem ver todos os perfis" ON public.profiles;

-- Users can only see their own profile (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'Usuários podem ver seu próprio perfil'
  ) THEN
    CREATE POLICY "Usuários podem ver seu próprio perfil"
      ON public.profiles FOR SELECT
      TO authenticated
      USING (auth.uid() = id);
  END IF;
END $$;

-- Admins can see all profiles (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' 
    AND policyname = 'Admins podem ver todos os perfis'
  ) THEN
    CREATE POLICY "Admins podem ver todos os perfis"
      ON public.profiles FOR SELECT
      TO authenticated
      USING (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;

-- Add constraints to cadastro_requests for input validation (without senha_hash constraint since existing data may not comply)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.constraint_table_usage 
    WHERE table_name = 'cadastro_requests' 
    AND constraint_name = 'check_nome_length'
  ) THEN
    ALTER TABLE public.cadastro_requests
      ADD CONSTRAINT check_nome_length CHECK (char_length(nome) >= 3 AND char_length(nome) <= 100);
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.constraint_table_usage 
    WHERE table_name = 'cadastro_requests' 
    AND constraint_name = 'check_email_length'
  ) THEN
    ALTER TABLE public.cadastro_requests
      ADD CONSTRAINT check_email_length CHECK (char_length(email) >= 5 AND char_length(email) <= 255);
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;