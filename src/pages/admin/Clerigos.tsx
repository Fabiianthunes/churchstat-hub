import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Plus, Pencil, Trash2, UserCheck, Key } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AdminNav } from '@/components/AdminNav';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Clerigo {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  created_at: string;
  role?: string;
}

interface Igreja {
  id: string;
  nome: string;
}

const Clerigos = () => {
  const { userRole, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [clerigos, setClerigos] = useState<Clerigo[]>([]);
  const [igrejas, setIgrejas] = useState<Igreja[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [selectedRole, setSelectedRole] = useState<"admin" | "clerigo">("clerigo");
  const [selectedIgreja, setSelectedIgreja] = useState<string>("");
  const [editingClerigo, setEditingClerigo] = useState<Clerigo | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [selectedClerigoForPassword, setSelectedClerigoForPassword] = useState<Clerigo | null>(null);
  const [novaSenha, setNovaSenha] = useState('');

  useEffect(() => {
    if (!loading && userRole !== 'admin') {
      navigate('/');
    }
  }, [userRole, loading, navigate]);

  useEffect(() => {
    if (userRole === 'admin') {
      fetchClerigos();
      fetchIgrejas();
    }
  }, [userRole]);

  const fetchIgrejas = async () => {
    try {
      const { data, error } = await supabase
        .from('igrejas')
        .select('id, nome')
        .order('nome', { ascending: true });

      if (error) throw error;
      setIgrejas(data || []);
    } catch (error) {
      console.error('Error fetching igrejas:', error);
    }
  };

  const fetchClerigos = async () => {
    try {
      // Buscar todos os profiles que têm role de clerigo ou admin
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role')
        .in('role', ['clerigo', 'admin']);

      if (rolesError) throw rolesError;

      const userIds = userRoles?.map(ur => ur.user_id) || [];

      if (userIds.length === 0) {
        setClerigos([]);
        setLoadingData(false);
        return;
      }

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .in('id', userIds)
        .order('nome', { ascending: true });

      if (profilesError) throw profilesError;

      // Mesclar profiles com roles
      const usersWithRole = profiles?.map(p => {
        const roleData = userRoles.find(ur => ur.user_id === p.id);
        return {
          ...p,
          role: roleData?.role || 'clerigo'
        };
      }) || [];

      setClerigos(usersWithRole);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Erro ao carregar usuários",
        description: "Tente novamente mais tarde",
        variant: "destructive",
      });
    } finally {
      setLoadingData(false);
    }
  };

  const formatTelefone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers
        .replace(/^(\d{2})(\d)/g, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');
    }
    return value;
  };

  const handleTelefoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTelefone(e.target.value);
    setTelefone(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingClerigo) {
        // Atualizar nome e telefone do usuário
        const { error } = await supabase
          .from('profiles')
          .update({ nome, telefone })
          .eq('id', editingClerigo.id);

        if (error) throw error;

        toast({
          title: "Usuário atualizado!",
          description: `${nome} foi atualizado com sucesso.`,
        });
      } else {
        // Criar novo usuário
        if (!senha || senha.length < 6) {
          toast({
            title: "Erro",
            description: "A senha deve ter pelo menos 6 caracteres",
            variant: "destructive",
          });
          return;
        }

        if (selectedRole === "clerigo" && !selectedIgreja) {
          toast({
            title: "Erro",
            description: "Selecione uma igreja para o clérigo",
            variant: "destructive",
          });
          return;
        }

        // Criar usuário via auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email,
          password: senha,
          options: {
            data: {
              nome,
              telefone,
            },
            emailRedirectTo: `${window.location.origin}/`,
          },
        });

        if (authError) throw authError;

        if (!authData.user) {
          throw new Error('Usuário não foi criado');
        }

        // Atualizar role
        const { error: roleError } = await supabase
          .from('user_roles')
          .update({ role: selectedRole })
          .eq('user_id', authData.user.id);

        if (roleError) throw roleError;

        // Vincular o clérigo à igreja (apenas se for clérigo)
        if (selectedRole === "clerigo" && selectedIgreja) {
          const { error: igrejaError } = await supabase
            .from('igrejas')
            .update({ clerigo_responsavel_id: authData.user.id })
            .eq('id', selectedIgreja);

          if (igrejaError) throw igrejaError;
        }

        const tipoUsuario = selectedRole === "admin" ? "Administrador" : "Clérigo";
        toast({
          title: `${tipoUsuario} criado!`,
          description: `${nome} foi criado com sucesso.`,
        });
      }

      setNome('');
      setEmail('');
      setTelefone('');
      setSenha('');
      setSelectedRole("clerigo");
      setSelectedIgreja("");
      setEditingClerigo(null);
      setDialogOpen(false);
      fetchClerigos();
    } catch (error: any) {
      toast({
        title: "Erro ao salvar usuário",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEdit = (clerigo: Clerigo) => {
    setEditingClerigo(clerigo);
    setNome(clerigo.nome);
    setEmail(clerigo.email);
    setTelefone(clerigo.telefone || '');
    setSenha('');
    setDialogOpen(true);
  };

  const handleDelete = async (id: string, nome: string) => {
    if (!confirm(`Tem certeza que deseja excluir o clérigo ${nome}? Esta ação não pode ser desfeita.`)) return;

    try {
      // Remover role primeiro
      const { error: roleError } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', id);

      if (roleError) throw roleError;

      // Depois remover profile (isso também remove o usuário do auth via trigger)
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);

      if (profileError) throw profileError;

      toast({
        title: "Clérigo excluído!",
        description: "Clérigo foi excluído com sucesso.",
      });

      fetchClerigos();
    } catch (error: any) {
      toast({
        title: "Erro ao excluir clérigo",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handlePromoteToAdmin = async (id: string, nome: string) => {
    if (!confirm(`Deseja promover ${nome} a Administrador?`)) return;

    try {
      // Adicionar role de admin
      const { error } = await supabase
        .from('user_roles')
        .insert([{ user_id: id, role: 'admin' }]);

      if (error) throw error;

      toast({
        title: "Promovido a Admin!",
        description: `${nome} agora é um administrador.`,
      });

      fetchClerigos();
    } catch (error: any) {
      toast({
        title: "Erro ao promover",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleOpenPasswordDialog = (clerigo: Clerigo) => {
    setSelectedClerigoForPassword(clerigo);
    setNovaSenha('');
    setPasswordDialogOpen(true);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedClerigoForPassword) return;

    if (!novaSenha || novaSenha.length < 6) {
      toast({
        title: "Erro",
        description: "A senha deve ter pelo menos 6 caracteres",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Sessão não encontrada');
      }

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const response = await fetch(`${supabaseUrl}/functions/v1/change-user-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: selectedClerigoForPassword.id,
          newPassword: novaSenha,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao alterar senha');
      }

      toast({
        title: "Senha alterada!",
        description: `Senha de ${selectedClerigoForPassword.nome} foi alterada com sucesso.`,
      });

      setPasswordDialogOpen(false);
      setNovaSenha('');
      setSelectedClerigoForPassword(null);
    } catch (error: any) {
      toast({
        title: "Erro ao alterar senha",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background p-4 md:p-8" style={{ paddingTop: '5rem' }}>
      <AdminNav />
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gerenciar Usuários</h1>
            <p className="text-muted-foreground">Gerencie administradores e clérigos da organização</p>
          </div>
        </div>

        <Card className="shadow-elegant">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Usuários Cadastrados</CardTitle>
              <CardDescription>
                Total de {clerigos.length} usuários
              </CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setEditingClerigo(null);
                  setNome('');
                  setEmail('');
                  setTelefone('');
                  setSenha('');
                  setSelectedRole("clerigo");
                  setSelectedIgreja("");
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Usuário
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingClerigo ? 'Editar Usuário' : 'Novo Usuário'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingClerigo 
                      ? 'Atualize as informações do usuário' 
                      : 'Cadastre um novo usuário no sistema'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome Completo</Label>
                    <Input
                      id="nome"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Ex: João Silva"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telefone">Telefone</Label>
                    <Input
                      id="telefone"
                      value={telefone}
                      onChange={handleTelefoneChange}
                      placeholder="(11) 91234-5678"
                      maxLength={15}
                    />
                  </div>
                  {!editingClerigo && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="usuario@email.com"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="senha">Senha</Label>
                        <Input
                          id="senha"
                          type="password"
                          value={senha}
                          onChange={(e) => setSenha(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          required
                          minLength={6}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="role">Tipo de Usuário *</Label>
                        <Select 
                          value={selectedRole} 
                          onValueChange={(value: "admin" | "clerigo") => setSelectedRole(value)}
                        >
                          <SelectTrigger id="role">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="clerigo">Clérigo (vinculado a igreja)</SelectItem>
                            <SelectItem value="admin">Administrador (sem vínculo)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {selectedRole === "clerigo" && (
                        <div className="space-y-2">
                          <Label htmlFor="igreja">Igreja *</Label>
                          <Select 
                            value={selectedIgreja} 
                            onValueChange={setSelectedIgreja}
                          >
                            <SelectTrigger id="igreja">
                              <SelectValue placeholder="Selecione uma igreja..." />
                            </SelectTrigger>
                            <SelectContent>
                              {igrejas.map((igreja) => (
                                <SelectItem key={igreja.id} value={igreja.id}>
                                  {igreja.nome}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </>
                  )}
                  <Button type="submit" className="w-full">
                    {editingClerigo ? 'Atualizar' : 'Cadastrar'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead>Função</TableHead>
                  <TableHead>Data de Cadastro</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clerigos.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      Nenhum clérigo cadastrado
                    </TableCell>
                  </TableRow>
                ) : (
                  clerigos.map((clerigo) => (
                    <TableRow key={clerigo.id}>
                      <TableCell className="font-medium">{clerigo.nome}</TableCell>
                      <TableCell>{clerigo.email}</TableCell>
                      <TableCell>{clerigo.telefone || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={clerigo.role === 'admin' ? 'default' : 'secondary'}>
                          {clerigo.role === 'admin' ? 'Administrador' : 'Clérigo'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(clerigo.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(clerigo)}
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenPasswordDialog(clerigo)}
                          title="Alterar Senha"
                        >
                          <Key className="h-4 w-4" />
                        </Button>
                        {clerigo.role === 'clerigo' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handlePromoteToAdmin(clerigo.id, clerigo.nome)}
                            title="Promover a Admin"
                          >
                            <UserCheck className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(clerigo.id, clerigo.nome)}
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Alterar Senha</DialogTitle>
              <DialogDescription>
                Altere a senha de {selectedClerigoForPassword?.nome}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nova-senha">Nova Senha</Label>
                <Input
                  id="nova-senha"
                  type="password"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                  minLength={6}
                />
              </div>
              <Button type="submit" className="w-full">
                Alterar Senha
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Clerigos;
