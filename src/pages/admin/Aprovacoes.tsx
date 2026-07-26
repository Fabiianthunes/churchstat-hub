import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ComboboxIgreja } from '@/components/ui/combobox-igreja';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Check, X, ArrowLeft } from 'lucide-react';
import { AdminNav } from '@/components/AdminNav';

interface CadastroRequest {
  id: string;
  nome: string;
  email: string;
  senha_hash: string;
  status: string;
  created_at: string;
}

interface Igreja {
  id: string;
  nome: string;
}

const Aprovacoes = () => {
  const { userRole, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [requests, setRequests] = useState<CadastroRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<CadastroRequest | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"admin" | "clerigo">("clerigo");
  const [selectedIgreja, setSelectedIgreja] = useState<string>("");
  const [igrejas, setIgrejas] = useState<Igreja[]>([]);

  useEffect(() => {
    if (!loading && userRole !== 'admin') {
      navigate('/');
    }
  }, [userRole, loading, navigate]);

  useEffect(() => {
    if (userRole === 'admin') {
      fetchRequests();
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

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('cadastro_requests')
        .select('*')
        .eq('status', 'pendente')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast({
        title: "Erro ao carregar solicitações",
        description: "Tente novamente mais tarde",
        variant: "destructive",
      });
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleApprove = (request: CadastroRequest) => {
    setSelectedRequest(request);
    setSelectedRole("clerigo");
    setSelectedIgreja("");
    setIsDialogOpen(true);
  };

  const confirmApprove = async () => {
    if (!selectedRequest) return;
    
    if (selectedRole === "clerigo" && !selectedIgreja) {
      toast({
        title: "Erro",
        description: "Selecione uma igreja para o clérigo",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.functions.invoke('approve-registration', {
        body: { 
          requestId: selectedRequest.id, 
          approved: true,
          role: selectedRole,
          igrejaId: selectedRole === "clerigo" ? selectedIgreja : null
        }
      });

      if (error) throw error;

      const tipoUsuario = selectedRole === "admin" ? "Administrador" : "Clérigo";
      toast({
        title: "Cadastro aprovado!",
        description: `${tipoUsuario} ${selectedRequest.nome} foi cadastrado com sucesso.`,
      });

      fetchRequests();
      setIsDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Erro ao aprovar cadastro",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('cadastro_requests')
        .update({ 
          status: 'rejeitado',
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Cadastro rejeitado",
        description: "Solicitação foi rejeitada.",
      });

      fetchRequests();
    } catch (error: any) {
      toast({
        title: "Erro ao rejeitar cadastro",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading || loadingRequests) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <AdminNav />
      <header className="border-b bg-card shadow-card" style={{ marginTop: '3.5rem' }}>
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Aprovação de Cadastros</h2>
          <p className="text-muted-foreground">Gerencie solicitações de novos usuários</p>
        </div>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Solicitações Pendentes</CardTitle>
            <CardDescription>
              {requests.length === 0 
                ? 'Não há solicitações pendentes' 
                : `${requests.length} solicitação(ões) aguardando aprovação`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {requests.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map((request) => (
                      <TableRow key={request.id}>
                        <TableCell className="font-medium">{request.nome}</TableCell>
                        <TableCell>{request.email}</TableCell>
                        <TableCell>
                          {new Date(request.created_at).toLocaleDateString('pt-BR')}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">Pendente</Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleApprove(request)}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Aprovar
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(request.id)}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Rejeitar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                Nenhuma solicitação pendente no momento
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Aprovar Cadastro</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p>Aprovar o cadastro de <strong>{selectedRequest?.nome}</strong>?</p>
              
              <div className="space-y-2">
                <Label htmlFor="role">Tipo de Usuário *</Label>
                <Select value={selectedRole} onValueChange={(value: "admin" | "clerigo") => setSelectedRole(value)}>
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
                  <Label htmlFor="igreja">Selecione a Igreja *</Label>
                  <ComboboxIgreja
                    id="igreja"
                    igrejas={igrejas}
                    value={selectedIgreja}
                    onValueChange={setSelectedIgreja}
                    placeholder="Pesquisar e selecionar igreja..."
                  />
                  <p className="text-sm text-muted-foreground">
                    O clérigo será vinculado a esta igreja
                  </p>
                </div>
              )}

              {selectedRole === "admin" && (
                <p className="text-sm text-muted-foreground">
                  O administrador terá acesso total ao sistema sem vínculo a uma igreja específica.
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={confirmApprove}>
                Aprovar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default Aprovacoes;
