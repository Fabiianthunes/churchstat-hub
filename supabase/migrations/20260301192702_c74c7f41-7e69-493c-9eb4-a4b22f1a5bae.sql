CREATE POLICY "Admins podem deletar registros de exclusão"
ON public.estatisticas_deletadas
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));