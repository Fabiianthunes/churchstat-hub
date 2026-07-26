export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      cadastro_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          igreja_id: string | null
          nome: string
          reviewed_at: string | null
          reviewed_by: string | null
          senha_hash: string
          status: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          igreja_id?: string | null
          nome: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          senha_hash: string
          status?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          igreja_id?: string | null
          nome?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          senha_hash?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cadastro_requests_igreja_id_fkey"
            columns: ["igreja_id"]
            isOneToOne: false
            referencedRelation: "igrejas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cadastro_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      distritos: {
        Row: {
          created_at: string
          id: string
          nome: string
          sede_regional_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          nome: string
          sede_regional_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          sede_regional_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "distritos_sede_regional_id_fkey"
            columns: ["sede_regional_id"]
            isOneToOne: false
            referencedRelation: "sede_regional"
            referencedColumns: ["id"]
          },
        ]
      }
      estatisticas: {
        Row: {
          acao_social: Json
          ano: number
          created_at: string
          criado_por: string
          desligados: Json
          escola_dominical: Json
          expansao: Json
          id: string
          identificacao: Json
          igreja_id: string
          material_ensino: Json
          ministerio_leigo: Json
          ministerios: Json
          nao_professos: Json
          oficios: Json
          projeto_educacional: Json
          projetos_sociais: Json
          propriedades: Json
          publicacoes: Json
          resumo: Json
          sociedades: Json
          status: string
          updated_at: string
        }
        Insert: {
          acao_social?: Json
          ano: number
          created_at?: string
          criado_por: string
          desligados?: Json
          escola_dominical?: Json
          expansao?: Json
          id?: string
          identificacao?: Json
          igreja_id: string
          material_ensino?: Json
          ministerio_leigo?: Json
          ministerios?: Json
          nao_professos?: Json
          oficios?: Json
          projeto_educacional?: Json
          projetos_sociais?: Json
          propriedades?: Json
          publicacoes?: Json
          resumo?: Json
          sociedades?: Json
          status?: string
          updated_at?: string
        }
        Update: {
          acao_social?: Json
          ano?: number
          created_at?: string
          criado_por?: string
          desligados?: Json
          escola_dominical?: Json
          expansao?: Json
          id?: string
          identificacao?: Json
          igreja_id?: string
          material_ensino?: Json
          ministerio_leigo?: Json
          ministerios?: Json
          nao_professos?: Json
          oficios?: Json
          projeto_educacional?: Json
          projetos_sociais?: Json
          propriedades?: Json
          publicacoes?: Json
          resumo?: Json
          sociedades?: Json
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "estatisticas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estatisticas_igreja_id_fkey"
            columns: ["igreja_id"]
            isOneToOne: false
            referencedRelation: "igrejas"
            referencedColumns: ["id"]
          },
        ]
      }
      estatisticas_deletadas: {
        Row: {
          ano: number
          criado_por: string | null
          criado_por_nome: string | null
          dados_completos: Json
          deletado_em: string
          deletado_por: string | null
          deletado_por_nome: string | null
          estatistica_id: string
          id: string
          igreja_id: string
          igreja_nome: string | null
          status: string
        }
        Insert: {
          ano: number
          criado_por?: string | null
          criado_por_nome?: string | null
          dados_completos?: Json
          deletado_em?: string
          deletado_por?: string | null
          deletado_por_nome?: string | null
          estatistica_id: string
          id?: string
          igreja_id: string
          igreja_nome?: string | null
          status: string
        }
        Update: {
          ano?: number
          criado_por?: string | null
          criado_por_nome?: string | null
          dados_completos?: Json
          deletado_em?: string
          deletado_por?: string | null
          deletado_por_nome?: string | null
          estatistica_id?: string
          id?: string
          igreja_id?: string
          igreja_nome?: string | null
          status?: string
        }
        Relationships: []
      }
      igrejas: {
        Row: {
          clerigo_responsavel_id: string | null
          created_at: string
          distrito_id: string
          id: string
          nome: string
          updated_at: string
        }
        Insert: {
          clerigo_responsavel_id?: string | null
          created_at?: string
          distrito_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          clerigo_responsavel_id?: string | null
          created_at?: string
          distrito_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "igrejas_clerigo_responsavel_id_fkey"
            columns: ["clerigo_responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "igrejas_distrito_id_fkey"
            columns: ["distrito_id"]
            isOneToOne: false
            referencedRelation: "distritos"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string
          telefone: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          nome: string
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          telefone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sede_regional: {
        Row: {
          created_at: string
          id: string
          nome: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      setup_admin: { Args: never; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "clerigo"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "clerigo"],
    },
  },
} as const
