import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2 } from 'lucide-react';

interface Distrito {
  id: string;
  nome: string;
  sede_regional_id: string;
  created_at: string;
  sede_regional: {
    nome: string;
  };
}

interface Sede {
  id: string;
  nome: string;
}

const DistritosTab = () => {
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newDistrito, setNewDistrito] = useState({ nome: '', sede_regional_id: '' });
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [distritosRes, sedesRes] = await Promise.all([
        supabase
          .from('distritos')
          .select('*, sede_regional(nome)')
          .order('nome', { ascending: true }),
        supabase
          .from('sede_regional')
          .select('*')
          .order('nome', { ascending: true })
      ]);

      if (distritosRes.error) throw distritosRes.error;
      if (sedesRes.error) throw sedesRes.error;

      setDistritos(distritosRes.data || []);
      setSedes(sedesRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newDistrito.nome.trim() || !newDistrito.sede_regional_id) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('distritos')
        .insert([{
          nome: newDistrito.nome.trim(),
          sede_regional_id: newDistrito.sede_regional_id
        }]);

      if (error) throw error;

      toast({
        title: "Distrito criado!",
        description: "Distrito cadastrado com sucesso.",
      });

      setNewDistrito({ nome: '', sede_regional_id: '' });
      setDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erro ao criar distrito",
        description: error.message,
        variant: "destructive",
      });
    }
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
        title: "Distrito excluído",
        description: "Distrito removido com sucesso.",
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

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Carregando...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          {distritos.length} distrito(s) cadastrado(s)
        </p>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Distrito
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Distrito</DialogTitle>
              <DialogDescription>
                Adicione um novo distrito ao sistema
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="distrito-nome">Nome do Distrito</Label>
                <Input
                  id="distrito-nome"
                  value={newDistrito.nome}
                  onChange={(e) => setNewDistrito({ ...newDistrito, nome: e.target.value })}
                  placeholder="Ex: Distrito Centro"
                />
              </div>
              <div>
                <Label htmlFor="distrito-sede">Sede Regional</Label>
                <Select
                  value={newDistrito.sede_regional_id}
                  onValueChange={(value) => setNewDistrito({ ...newDistrito, sede_regional_id: value })}
                >
                  <SelectTrigger id="distrito-sede">
                    <SelectValue placeholder="Selecione a sede" />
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
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreate}>Criar Distrito</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {distritos.length > 0 ? (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Sede Regional</TableHead>
                <TableHead>Data de Criação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {distritos.map((distrito) => (
                <TableRow key={distrito.id}>
                  <TableCell className="font-medium">{distrito.nome}</TableCell>
                  <TableCell>{distrito.sede_regional.nome}</TableCell>
                  <TableCell>
                    {new Date(distrito.created_at).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(distrito.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground border rounded-md">
          Nenhum distrito cadastrado
        </div>
      )}
    </div>
  );
};

export default DistritosTab;
