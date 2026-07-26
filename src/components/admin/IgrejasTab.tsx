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

interface Igreja {
  id: string;
  nome: string;
  distrito_id: string;
  clerigo_responsavel_id: string | null;
  created_at: string;
  distritos: {
    nome: string;
  };
  profiles: {
    nome: string;
  } | null;
}

interface Distrito {
  id: string;
  nome: string;
}

interface Clerigo {
  id: string;
  nome: string;
}

const IgrejasTab = () => {
  const [igrejas, setIgrejas] = useState<Igreja[]>([]);
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const [clerigos, setClerigos] = useState<Clerigo[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newIgreja, setNewIgreja] = useState({
    nome: '',
    distrito_id: '',
    clerigo_responsavel_id: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [igrejasRes, distritosRes, clerigosRes] = await Promise.all([
        supabase
          .from('igrejas')
          .select('*, distritos(nome), profiles(nome)')
          .order('nome', { ascending: true }),
        supabase
          .from('distritos')
          .select('*')
          .order('nome', { ascending: true }),
        supabase
          .from('profiles')
          .select('id, nome')
          .order('nome', { ascending: true })
      ]);

      if (igrejasRes.error) throw igrejasRes.error;
      if (distritosRes.error) throw distritosRes.error;
      if (clerigosRes.error) throw clerigosRes.error;

      setIgrejas(igrejasRes.data || []);
      setDistritos(distritosRes.data || []);
      setClerigos(clerigosRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newIgreja.nome.trim() || !newIgreja.distrito_id) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha pelo menos nome e distrito",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('igrejas')
        .insert([{
          nome: newIgreja.nome.trim(),
          distrito_id: newIgreja.distrito_id,
          clerigo_responsavel_id: newIgreja.clerigo_responsavel_id || null
        }]);

      if (error) throw error;

      toast({
        title: "Igreja criada!",
        description: "Igreja cadastrada com sucesso.",
      });

      setNewIgreja({ nome: '', distrito_id: '', clerigo_responsavel_id: '' });
      setDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erro ao criar igreja",
        description: error.message,
        variant: "destructive",
      });
    }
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
        title: "Igreja excluída",
        description: "Igreja removida com sucesso.",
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

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Carregando...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          {igrejas.length} igreja(s) cadastrada(s)
        </p>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nova Igreja
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Igreja</DialogTitle>
              <DialogDescription>
                Adicione uma nova igreja ao sistema
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="igreja-nome">Nome da Igreja</Label>
                <Input
                  id="igreja-nome"
                  value={newIgreja.nome}
                  onChange={(e) => setNewIgreja({ ...newIgreja, nome: e.target.value })}
                  placeholder="Ex: Igreja Central"
                />
              </div>
              <div>
                <Label htmlFor="igreja-distrito">Distrito</Label>
                <Select
                  value={newIgreja.distrito_id}
                  onValueChange={(value) => setNewIgreja({ ...newIgreja, distrito_id: value })}
                >
                  <SelectTrigger id="igreja-distrito">
                    <SelectValue placeholder="Selecione o distrito" />
                  </SelectTrigger>
                  <SelectContent>
                    {distritos.map((distrito) => (
                      <SelectItem key={distrito.id} value={distrito.id}>
                        {distrito.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="igreja-clerigo">Clérigo Responsável (Opcional)</Label>
                <Select
                  value={newIgreja.clerigo_responsavel_id}
                  onValueChange={(value) => setNewIgreja({ ...newIgreja, clerigo_responsavel_id: value })}
                >
                  <SelectTrigger id="igreja-clerigo">
                    <SelectValue placeholder="Selecione o clérigo" />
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
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreate}>Criar Igreja</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {igrejas.length > 0 ? (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Distrito</TableHead>
                <TableHead>Clérigo Responsável</TableHead>
                <TableHead>Data de Criação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {igrejas.map((igreja) => (
                <TableRow key={igreja.id}>
                  <TableCell className="font-medium">{igreja.nome}</TableCell>
                  <TableCell>{igreja.distritos.nome}</TableCell>
                  <TableCell>{igreja.profiles?.nome || '-'}</TableCell>
                  <TableCell>
                    {new Date(igreja.created_at).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(igreja.id)}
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
          Nenhuma igreja cadastrada
        </div>
      )}
    </div>
  );
};

export default IgrejasTab;
