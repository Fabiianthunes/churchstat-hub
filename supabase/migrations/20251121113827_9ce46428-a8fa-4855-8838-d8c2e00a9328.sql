-- Adicionar política RLS para permitir que usuários leiam seus próprios roles
CREATE POLICY "Users can read their own role"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);