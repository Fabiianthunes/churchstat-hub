import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Pencil } from 'lucide-react';

interface Sede {
  id: string;
  nome: string;
  created_at: string;
}

const SedesTab = () => {
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newSedeName, setNewSedeName] = useState('');
  const [editingSede, setEditingSede] = useState<Sede | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchSedes();
  }, []);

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
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!newSedeName.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Digite o nome da sede regional",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingSede) {
        const { error } = await supabase
          .from('sede_regional')
          .update({ nome: newSedeName.trim() })
          .eq('id', editingSede.id);

        if (error) throw error;

        toast({
          title: "Sede atualizada!",
          description: "Sede regional atualizada com sucesso.",
        });
      } else {
        const { error } = await supabase
          .from('sede_regional')
          .insert([{ nome: newSedeName.trim() }]);

        if (error) throw error;

        toast({
          title: "Sede criada!",
          description: "Sede regional cadastrada com sucesso.",
        });
      }

      setNewSedeName('');
      setEditingSede(null);
      setDialogOpen(false);
      fetchSedes();
    } catch (error: any) {
      toast({
        title: editingSede ? "Erro ao atualizar sede" : "Erro ao criar sede",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleEdit = (sede: Sede) => {
    setEditingSede(sede);
    setNewSedeName(sede.nome);
    setDialogOpen(true);
  };

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setNewSedeName('');
      setEditingSede(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta sede?')) return;

    try {
      const { error } = await supabase
        .from('sede_regional')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sede excluída",
        description: "Sede regional removida com sucesso.",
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

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Carregando...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          {sedes.length} sede(s) cadastrada(s)
        </p>
        <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nova Sede Regional
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingSede ? 'Editar Sede Regional' : 'Criar Sede Regional'}</DialogTitle>
              <DialogDescription>
                {editingSede ? 'Atualize as informações da sede regional' : 'Adicione uma nova sede regional ao sistema'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="sede-nome">Nome da Sede Regional</Label>
                <Input
                  id="sede-nome"
                  value={newSedeName}
                  onChange={(e) => setNewSedeName(e.target.value)}
                  placeholder="Ex: Sede Regional Sul"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => handleDialogClose(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit}>
                {editingSede ? 'Atualizar Sede' : 'Criar Sede'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {sedes.length > 0 ? (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Data de Criação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sedes.map((sede) => (
                <TableRow key={sede.id}>
                  <TableCell className="font-medium">{sede.nome}</TableCell>
                  <TableCell>
                    {new Date(sede.created_at).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(sede)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(sede.id)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground border rounded-md">
          Nenhuma sede regional cadastrada
        </div>
      )}
    </div>
  );
};

export default SedesTab;
