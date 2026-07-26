-- Remover políticas problemáticas da tabela user_roles
DROP POLICY IF EXISTS "Admins podem inserir papéis" ON public.user_roles;
DROP POLICY IF EXISTS "Admins podem ver todos os papéis" ON public.user_roles;

-- Criar políticas corretas usando a função has_role (SECURITY DEFINER)
CREATE POLICY "Admins podem ver todos os papéis"
ON public.user_roles
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem inserir papéis"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem atualizar papéis"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem deletar papéis"
ON public.user_roles
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'));