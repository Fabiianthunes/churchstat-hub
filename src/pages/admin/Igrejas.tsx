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

interface Distrito {
  id: string;
  nome: string;
  sede_regional?: { nome: string };
}

interface Profile {
  id: string;
  nome: string;
}

interface Igreja {
  id: string;
  nome: string;
  distrito_id: string;
  clerigo_responsavel_id: string | null;
  created_at: string;
  distritos?: { nome: string; sede_regional?: { nome: string } };
  profiles?: { nome: string };
}

const Igrejas = () => {
  const { userRole, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [igrejas, setIgrejas] = useState<Igreja[]>([]);
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const [clerigos, setClerigos] = useState<Profile[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [nome, setNome] = useState('');
  const [distritoId, setDistritoId] = useState('');
  const [clerigoId, setClerigoId] = useState('');
  const [editingIgreja, setEditingIgreja] = useState<Igreja | null>(null);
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
      const [igrejasResponse, distritosResponse, clerigosResponse] = await Promise.all([
        supabase
          .from('igrejas')
          .select('*, distritos:distrito_id(nome, sede_regional:sede_regional_id(nome)), profiles:clerigo_responsavel_id(nome)')
          .order('nome', { ascending: true }),
        supabase
          .from('distritos')
          .select('*, sede_regional:sede_regional_id(nome)')
          .order('nome', { ascending: true }),
        supabase
          .from('profiles')
          .select('id, nome')
          .order('nome', { ascending: true })
      ]);

      if (igrejasResponse.error) throw igrejasResponse.error;
      if (distritosResponse.error) throw distritosResponse.error;
      if (clerigosResponse.error) throw clerigosResponse.error;

      setIgrejas(igrejasResponse.data || []);
      setDistritos(distritosResponse.data || []);
      setClerigos(clerigosResponse.data || []);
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
    
    if (!distritoId) {
      toast({
        title: "Erro",
        description: "Selecione um distrito",
        variant: "destructive",
      });
      return;
    }

    try {
      const data = {
        nome,
        distrito_id: distritoId,
        clerigo_responsavel_id: clerigoId || null,
      };

      if (editingIgreja) {
        const { error } = await supabase
          .from('igrejas')
          .update(data)
          .eq('id', editingIgreja.id);

        if (error) throw error;

        toast({
          title: "Igreja atualizada!",
          description: `${nome} foi atualizada com sucesso.`,
        });
      } else {
        const { error } = await supabase
          .from('igrejas')
          .insert([data]);

        if (error) throw error;

        toast({
          title: "Igreja criada!",
          description: `${nome} foi criada com sucesso.`,
        });
      }

      setNome('');
      setDistritoId('');
      setClerigoId('');
      setEditingIgreja(null);
      setDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erro ao salvar igreja",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEdit = (igreja: Igreja) => {
    setEditingIgreja(igreja);
    setNome(igreja.nome);
    setDistritoId(igreja.distrito_id);
    setClerigoId(igreja.clerigo_responsavel_id || '');
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta igreja?')) return;

    try {
      const { error } = await supabase
        .from('igrejas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Igreja excluída!",
        description: "Igreja foi excluída com sucesso.",
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Erro ao excluir igreja",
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
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Igrejas</h1>
            <p className="text-muted-foreground">Gerencie as igrejas da organização</p>
          </div>
        </div>

        <Card className="shadow-elegant">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Igrejas Cadastradas</CardTitle>
              <CardDescription>
                Total de {igrejas.length} igrejas
              </CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setEditingIgreja(null);
                  setNome('');
                  setDistritoId('');
                  setClerigoId('');
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Igreja
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingIgreja ? 'Editar Igreja' : 'Nova Igreja'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingIgreja ? 'Atualize as informações da igreja' : 'Cadastre uma nova igreja'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome da Igreja</Label>
                    <Input
                      id="nome"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Ex: Igreja Central"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="distrito">Distrito</Label>
                    <Select value={distritoId} onValueChange={setDistritoId} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um distrito" />
                      </SelectTrigger>
                      <SelectContent>
                        {distritos.map((distrito) => (
                          <SelectItem key={distrito.id} value={distrito.id}>
                            {distrito.nome} - {distrito.sede_regional?.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clerigo">Clérigo Responsável (Opcional)</Label>
                    <Select value={clerigoId} onValueChange={setClerigoId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Nenhum (Opcional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {clerigos.map((clerigo) => (
                          <SelectItem key={clerigo.id} value={clerigo.id}>
                            {clerigo.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full">
                    {editingIgreja ? 'Atualizar' : 'Cadastrar'}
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
                  <TableHead>Distrito</TableHead>
                  <TableHead>Sede Regional</TableHead>
                  <TableHead>Clérigo Responsável</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {igrejas.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      Nenhuma igreja cadastrada
                    </TableCell>
                  </TableRow>
                ) : (
                  igrejas.map((igreja) => (
                    <TableRow key={igreja.id}>
                      <TableCell className="font-medium">{igreja.nome}</TableCell>
                      <TableCell>{igreja.distritos?.nome}</TableCell>
                      <TableCell>{igreja.distritos?.sede_regional?.nome}</TableCell>
                      <TableCell>{igreja.profiles?.nome || 'Não atribuído'}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(igreja)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(igreja.id)}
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

export default Igrejas;
