import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'
import { Resend } from 'https://esm.sh/resend@4.0.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const resend = new Resend(Deno.env.get('RESEND_API_KEY'))

async function sendApprovalEmail(email: string, nome: string) {
  try {
    const { error } = await resend.emails.send({
      from: 'Sistema de Estatísticas <onboarding@resend.dev>',
      to: [email],
      subject: '✅ Seu cadastro foi aprovado!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #16a34a; margin-bottom: 20px;">Cadastro Aprovado!</h1>
          <p style="font-size: 16px; color: #333;">Olá <strong>${nome}</strong>,</p>
          <p style="font-size: 16px; color: #333;">Seu cadastro foi aprovado com sucesso! Agora você pode acessar o sistema.</p>
          <div style="margin: 30px 0;">
            <a href="https://churchstat-hub.lovable.app/auth" 
               style="background-color: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Acessar o Sistema
            </a>
          </div>
          <p style="font-size: 14px; color: #666;">Utilize o email e senha cadastrados para fazer login.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="font-size: 12px; color: #999;">Este é um email automático, por favor não responda.</p>
        </div>
      `,
    })

    if (error) {
      console.error('Erro ao enviar email de aprovação:', error)
    } else {
      console.log('Email de aprovação enviado para:', email)
    }
  } catch (err) {
    console.error('Erro ao enviar email:', err)
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Verify caller is authenticated and is an admin
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Não autorizado: token de autenticação ausente')
    }
    
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token)
    
    if (userError || !user) {
      throw new Error('Não autorizado: usuário não autenticado')
    }

    // Check if caller has admin role
    const { data: adminRole, error: roleError } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .single()

    if (roleError || !adminRole) {
      console.log(`Tentativa de aprovação não autorizada por usuário: ${user.id}`)
      throw new Error('Acesso negado: apenas administradores podem aprovar cadastros')
    }

    console.log(`Aprovação iniciada por admin: ${user.id}`)

    const { requestId, approved, role = 'clerigo', igrejaId } = await req.json()

    // Buscar o request
    const { data: request, error: requestError } = await supabaseAdmin
      .from('cadastro_requests')
      .select('*')
      .eq('id', requestId)
      .single()

    if (requestError || !request) {
      throw new Error('Cadastro não encontrado')
    }

    // Se já está aprovado, apenas criar o usuário
    if (request.status === 'aprovado' && approved) {
      // Verificar se o usuário já existe
      const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers()
      const userExists = existingUsers.users.find(u => u.email === request.email)
      
      if (userExists) {
        return new Response(
          JSON.stringify({ success: true, message: 'Usuário já existe', userId: userExists.id }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Criar o usuário no auth
      const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: request.email,
        password: request.senha_hash,
        email_confirm: true,
        user_metadata: {
          nome: request.nome
        }
      })

      if (createError) {
        throw createError
      }

      return new Response(
        JSON.stringify({ success: true, userId: userData.user?.id }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (approved) {
      // Verificar se o usuário já existe
      const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers()
      const existingUser = existingUsers.users.find(u => u.email === request.email)
      
      let userId: string
      
      if (existingUser) {
        // Usuário já existe, usar o ID existente
        userId = existingUser.id
      } else {
        // Criar o usuário no auth
        const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: request.email,
          password: request.senha_hash,
          email_confirm: true,
          user_metadata: {
            nome: request.nome
          }
        })

        if (createError) {
          throw createError
        }
        
        userId = userData.user.id
      }

      // Garantir que exista um profile para o usuário (FK user_roles.user_id -> profiles.id)
      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .upsert(
          {
            id: userId,
            email: request.email,
            nome: request.nome,
          },
          { onConflict: 'id' }
        )

      if (profileError) {
        throw profileError
      }

      // Verificar se já existe um registro de role para o usuário
      const { data: existingRole } = await supabaseAdmin
        .from('user_roles')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (existingRole) {
        // Atualizar a role existente
        const { error: roleError } = await supabaseAdmin
          .from('user_roles')
          .update({ role: role })
          .eq('user_id', userId)

        if (roleError) {
          throw roleError
        }
      } else {
        // Criar nova role
        const { error: roleError } = await supabaseAdmin
          .from('user_roles')
          .insert({ user_id: userId, role: role })

        if (roleError) {
          throw roleError
        }
      }

      // Vincular o clérigo à igreja (apenas se for clérigo e tiver igreja)
      if (role === 'clerigo' && igrejaId) {
        const { error: igrejaError } = await supabaseAdmin
          .from('igrejas')
          .update({ clerigo_responsavel_id: userId })
          .eq('id', igrejaId)

        if (igrejaError) {
          throw igrejaError
        }
      }

      // Atualizar o status do request
      const { error: updateError } = await supabaseAdmin
        .from('cadastro_requests')
        .update({
          status: 'aprovado',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', requestId)

      if (updateError) {
        throw updateError
      }

      // Enviar email de notificação
      await sendApprovalEmail(request.email, request.nome)

      return new Response(
        JSON.stringify({ success: true, userId: userId }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    } else {
      // Rejeitar o cadastro
      const { error: updateError } = await supabaseAdmin
        .from('cadastro_requests')
        .update({
          status: 'rejeitado',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', requestId)

      if (updateError) {
        throw updateError
      }

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
  } catch (error) {
    console.error('Erro na aprovação:', error)
    let errorMessage = 'Erro desconhecido'
    if (error instanceof Error) {
      errorMessage = error.message
    } else if (typeof error === 'object' && error !== null) {
      errorMessage = JSON.stringify(error)
    }
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      }
    )
  }
})
