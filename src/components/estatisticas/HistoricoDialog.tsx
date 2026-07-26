import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { History, Loader2, FileText, Send, Clock, CheckCircle2, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface HistoricoDialogProps {
  igrejaId: string;
  onLoadStats: (stats: any) => void;
}

interface TimelineEvent {
  id: string;
  ano: number;
  status: string;
  created_at: string;
  updated_at: string;
  igreja_nome: string;
  criado_por_nome: string;
  stats: any;
}

export function HistoricoDialog({ igrejaId, onLoadStats }: HistoricoDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [historico, setHistorico] = useState<TimelineEvent[]>([]);

  useEffect(() => {
    if (open && igrejaId) {
      loadHistorico();
    }
  }, [open, igrejaId]);

  const loadHistorico = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("estatisticas")
        .select(`
          *,
          igrejas!inner(nome),
          profiles!estatisticas_criado_por_fkey(nome)
        `)
        .eq("igreja_id", igrejaId)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      
      const events: TimelineEvent[] = (data || []).map(stat => ({
        id: stat.id,
        ano: stat.ano,
        status: stat.status,
        created_at: stat.created_at,
        updated_at: stat.updated_at,
        igreja_nome: stat.igrejas?.nome || '',
        criado_por_nome: stat.profiles?.nome || '',
        stats: stat
      }));
      
      setHistorico(events);
    } catch (error: any) {
      toast.error("Erro ao carregar histórico: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadStats = (stats: any) => {
    onLoadStats(stats);
    setOpen(false);
    toast.success("Dados carregados com sucesso");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'enviada':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'rascunho':
        return <Edit className="h-5 w-5 text-amber-500" />;
      default:
        return <FileText className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'enviada':
        return { label: 'Enviada', variant: 'default' as const, className: 'bg-green-500 hover:bg-green-600' };
      case 'rascunho':
        return { label: 'Rascunho', variant: 'secondary' as const, className: 'bg-amber-500 hover:bg-amber-600 text-white' };
      default:
        return { label: status, variant: 'outline' as const, className: '' };
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={!igrejaId}>
          <History className="mr-2 h-4 w-4" />
          Ver Histórico
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Histórico de Estatísticas
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : historico.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Nenhuma estatística encontrada para esta igreja</p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
            
            <div className="space-y-6">
              {historico.map((event, index) => {
                const statusInfo = getStatusLabel(event.status);
                const isFirst = index === 0;
                
                return (
                  <div key={event.id} className="relative flex gap-4">
                    {/* Timeline dot */}
                    <div className={cn(
                      "relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-4 bg-background",
                      event.status === 'enviada' ? "border-green-500" : "border-amber-500"
                    )}>
                      {getStatusIcon(event.status)}
                    </div>
                    
                    {/* Content card */}
                    <div className={cn(
                      "flex-1 rounded-lg border p-4 transition-all hover:shadow-md",
                      isFirst && "ring-2 ring-primary/20"
                    )}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="font-bold">
                              {event.ano}
                            </Badge>
                            <Badge className={statusInfo.className}>
                              {event.status === 'enviada' ? (
                                <Send className="mr-1 h-3 w-3" />
                              ) : (
                                <Edit className="mr-1 h-3 w-3" />
                              )}
                              {statusInfo.label}
                            </Badge>
                            {isFirst && (
                              <Badge variant="secondary" className="text-xs">
                                Mais recente
                              </Badge>
                            )}
                          </div>
                          
                          <p className="text-sm font-medium text-foreground">
                            {event.igreja_nome}
                          </p>
                          
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Atualizado: {formatDate(event.updated_at)}
                            </span>
                            {event.criado_por_nome && (
                              <span>
                                Por: {event.criado_por_nome}
                              </span>
                            )}
                          </div>
                          
                          {event.status === 'enviada' && (
                            <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Estatísticas enviadas com sucesso
                            </p>
                          )}
                        </div>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleLoadStats(event.stats)}
                          className="shrink-0"
                        >
                          Carregar
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
