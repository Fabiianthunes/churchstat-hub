import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AdminNav } from '@/components/AdminNav';

interface Sede {
  id: string;
  nome: string;
}

interface Distrito {
  id: string;
  nome: string;
  sede_regional_id: string;
  created_at: string;
  sede_regional?: { nome: string };
}

const Distritos = () => {
  const { userRole, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [nome, setNome] = useState('');
  const [sedeId, setSedeId] = useState('');
  const [editingDistrito, setEditingDistrito] = useState<Distrito | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (!loading && userRole !== 'admin') {
      navigate('/');
    }
  }, [userRole, loading, navigate]);

  useEffect(() => {
    if (userRole === 'admin') {
      fetchData();
    }
  }, [userRole]);

  const fetchData = async () => {
    try {
      const [distritosResponse, sedesResponse] = await Promise.all([
        supabase
          .from('distritos')
          .select('*, sede_regional:sede_regional_id(nome)')
          .order('nome', { ascending: true }),
        supabase
          .from('sede_regional')
          .select('*')
          .order('nome', { ascending: true })
      ]);

      if (distritosResponse.error) throw distritosResponse.error;
      if (sedesResponse.error) throw sedesResponse.error;

      setDistritos(distritosResponse.data || []);
      setSedes(sedesResponse.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Erro ao carregar dados",
        description: "Tente novamente mais tarde",
        variant: "destructive",
      });
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!sedeId) {
      toast({
        title: "Erro",
        description: "Selecione uma sede regional",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingDistrito) {
        const { error } = await supabase
          .from('distritos')
          .update({ nome, sede_regional_id: sedeId })
          .eq('id', editingDistrito.id);

        if (error) throw error;

        toast({
          title: "Distrito atualizado!",
          description: `${nome} foi atualizado com sucesso.`,
        });
      } else {
        const { error } = await supabase
          .from('distritos')
          .insert([{ nome, sede_regional_id: sedeId }]);

        if (error) throw error;

        toast({
          title: "Distrito criado!",
          description: `${nome} foi criado com sucesso.`,
        });
      }

      setNome('');
      setSedeId('');
      setEditingDistrito(null);
      setDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erro ao salvar distrito",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEdit = (distrito: Distrito) => {
    setEditingDistrito(distrito);
    setNome(distrito.nome);
    setSedeId(distrito.sede_regional_id);
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este distrito?')) return;

    try {
      const { error } = await supabase
        .from('distritos')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Distrito excluído!",
        description: "Distrito foi excluído com sucesso.",
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Erro ao excluir distrito",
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
            <h1 className="text-3xl font-bold text-foreground">Distritos</h1>
            <p className="text-muted-foreground">Gerencie os distritos da organização</p>
          </div>
        </div>

        <Card className="shadow-elegant">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Distritos Cadastrados</CardTitle>
              <CardDescription>
                Total de {distritos.length} distritos
              </CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setEditingDistrito(null);
                  setNome('');
                  setSedeId('');
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Distrito
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingDistrito ? 'Editar Distrito' : 'Novo Distrito'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingDistrito ? 'Atualize as informações do distrito' : 'Cadastre um novo distrito'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome do Distrito</Label>
                    <Input
                      id="nome"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Ex: Distrito Centro"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sede">Sede Regional</Label>
                    <Select value={sedeId} onValueChange={setSedeId} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma sede" />
                      </SelectTrigger>
                      <SelectContent>
                        {sedes.map((sede) => (
                          <SelectItem key={sede.id} value={sede.id}>
                            {sede.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full">
                    {editingDistrito ? 'Atualizar' : 'Cadastrar'}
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
                  <TableHead>Sede Regional</TableHead>
                  <TableHead>Data de Cadastro</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {distritos.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      Nenhum distrito cadastrado
                    </TableCell>
                  </TableRow>
                ) : (
                  distritos.map((distrito) => (
                    <TableRow key={distrito.id}>
                      <TableCell className="font-medium">{distrito.nome}</TableCell>
                      <TableCell>{distrito.sede_regional?.nome}</TableCell>
                      <TableCell>
                        {new Date(distrito.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(distrito)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(distrito.id)}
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
      </div>
    </div>
  );
};

export default Distritos;
