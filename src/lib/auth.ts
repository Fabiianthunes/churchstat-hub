import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

// Validation schemas
const cadastroSchema = z.object({
  nome: z.string()
    .trim()
    .min(3, "Nome deve ter pelo menos 3 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres")
    .regex(/^[a-zA-ZÀ-ÿ\s'-]+$/, "Nome contém caracteres inválidos"),
  email: z.string()
    .trim()
    .email("Email inválido")
    .max(255, "Email deve ter no máximo 255 caracteres"),
  senha: z.string()
    .min(8, "Senha deve ter pelo menos 8 caracteres")
    .max(128, "Senha deve ter no máximo 128 caracteres")
    .regex(/[A-Z]/, "Senha deve conter pelo menos uma letra maiúscula")
    .regex(/[a-z]/, "Senha deve conter pelo menos uma letra minúscula")
    .regex(/[0-9]/, "Senha deve conter pelo menos um número"),
  igreja_id: z.string().uuid().optional(),
});

export interface CadastroData {
  nome: string;
  email: string;
  senha: string;
  igreja_id?: string;
}


export const solicitarCadastro = async (data: CadastroData) => {
  // Validate input
  const validation = cadastroSchema.safeParse(data);
  if (!validation.success) {
    return { error: { message: validation.error.errors[0].message } };
  }

  const validatedData = validation.data;

  const { error } = await supabase
    .from('cadastro_requests')
    .insert([
      {
        nome: validatedData.nome,
        email: validatedData.email,
        senha_hash: validatedData.senha,
        igreja_id: validatedData.igreja_id || null,
      }
    ]);

  return { error };
};

export const login = async (email: string, senha: string) => {
  // Basic validation
  const emailSchema = z.string().email();
  const senhaSchema = z.string().min(1);

  if (!emailSchema.safeParse(email).success || !senhaSchema.safeParse(senha).success) {
    return { data: null, error: { message: "Email ou senha inválidos" } };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password: senha,
  });

  return { data, error };
};

export const logout = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const checkUserRole = async (userId: string) => {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .single();

  return { role: data?.role, error };
};
