
-- Tabela para armazenar estatísticas deletadas
CREATE TABLE public.estatisticas_deletadas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  estatistica_id uuid NOT NULL,
  igreja_id uuid NOT NULL,
  igreja_nome text,
  ano integer NOT NULL,
  status text NOT NULL,
  criado_por uuid,
  criado_por_nome text,
  deletado_por uuid,
  deletado_por_nome text,
  deletado_em timestamp with time zone NOT NULL DEFAULT now(),
  dados_completos jsonb NOT NULL DEFAULT '{}'::jsonb
);

ALTER TABLE public.estatisticas_deletadas ENABLE ROW LEVEL SECURITY;

-- Apenas admins podem ver
CREATE POLICY "Admins podem ver exclusões"
ON public.estatisticas_deletadas
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Permitir inserção via trigger (security definer)
CREATE POLICY "Sistema pode inserir exclusões"
ON public.estatisticas_deletadas
FOR INSERT
WITH CHECK (true);

-- Trigger function para capturar exclusões
CREATE OR REPLACE FUNCTION public.log_estatistica_deletada()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_igreja_nome text;
  v_criado_por_nome text;
  v_deletado_por_nome text;
BEGIN
  -- Buscar nome da igreja
  SELECT nome INTO v_igreja_nome FROM public.igrejas WHERE id = OLD.igreja_id;
  
  -- Buscar nome de quem criou
  SELECT nome INTO v_criado_por_nome FROM public.profiles WHERE id = OLD.criado_por;
  
  -- Buscar nome de quem deletou (usuário atual)
  SELECT nome INTO v_deletado_por_nome FROM public.profiles WHERE id = auth.uid();

  INSERT INTO public.estatisticas_deletadas (
    estatistica_id, igreja_id, igreja_nome, ano, status,
    criado_por, criado_por_nome,
    deletado_por, deletado_por_nome,
    dados_completos
  ) VALUES (
    OLD.id, OLD.igreja_id, v_igreja_nome, OLD.ano, OLD.status,
    OLD.criado_por, v_criado_por_nome,
    auth.uid(), v_deletado_por_nome,
    to_jsonb(OLD)
  );

  RETURN OLD;
END;
$function$;

-- Criar trigger na tabela estatisticas
CREATE TRIGGER trg_log_estatistica_deletada
BEFORE DELETE ON public.estatisticas
FOR EACH ROW
EXECUTE FUNCTION public.log_estatistica_deletada();
