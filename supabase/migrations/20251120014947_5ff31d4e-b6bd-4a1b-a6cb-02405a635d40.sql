-- Criar tabela de estatísticas
CREATE TABLE public.estatisticas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ano INTEGER NOT NULL,
  igreja_id UUID REFERENCES public.igrejas(id) ON DELETE CASCADE NOT NULL,
  criado_por UUID REFERENCES public.profiles(id) NOT NULL,
  
  -- Seção 1: Identificação
  identificacao JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 2: Desligados
  desligados JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 3: Resumo
  resumo JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 4: Ministério Leigo
  ministerio_leigo JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 5: Não Professos
  nao_professos JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 6: Ofícios
  oficios JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 7: Sociedades
  sociedades JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 8: Escola Dominical
  escola_dominical JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 10: Ação Social
  acao_social JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 13: Ministérios
  ministerios JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 14: Expansão
  expansao JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 15: Publicações
  publicacoes JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 16: Material de Ensino
  material_ensino JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Seção 17: Propriedades
  propriedades JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Garantir que só existe uma estatística por ano por igreja
  UNIQUE(ano, igreja_id)
);

-- Índices para melhor performance
CREATE INDEX idx_estatisticas_ano ON public.estatisticas(ano);
CREATE INDEX idx_estatisticas_igreja_id ON public.estatisticas(igreja_id);
CREATE INDEX idx_estatisticas_criado_por ON public.estatisticas(criado_por);

-- Enable RLS
ALTER TABLE public.estatisticas ENABLE ROW LEVEL SECURITY;

-- Admins podem fazer tudo
CREATE POLICY "Admins podem gerenciar estatísticas"
ON public.estatisticas
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Clérigos podem ver estatísticas de suas igrejas
CREATE POLICY "Clérigos podem ver estatísticas de suas igrejas"
ON public.estatisticas
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.igrejas
    WHERE igrejas.id = estatisticas.igreja_id
    AND igrejas.clerigo_responsavel_id = auth.uid()
  )
);

-- Clérigos podem criar/atualizar estatísticas de suas igrejas
CREATE POLICY "Clérigos podem criar estatísticas de suas igrejas"
ON public.estatisticas
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.igrejas
    WHERE igrejas.id = estatisticas.igreja_id
    AND igrejas.clerigo_responsavel_id = auth.uid()
  )
);

CREATE POLICY "Clérigos podem atualizar estatísticas de suas igrejas"
ON public.estatisticas
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.igrejas
    WHERE igrejas.id = estatisticas.igreja_id
    AND igrejas.clerigo_responsavel_id = auth.uid()
  )
);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_estatisticas_updated_at
BEFORE UPDATE ON public.estatisticas
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();