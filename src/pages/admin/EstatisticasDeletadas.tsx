import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminNav } from "@/components/AdminNav";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, RotateCcw, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useAuth } from "@/contexts/AuthContext";
import { Json } from "@/integrations/supabase/types";

interface EstatisticaDeletada {
  id: string;
  estatistica_id: string;
  igreja_id: string;
  igreja_nome: string | null;
  ano: number;
  status: string;
  criado_por: string | null;
  criado_por_nome: string | null;
  deletado_por: string | null;
  deletado_por_nome: string | null;
  deletado_em: string;
  dados_completos: Json;
}

export default function EstatisticasDeletadas() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [registros, setRegistros] = useState<EstatisticaDeletada[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<string>("todos");
  const [detalhesAberto, setDetalhesAberto] = useState<EstatisticaDeletada | null>(null);
  const [restaurando, setRestaurando] = useState<string | null>(null);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  useEffect(() => {
    fetchRegistros();
  }, [selectedYear]);

  const fetchRegistros = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("estatisticas_deletadas")
        .select("*")
        .order("deletado_em", { ascending: false });

      if (selectedYear !== "todos") {
        query = query.eq("ano", parseInt(selectedYear));
      }

      const { data, error } = await query;
      if (error) throw error;
      setRegistros((data as EstatisticaDeletada[]) || []);
    } catch (error: any) {
      toast.error("Erro ao carregar registros: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const restaurarEstatistica = async (registro: EstatisticaDeletada) => {
    setRestaurando(registro.id);
    try {
      const dados = registro.dados_completos as Record<string, any>;

      // Verificar se já existe estatística para esta igreja/ano
      const { data: existente } = await supabase
        .from("estatisticas")
        .select("id")
        .eq("igreja_id", registro.igreja_id)
        .eq("ano", registro.ano)
        .maybeSingle();

      if (existente) {
        toast.error(`Já existe uma estatística para esta igreja no ano ${registro.ano}. Exclua-a primeiro antes de restaurar.`);
        return;
      }

      const { error } = await supabase.from("estatisticas").insert({
        igreja_id: registro.igreja_id,
        ano: registro.ano,
        criado_por: dados.criado_por || user?.id,
        status: dados.status || "enviada",
        identificacao: dados.identificacao || {},
        desligados: dados.desligados || {},
        resumo: dados.resumo || {},
        ministerio_leigo: dados.ministerio_leigo || {},
        nao_professos: dados.nao_professos || {},
        oficios: dados.oficios || {},
        sociedades: dados.sociedades || {},
        escola_dominical: dados.escola_dominical || {},
        acao_social: dados.acao_social || {},
        material_ensino: dados.material_ensino || {},
        ministerios: dados.ministerios || {},
        expansao: dados.expansao || {},
        publicacoes: dados.publicacoes || {},
        propriedades: dados.propriedades || {},
        projetos_sociais: dados.projetos_sociais || {},
        projeto_educacional: dados.projeto_educacional || {},
      });

      if (error) throw error;

      // Remover do log de deletadas
      await supabase.from("estatisticas_deletadas").delete().eq("id", registro.id);

      toast.success(`Estatística de ${registro.igreja_nome} (${registro.ano}) restaurada com sucesso!`);
      fetchRegistros();
    } catch (error: any) {
      toast.error("Erro ao restaurar: " + error.message);
    } finally {
      setRestaurando(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="container mx-auto px-4 pt-20 pb-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Trash2 className="h-5 w-5 text-destructive" />
                    Estatísticas Deletadas
                  </CardTitle>
                  <CardDescription>
                    Visualize e restaure estatísticas que foram excluídas
                  </CardDescription>
                </div>
              </div>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Ano" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  {years.map((y) => (
                    <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center text-muted-foreground py-8">Carregando...</p>
            ) : registros.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Nenhuma estatística deletada encontrada.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Igreja</TableHead>
                      <TableHead>Ano</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Criado por</TableHead>
                      <TableHead>Deletado por</TableHead>
                      <TableHead>Data exclusão</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {registros.map((reg) => (
                      <TableRow key={reg.id}>
                        <TableCell className="font-medium">{reg.igreja_nome || "—"}</TableCell>
                        <TableCell>{reg.ano}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            reg.status === "enviada" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                          }`}>
                            {reg.status}
                          </span>
                        </TableCell>
                        <TableCell>{reg.criado_por_nome || "—"}</TableCell>
                        <TableCell>{reg.deletado_por_nome || "—"}</TableCell>
                        <TableCell>
                          {format(new Date(reg.deletado_em), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Ver detalhes"
                              onClick={() => setDetalhesAberto(reg)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Restaurar"
                                  disabled={restaurando === reg.id}
                                >
                                  <RotateCcw className="h-4 w-4 text-primary" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Restaurar estatística?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Deseja restaurar a estatística de <strong>{reg.igreja_nome}</strong> do ano <strong>{reg.ano}</strong>?
                                    Os dados originais serão reinseridos no sistema.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => restaurarEstatistica(reg)}>
                                    Restaurar
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dialog de detalhes */}
        <Dialog open={!!detalhesAberto} onOpenChange={() => setDetalhesAberto(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detalhes da Estatística Deletada</DialogTitle>
              <DialogDescription>
                {detalhesAberto?.igreja_nome} — Ano {detalhesAberto?.ano}
              </DialogDescription>
            </DialogHeader>
            {detalhesAberto && (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div><strong>Igreja:</strong> {detalhesAberto.igreja_nome}</div>
                  <div><strong>Ano:</strong> {detalhesAberto.ano}</div>
                  <div><strong>Status:</strong> {detalhesAberto.status}</div>
                  <div><strong>Criado por:</strong> {detalhesAberto.criado_por_nome || "—"}</div>
                  <div><strong>Deletado por:</strong> {detalhesAberto.deletado_por_nome || "—"}</div>
                  <div><strong>Data:</strong> {format(new Date(detalhesAberto.deletado_em), "dd/MM/yyyy HH:mm", { locale: ptBR })}</div>
                </div>
                <div>
                  <strong>Dados completos (JSON):</strong>
                  <pre className="mt-1 p-3 bg-muted rounded-md text-xs overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(detalhesAberto.dados_completos, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
