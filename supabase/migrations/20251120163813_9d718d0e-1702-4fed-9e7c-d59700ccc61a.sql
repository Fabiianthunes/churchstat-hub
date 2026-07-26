-- Adicionar campo de status à tabela estatisticas
ALTER TABLE public.estatisticas 
ADD COLUMN status text NOT NULL DEFAULT 'rascunho' CHECK (status IN ('rascunho', 'enviada'));

-- Criar índice para facilitar consultas por status
CREATE INDEX idx_estatisticas_status ON public.estatisticas(status);