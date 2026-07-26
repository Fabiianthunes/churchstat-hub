-- Adicionar coluna igreja_id na tabela cadastro_requests
ALTER TABLE public.cadastro_requests 
ADD COLUMN igreja_id uuid REFERENCES public.igrejas(id);