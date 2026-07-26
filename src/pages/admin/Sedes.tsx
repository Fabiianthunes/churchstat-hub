import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AdminNav } from '@/components/AdminNav';

interface Sede {
  id: string;
  nome: string;
  created_at: string;
}

const Sedes = () => {
  const { userRole, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [loadingSedes, setLoadingSedes] = useState(true);
  const [nome, setNome] = useState('');
  const [editingSede, setEditingSede] = useState<Sede | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (!loading && userRole !== 'admin') {
      navigate('/');
    }
  }, [userRole, loading, navigate]);

  useEffect(() => {
    if (userRole === 'admin') {
      fetchSedes();
    }
  }, [userRole]);

  const fetchSedes = async () => {
    try {
      const { data, error } = await supabase
        .from('sede_regional')
        .select('*')
        .order('nome', { ascending: true });

      if (error) throw error;
      setSedes(data || []);
    } catch (error) {
      console.error('Error fetching sedes:', error);
      toast({
        title: "Erro ao carregar sedes",
        description: "Tente novamente mais tarde",
        variant: "destructive",
      });
    } finally {
      setLoadingSedes(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingSede) {
        const { error } = await supabase
          .from('sede_regional')
          .update({ nome })
          .eq('id', editingSede.id);

        if (error) throw error;

        toast({
          title: "Sede atualizada!",
          description: `${nome} foi atualizada com sucesso.`,
        });
      } else {
        const { error } = await supabase
          .from('sede_regional')
          .insert([{ nome }]);

        if (error) throw error;

        toast({
          title: "Sede criada!",
          description: `${nome} foi criada com sucesso.`,
        });
      }

      setNome('');
      setEditingSede(null);
      setDialogOpen(false);
      fetchSedes();
    } catch (error: any) {
      toast({
        title: "Erro ao salvar sede",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEdit = (sede: Sede) => {
    setEditingSede(sede);
    setNome(sede.nome);
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta sede regional?')) return;

    try {
      const { error } = await supabase
        .from('sede_regional')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sede excluída!",
        description: "Sede regional foi excluída com sucesso.",
      });

      fetchSedes();
    } catch (error: any) {
      toast({
        title: "Erro ao excluir sede",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading || loadingSedes) {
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
            <h1 className="text-3xl font-bold text-foreground">Sedes Regionais</h1>
            <p className="text-muted-foreground">Gerencie as sedes regionais da organização</p>
          </div>
        </div>

        <Card className="shadow-elegant">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Sedes Regionais Cadastradas</CardTitle>
              <CardDescription>
                Total de {sedes.length} sedes regionais
              </CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setEditingSede(null);
                  setNome('');
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Sede
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingSede ? 'Editar Sede Regional' : 'Nova Sede Regional'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingSede ? 'Atualize as informações da sede regional' : 'Cadastre uma nova sede regional'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome da Sede Regional</Label>
                    <Input
                      id="nome"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Ex: Sede Regional Sul"
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    {editingSede ? 'Atualizar' : 'Cadastrar'}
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
                  <TableHead>Data de Cadastro</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sedes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      Nenhuma sede regional cadastrada
                    </TableCell>
                  </TableRow>
                ) : (
                  sedes.map((sede) => (
                    <TableRow key={sede.id}>
                      <TableCell className="font-medium">{sede.nome}</TableCell>
                      <TableCell>
                        {new Date(sede.created_at).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(sede)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(sede.id)}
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

export default Sedes;
