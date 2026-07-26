-- Add projetos_sociais column to estatisticas table
ALTER TABLE public.estatisticas
ADD COLUMN IF NOT EXISTS projetos_sociais jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Add projeto_educacional column to estatisticas table
ALTER TABLE public.estatisticas
ADD COLUMN IF NOT EXISTS projeto_educacional jsonb NOT NULL DEFAULT '{}'::jsonb;