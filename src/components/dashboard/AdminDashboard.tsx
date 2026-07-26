import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Users, Building2, MapPin, TrendingUp, ChevronRight, FileCheck, FileClock, FileWarning, CheckCircle2, Clock, Download, Church, LayoutDashboard, ListTree, BarChart3, FileText, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { StatusCardsSection, RecentStatistic, PendingChurch } from "./StatusCardsSection";
import { YearlyComparisonChart } from "./YearlyComparisonChart";
import { exportAdminDashboardToPDF } from "@/lib/pdfAdminReport";
import { exportAdminDashboardToExcel } from "@/lib/excelAdminReport";
interface ConsolidatedStats {
  totalSedes: number;
  totalDistritos: number;
  totalIgrejas: number;
  totalMembros: number;
  totalEntradas: number;
  totalSaidas: number;
  saldoTotal: number;
  estatisticasEsperadas: number;
  estatisticasEnviadas: number;
  estatisticasPendentes: number;
  sedesData: Array<{
    nome: string;
    igrejas: number;
    membros: number;
    entradas: number;
    saidas: number;
  }>;
  distritosData: Array<{
    nome: string;
    sedeId: string;
    sede: string;
    igrejas: number;
    igrejasTotal: number;
    membros: number;
    entradas: number;
    saidas: number;
    igrejasLista: Array<{
      nome: string;
      membros: number;
      entradas: number;
      saidas: number;
      status: string;
    }>;
  }>;
  topIgrejas: Array<{
    nome: string;
    distrito: string;
    membros: number;
  }>;
}

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export function AdminDashboard() {
  const [stats, setStats] = useState<ConsolidatedStats | null>(null);
  const [recentStats, setRecentStats] = useState<RecentStatistic[]>([]);
  const [pendingChurches, setPendingChurches] = useState<PendingChurch[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedSede, setSelectedSede] = useState<string>("todas");
  const [selectedDistrito, setSelectedDistrito] = useState<string>("todos");
  const [availableSedes, setAvailableSedes] = useState<Array<{id: string, nome: string}>>([]);
  const [availableDistritos, setAvailableDistritos] = useState<Array<{id: string, nome: string}>>([]);
  const [statusFilter, setStatusFilter] = useState<"todas" | "enviada" | "rascunho" | "pendente">("todas");
  const [activeTab, setActiveTab] = useState("overview");
  const [expandedDistrito, setExpandedDistrito] = useState<string | null>(null);

  useEffect(() => {
    fetchConsolidatedStats();
    fetchRecentStatistics();
    fetchPendingChurches();
    fetchSedes();
  }, [selectedYear]);

  useEffect(() => {
    if (selectedSede !== "todas") {
      fetchDistritos(selectedSede);
    } else {
      setAvailableDistritos([]);
      setSelectedDistrito("todos");
    }
  }, [selectedSede]);

  useEffect(() => {
    fetchRecentStatistics();
    fetchPendingChurches();
  }, [selectedSede, selectedDistrito, statusFilter]);

  const deleteStatistic = async (id: string) => {
    try {
      const { error } = await supabase
        .from("estatisticas")
        .delete()
        .eq("id", id);
      
      if (error) throw error;
      
      toast.success("Estatística excluída com sucesso!");
      fetchRecentStatistics();
      fetchConsolidatedStats();
    } catch (error: any) {
      console.error("Erro ao excluir estatística:", error);
      toast.error("Erro ao excluir estatística: " + error.message);
    }
  };

  const fetchConsolidatedStats = async () => {
    try {
      setLoading(true);

      // Buscar todas as sedes
      const { data: sedes, error: sedesError } = await supabase
        .from("sede_regional")
        .select("id, nome");

      if (sedesError) throw sedesError;

      // Buscar todos os distritos com suas sedes
      const { data: distritos, error: distritosError } = await supabase
        .from("distritos")
        .select("id, nome, sede_regional_id, sede_regional(nome)");

      if (distritosError) throw distritosError;

      // Buscar todas as igrejas com seus distritos
      const { data: igrejas, error: igrejasError } = await supabase
        .from("igrejas")
        .select("id, nome, distrito_id, distritos(nome, sede_regional_id, sede_regional(nome))");

      if (igrejasError) throw igrejasError;

      // Buscar todas as estatísticas do ano selecionado
      const { data: estatisticas, error: estatisticasError } = await supabase
        .from("estatisticas")
        .select("igreja_id, identificacao, desligados, resumo, status")
        .eq("ano", selectedYear);

      if (estatisticasError) throw estatisticasError;

      // Contar estatísticas por status
      const estatisticasEnviadas = estatisticas?.filter(e => e.status === "enviada").length || 0;
      const estatisticasPendentes = estatisticas?.filter(e => e.status === "rascunho").length || 0;
      const estatisticasEsperadas = igrejas?.length || 0;

      // Processar dados por sede
      const sedesMap = new Map();
      sedes?.forEach(sede => {
        sedesMap.set(sede.id, {
          nome: sede.nome,
          igrejas: 0,
          membros: 0,
          entradas: 0,
          saidas: 0
        });
      });

      // Processar dados por distrito - com lista de igrejas
      const distritosMap = new Map();
      distritos?.forEach(distrito => {
        // Contar total de igrejas cadastradas no distrito
        const igrejasNoDistrito = igrejas?.filter(i => i.distrito_id === distrito.id).length || 0;
        
        distritosMap.set(distrito.id, {
          nome: distrito.nome,
          sedeId: distrito.sede_regional_id,
          sede: (distrito.sede_regional as any)?.nome || "N/A",
          igrejas: 0, // Com estatística
          igrejasTotal: igrejasNoDistrito, // Total cadastradas
          membros: 0,
          entradas: 0,
          saidas: 0,
          igrejasLista: [] as Array<{
            nome: string;
            membros: number;
            entradas: number;
            saidas: number;
            status: string;
          }>
        });
      });

      // Array para top igrejas
      const igrejasStats: Array<{ nome: string; distrito: string; membros: number }> = [];

      // Processar estatísticas
      let totalMembros = 0;
      let totalEntradas = 0;
      let totalSaidas = 0;

      // Processar estatísticas enviadas E rascunhos para os cálculos
      const estatisticasParaProcessar = estatisticas?.filter(e => e.status === "enviada" || e.status === "rascunho") || [];
      
      estatisticasParaProcessar?.forEach(stat => {
        const igreja = igrejas?.find(i => i.id === stat.igreja_id);
        if (!igreja) return;

        const identificacao = stat.identificacao as any;
        const desligados = stat.desligados as any;
        const resumo = stat.resumo as any;

        // Campo 3.5 - Total Final (recalculado a partir dos dados fonte)
        const ajusteHomens = Number(resumo?.ajuste?.homens) || 0;
        const ajusteMulheres = Number(resumo?.ajuste?.mulheres) || 0;
        const tAnoAntH = Number(identificacao?.totalAnoAnterior?.homens) || 0;
        const tAnoAntM = Number(identificacao?.totalAnoAnterior?.mulheres) || 0;
        const recTotH = Number(identificacao?.recebidos?.total?.homens) || 0;
        const recTotM = Number(identificacao?.recebidos?.total?.mulheres) || 0;
        const desTotH = Number(desligados?.total?.homens) || 0;
        const desTotM = Number(desligados?.total?.mulheres) || 0;
        const maH = tAnoAntH + recTotH - desTotH;
        const maM = tAnoAntM + recTotM - desTotM;
        const membrosAtuais = (maH + ajusteHomens) + (maM + ajusteMulheres);
        
        const entradas = 
          (identificacao?.recebidos?.total?.homens || 0) +
          (identificacao?.recebidos?.total?.mulheres || 0);

        const saidas = 
          (desligados?.total?.homens || 0) +
          (desligados?.total?.mulheres || 0);

        totalMembros += membrosAtuais;
        totalEntradas += entradas;
        totalSaidas += saidas;

        // Atualizar dados da sede
        const distritoData = (igreja.distritos as any);
        const sedeId = distritoData?.sede_regional_id;
        if (sedeId && sedesMap.has(sedeId)) {
          const sede = sedesMap.get(sedeId);
          sede.igrejas += 1;
          sede.membros += membrosAtuais;
          sede.entradas += entradas;
          sede.saidas += saidas;
        }

        // Atualizar dados do distrito - incluindo lista de igrejas
        if (distritoData && distritosMap.has(igreja.distrito_id)) {
          const distrito = distritosMap.get(igreja.distrito_id);
          distrito.igrejas += 1;
          distrito.membros += membrosAtuais;
          distrito.entradas += entradas;
          distrito.saidas += saidas;
          distrito.igrejasLista.push({
            nome: igreja.nome,
            membros: membrosAtuais,
            entradas,
            saidas,
            status: stat.status
          });
        }

        // Adicionar à lista de igrejas
        igrejasStats.push({
          nome: igreja.nome,
          distrito: distritoData?.nome || "N/A",
          membros: membrosAtuais
        });
      });

      // Top 10 igrejas por membros
      const topIgrejas = igrejasStats
        .sort((a, b) => b.membros - a.membros)
        .slice(0, 10);

      setStats({
        totalSedes: sedes?.length || 0,
        totalDistritos: distritos?.length || 0,
        totalIgrejas: igrejas?.length || 0,
        totalMembros,
        totalEntradas,
        totalSaidas,
        saldoTotal: totalEntradas - totalSaidas,
        estatisticasEsperadas,
        estatisticasEnviadas,
        estatisticasPendentes,
        sedesData: Array.from(sedesMap.values()),
        distritosData: Array.from(distritosMap.values()).sort((a, b) => b.membros - a.membros),
        topIgrejas
      });
    } catch (error) {
      console.error("Erro ao buscar estatísticas consolidadas:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSedes = async () => {
    try {
      const { data: sedes, error } = await supabase
        .from("sede_regional")
        .select("id, nome")
        .order("nome");
      
      if (error) throw error;
      setAvailableSedes(sedes || []);
    } catch (error) {
      console.error("Erro ao buscar sedes:", error);
    }
  };

  const fetchDistritos = async (sedeNome: string) => {
    try {
      // Buscar o ID da sede pelo nome
      const sede = availableSedes.find(s => s.nome === sedeNome);
      if (!sede) return;

      const { data: distritos, error } = await supabase
        .from("distritos")
        .select("id, nome")
        .eq("sede_regional_id", sede.id)
        .order("nome");
      
      if (error) throw error;
      setAvailableDistritos(distritos || []);
      setSelectedDistrito("todos");
    } catch (error) {
      console.error("Erro ao buscar distritos:", error);
    }
  };

  const fetchRecentStatistics = async () => {
    try {
      let query = supabase
        .from("estatisticas")
        .select(`
          id,
          status,
          created_at,
          updated_at,
          igreja_id,
          igrejas (
            nome,
            distrito_id,
            distritos (
              id,
              nome,
              sede_regional_id,
              sede_regional (nome)
            )
          )
        `)
        .eq("ano", selectedYear);

      // Aplicar filtro de status
      if (statusFilter !== "todas") {
        query = query.eq("status", statusFilter);
      }

      // Aplicar filtro de sede se selecionada
      if (selectedSede !== "todas") {
        const sede = availableSedes.find(s => s.nome === selectedSede);
        if (sede) {
          const { data: distritosDaSede } = await supabase
            .from("distritos")
            .select("id")
            .eq("sede_regional_id", sede.id);
          
          const distritosIds = distritosDaSede?.map(d => d.id) || [];
          if (distritosIds.length > 0) {
            // Buscar igrejas desses distritos
            const { data: igrejasDosDistritos } = await supabase
              .from("igrejas")
              .select("id")
              .in("distrito_id", distritosIds);
            
            const igrejasIds = igrejasDosDistritos?.map(i => i.id) || [];
            if (igrejasIds.length > 0) {
              query = query.in("igreja_id", igrejasIds);
            }
          }
        }
      }

      // Aplicar filtro de distrito se selecionado
      if (selectedDistrito !== "todos") {
        const distrito = availableDistritos.find(d => d.nome === selectedDistrito);
        if (distrito) {
          const { data: igrejasDoDistrito } = await supabase
            .from("igrejas")
            .select("id")
            .eq("distrito_id", distrito.id);
          
          const igrejasIds = igrejasDoDistrito?.map(i => i.id) || [];
          if (igrejasIds.length > 0) {
            query = query.in("igreja_id", igrejasIds);
          }
        }
      }

      const { data: estatisticas, error } = await query
        .order("updated_at", { ascending: false });

      if (error) throw error;

      const formattedStats: RecentStatistic[] = estatisticas?.map(stat => {
        const igreja = stat.igrejas as any;
        const distrito = igreja?.distritos as any;
        const sede = distrito?.sede_regional as any;
        
        return {
          id: stat.id,
          igreja: igreja?.nome || "N/A",
          distrito: distrito?.nome || "N/A",
          sedeRegional: sede?.nome || "N/A",
          status: stat.status,
          created_at: stat.created_at,
          updated_at: stat.updated_at
        };
      }) || [];

      setRecentStats(formattedStats);
    } catch (error) {
      console.error("Erro ao buscar estatísticas recentes:", error);
    }
  };

  const fetchPendingChurches = async () => {
    try {
      // Buscar todas as igrejas com seus dados hierárquicos
      const { data: igrejas, error: igrejasError } = await supabase
        .from("igrejas")
        .select(`
          id,
          nome,
          distrito_id,
          distritos (
            id,
            nome,
            sede_regional_id,
            sede_regional (nome)
          )
        `);

      if (igrejasError) throw igrejasError;

      // Buscar todas as estatísticas do ano para obter os IDs das igrejas que já têm estatísticas
      const { data: estatisticas, error: estatisticasError } = await supabase
        .from("estatisticas")
        .select("igreja_id")
        .eq("ano", selectedYear);

      if (estatisticasError) throw estatisticasError;

      // IDs das igrejas que já têm estatísticas
      const igrejasComEstatisticas = new Set(estatisticas?.map(e => e.igreja_id) || []);

      // Filtrar igrejas que NÃO têm estatísticas
      let igrejasPendentes = igrejas?.filter(i => !igrejasComEstatisticas.has(i.id)) || [];

      // Aplicar filtro de sede
      if (selectedSede !== "todas") {
        igrejasPendentes = igrejasPendentes.filter(i => {
          const distrito = i.distritos as any;
          const sede = distrito?.sede_regional as any;
          return sede?.nome === selectedSede;
        });
      }

      // Aplicar filtro de distrito
      if (selectedDistrito !== "todos") {
        const distritoSelecionado = availableDistritos.find(d => d.nome === selectedDistrito);
        if (distritoSelecionado) {
          igrejasPendentes = igrejasPendentes.filter(i => i.distrito_id === distritoSelecionado.id);
        }
      }

      // Formatar para o componente
      const formattedPending: PendingChurch[] = igrejasPendentes.map(igreja => {
        const distrito = igreja.distritos as any;
        const sede = distrito?.sede_regional as any;
        
        return {
          id: igreja.id,
          nome: igreja.nome,
          distrito: distrito?.nome || "N/A",
          sedeRegional: sede?.nome || "N/A"
        };
      });

      // Ordenar por nome
      formattedPending.sort((a, b) => a.nome.localeCompare(b.nome));

      setPendingChurches(formattedPending);
    } catch (error) {
      console.error("Erro ao buscar igrejas pendentes:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-muted-foreground">Carregando dados consolidados...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-muted-foreground">Nenhum dado disponível</div>
      </div>
    );
  }

  const filteredDistritosData = selectedSede === "todas" 
    ? stats?.distritosData || []
    : stats?.distritosData.filter(d => d.sede === stats.sedesData.find(s => s.nome === selectedSede)?.nome) || [];

  const exportFullPDF = async () => {
    try {
      toast.info("Gerando relatório PDF completo...");
      
      // Buscar todas as estatísticas completas do ano selecionado
      const { data: estatisticas, error } = await supabase
        .from("estatisticas")
        .select(`
          *,
          igrejas!inner(
            nome,
            distrito_id,
            distritos!inner(
              nome,
              sede_regional_id,
              sede_regional!inner(nome)
            )
          )
        `)
        .eq("ano", selectedYear)
        .in("status", ["enviada", "rascunho"]);

      if (error) throw error;

      // Filtrar por sede/distrito se selecionado
      let filteredStats = estatisticas || [];
      
      if (selectedSede !== "todas") {
        filteredStats = filteredStats.filter((stat: any) => 
          stat.igrejas.distritos.sede_regional.nome === selectedSede
        );
      }
      
      if (selectedDistrito !== "todos") {
        const distritoSelecionado = availableDistritos.find(d => d.id === selectedDistrito);
        if (distritoSelecionado) {
          filteredStats = filteredStats.filter((stat: any) => 
            stat.igrejas.distritos.nome === distritoSelecionado.nome
          );
        }
      }

      // Mapear para o formato esperado
      const estatisticasCompletas = filteredStats.map((stat: any) => ({
        igreja: stat.igrejas.nome,
        distrito: stat.igrejas.distritos.nome,
        sede: stat.igrejas.distritos.sede_regional.nome,
        status: stat.status,
        identificacao: stat.identificacao,
        resumo: stat.resumo,
        desligados: stat.desligados,
        ministerioLeigo: stat.ministerio_leigo,
        naoProfessos: stat.nao_professos,
        oficios: stat.oficios,
        sociedades: stat.sociedades,
        escolaDominical: stat.escola_dominical,
        acaoSocial: stat.acao_social,
        projetosSociais: stat.projetos_sociais,
        projetoEducacional: stat.projeto_educacional,
        ministerios: stat.ministerios,
        expansao: stat.expansao,
        publicacoes: stat.publicacoes,
        materialEnsino: stat.material_ensino,
        propriedades: stat.propriedades,
      }));

      // Filtrar stats consolidados também
      let filteredConsolidatedStats = { ...stats };
      
      if (selectedSede !== "todas" || selectedDistrito !== "todos") {
        // Recalcular totais baseado nos filtros
        let filteredDistritosForStats = stats.distritosData;
        
        if (selectedSede !== "todas") {
          filteredDistritosForStats = filteredDistritosForStats.filter(d => d.sede === selectedSede);
        }
        
        if (selectedDistrito !== "todos") {
          const distritoSelecionado = availableDistritos.find(d => d.id === selectedDistrito);
          if (distritoSelecionado) {
            filteredDistritosForStats = filteredDistritosForStats.filter(d => d.nome === distritoSelecionado.nome);
          }
        }
        
        const totalMembros = filteredDistritosForStats.reduce((acc, d) => acc + d.membros, 0);
        const totalEntradas = filteredDistritosForStats.reduce((acc, d) => acc + d.entradas, 0);
        const totalSaidas = filteredDistritosForStats.reduce((acc, d) => acc + d.saidas, 0);
        
        filteredConsolidatedStats = {
          ...stats,
          distritosData: filteredDistritosForStats,
          totalMembros,
          totalEntradas,
          totalSaidas,
          saldoTotal: totalEntradas - totalSaidas,
          totalDistritos: filteredDistritosForStats.length,
          totalIgrejas: filteredDistritosForStats.reduce((acc, d) => acc + d.igrejasTotal, 0),
        };
      }

      exportAdminDashboardToPDF(
        filteredConsolidatedStats,
        estatisticasCompletas,
        selectedYear,
        selectedSede !== "todas" ? selectedSede : undefined,
        selectedDistrito !== "todos" ? availableDistritos.find(d => d.id === selectedDistrito)?.nome : undefined
      );
      
      toast.success("Relatório PDF gerado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar PDF:", error);
      toast.error("Erro ao gerar relatório PDF");
    }
  };

  const exportFullExcel = async () => {
    try {
      toast.info("Gerando relatório Excel completo...");
      
      // Buscar todas as estatísticas completas do ano selecionado
      const { data: estatisticas, error } = await supabase
        .from("estatisticas")
        .select(`
          *,
          igrejas!inner(
            nome,
            distrito_id,
            distritos!inner(
              nome,
              sede_regional_id,
              sede_regional!inner(nome)
            )
          )
        `)
        .eq("ano", selectedYear)
        .in("status", ["enviada", "rascunho"]);

      if (error) throw error;

      // Filtrar por sede/distrito se selecionado
      let filteredStats = estatisticas || [];
      
      if (selectedSede !== "todas") {
        filteredStats = filteredStats.filter((stat: any) => 
          stat.igrejas.distritos.sede_regional.nome === selectedSede
        );
      }
      
      if (selectedDistrito !== "todos") {
        const distritoSelecionado = availableDistritos.find(d => d.id === selectedDistrito);
        if (distritoSelecionado) {
          filteredStats = filteredStats.filter((stat: any) => 
            stat.igrejas.distritos.nome === distritoSelecionado.nome
          );
        }
      }

      // Mapear para o formato esperado
      const estatisticasCompletas = filteredStats.map((stat: any) => ({
        igreja: stat.igrejas.nome,
        distrito: stat.igrejas.distritos.nome,
        sede: stat.igrejas.distritos.sede_regional.nome,
        status: stat.status,
        identificacao: stat.identificacao,
        resumo: stat.resumo,
        desligados: stat.desligados,
        ministerioLeigo: stat.ministerio_leigo,
        naoProfessos: stat.nao_professos,
        oficios: stat.oficios,
        sociedades: stat.sociedades,
        escolaDominical: stat.escola_dominical,
        acaoSocial: stat.acao_social,
        projetosSociais: stat.projetos_sociais,
        projetoEducacional: stat.projeto_educacional,
        ministerios: stat.ministerios,
        expansao: stat.expansao,
        publicacoes: stat.publicacoes,
        materialEnsino: stat.material_ensino,
        propriedades: stat.propriedades,
      }));

      // Filtrar stats consolidados também
      let filteredConsolidatedStats = { ...stats };
      
      if (selectedSede !== "todas" || selectedDistrito !== "todos") {
        // Recalcular totais baseado nos filtros
        let filteredDistritosForStats = stats!.distritosData;
        
        if (selectedSede !== "todas") {
          filteredDistritosForStats = filteredDistritosForStats.filter(d => d.sede === selectedSede);
        }
        
        if (selectedDistrito !== "todos") {
          const distritoSelecionado = availableDistritos.find(d => d.id === selectedDistrito);
          if (distritoSelecionado) {
            filteredDistritosForStats = filteredDistritosForStats.filter(d => d.nome === distritoSelecionado.nome);
          }
        }
        
        const totalMembros = filteredDistritosForStats.reduce((acc, d) => acc + d.membros, 0);
        const totalEntradas = filteredDistritosForStats.reduce((acc, d) => acc + d.entradas, 0);
        const totalSaidas = filteredDistritosForStats.reduce((acc, d) => acc + d.saidas, 0);
        
        filteredConsolidatedStats = {
          ...stats!,
          distritosData: filteredDistritosForStats,
          totalMembros,
          totalEntradas,
          totalSaidas,
          saldoTotal: totalEntradas - totalSaidas,
          totalDistritos: filteredDistritosForStats.length,
          totalIgrejas: filteredDistritosForStats.reduce((acc, d) => acc + d.igrejasTotal, 0),
        };
      }

      exportAdminDashboardToExcel(
        filteredConsolidatedStats as any,
        estatisticasCompletas,
        selectedYear,
        selectedSede !== "todas" ? selectedSede : undefined,
        selectedDistrito !== "todos" ? availableDistritos.find(d => d.id === selectedDistrito)?.nome : undefined
      );
      
      toast.success("Relatório Excel gerado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar Excel:", error);
      toast.error("Erro ao gerar relatório Excel");
    }
  };

  const exportDistritosCompleto = async () => {
    try {
      const { data: estatisticas, error } = await supabase
        .from("estatisticas")
        .select(`
          *,
          igrejas!inner(
            nome,
            distrito_id,
            distritos!inner(
              nome,
              sede_regional_id,
              sede_regional!inner(nome)
            )
          )
        `)
        .eq("ano", selectedYear)
        .in("status", ["enviada", "rascunho"]);

      if (error) throw error;

      const getValue = (obj: any, path: string, defaultValue: number = 0): number => {
        try {
          const value = path.split('.').reduce((acc, key) => acc?.[key], obj);
          return Number(value) || defaultValue;
        } catch {
          return defaultValue;
        }
      };

      // Agrupar por distrito
      const distritoMap = new Map();
      
      estatisticas?.forEach((stat: any) => {
        const distritoNome = stat.igrejas.distritos.nome;
        const sedeNome = stat.igrejas.distritos.sede_regional.nome;
        
        if (!distritoMap.has(distritoNome)) {
          distritoMap.set(distritoNome, {
            distrito: distritoNome,
            sede: sedeNome,
            totalIgrejas: 0,
            // Resumo
            membrosRol: 0,
            membrosComungantes: 0,
            membrosProfessos: 0,
            recebidosProfissaoHomens: 0,
            recebidosProfissaoMulheres: 0,
            recebidosProfissaoTotal: 0,
            recebidosConfirmacaoHomens: 0,
            recebidosConfirmacaoMulheres: 0,
            recebidosConfirmacaoTotal: 0,
            recebidosAssuncaoHomens: 0,
            recebidosAssuncaoMulheres: 0,
            recebidosAssuncaoTotal: 0,
            recebidosReadmissaoConcilioHomens: 0,
            recebidosReadmissaoConcilioMulheres: 0,
            recebidosReadmissaoConcilioTotal: 0,
            recebidosReadmissaoSuperiorHomens: 0,
            recebidosReadmissaoSuperiorMulheres: 0,
            recebidosReadmissaoSuperiorTotal: 0,
            recebidosTransferenciaHomens: 0,
            recebidosTransferenciaMulheres: 0,
            recebidosTransferenciaTotal: 0,
            recebidosTotalHomens: 0,
            recebidosTotalMulheres: 0,
            recebidosTotalTotal: 0,
            // Desligados
            desligadosSolicitacaoHomens: 0,
            desligadosSolicitacaoMulheres: 0,
            desligadosSolicitacaoTotal: 0,
            desligadosAbdicacaoHomens: 0,
            desligadosAbdicacaoMulheres: 0,
            desligadosAbdicacaoTotal: 0,
            desligadosDecisaoClamHomens: 0,
            desligadosDecisaoClamMulheres: 0,
            desligadosDecisaoClamTotal: 0,
            desligadosJulgamentoHomens: 0,
            desligadosJulgamentoMulheres: 0,
            desligadosJulgamentoTotal: 0,
            desligadosMorteHomens: 0,
            desligadosMorteMulheres: 0,
            desligadosMorteTotal: 0,
            desligadosTransferenciaHomens: 0,
            desligadosTransferenciaMulheres: 0,
            desligadosTransferenciaTotal: 0,
            desligadosTotalHomens: 0,
            desligadosTotalMulheres: 0,
            desligadosTotalTotal: 0,
            // Não Professos
            naoProfessosCriancasHomens: 0,
            naoProfessosCriancasMulheres: 0,
            naoProfessosCriancasTotal: 0,
            naoProfessosJuvenisHomens: 0,
            naoProfessosJuvenisMulheres: 0,
            naoProfessosJuvenisTotal: 0,
            naoProfessosTotalHomens: 0,
            naoProfessosTotalMulheres: 0,
            naoProfessosTotal: 0,
            // Ministério Leigo
            evangelistas2025Homens: 0,
            evangelistas2025Mulheres: 0,
            evangelistas2025Total: 0,
            evangelistasAnterioresHomens: 0,
            evangelistasAnterioresMulheres: 0,
            evangelistasAnterioresTotal: 0,
            pastoresAcademicosHomens: 0,
            pastoresAcademicosMulheres: 0,
            pastoresAcademicosTotal: 0,
            estudantesTeologiaHomens: 0,
            estudantesTeologiaMulheres: 0,
            estudantesTeologiaTotal: 0,
            missionariosHomens: 0,
            missionariosMulheres: 0,
            missionariosTotal: 0,
            ordemPresbiteralHomens: 0,
            ordemPresbiteralMulheres: 0,
            ordemPresbiteralTotal: 0,
            ministerioLeigoTotalHomens: 0,
            ministerioLeigoTotalMulheres: 0,
            ministerioLeigoTotal: 0,
            // Ofícios
            batismosHomens: 0,
            batismosMulheres: 0,
            batismosTotal: 0,
            funebresHomens: 0,
            funebresMulheres: 0,
            funebresTotal: 0,
            matrimoniais: 0,
            // Sociedades
            sociedadesFemininasQuantidade: 0,
            sociedadesFemininasParticipantes: 0,
            sociedadesMasculinasQuantidade: 0,
            sociedadesMasculinasParticipantes: 0,
            sociedadesJovensQuantidade: 0,
            sociedadesJovensParticipantes: 0,
            sociedadesInfantisQuantidade: 0,
            sociedadesInfantisParticipantes: 0,
            sociedadesTotalQuantidade: 0,
            sociedadesTotalParticipantes: 0,
            // Escola Dominical
            escolaDominicalClasses: 0,
            escolaDominicalAlunosHomens: 0,
            escolaDominicalAlunosMulheres: 0,
            escolaDominicalAlunosTotal: 0,
            escolaDominicalProfessoresHomens: 0,
            escolaDominicalProfessoresMulheres: 0,
            escolaDominicalProfessoresTotal: 0,
            // Ação Social
            acaoSocialFamiliasBeneficiadas: 0,
            acaoSocialPessoasAtendidas: 0,
            acaoSocialCestas: 0,
            // Projetos Sociais
            projetosSociaisQuantidade: 0,
            projetosSociaisBeneficiados: 0,
            // Projeto Educacional
            projetoEducacionalQuantidade: 0,
            projetoEducacionalBeneficiados: 0,
            // Ministérios
            ministerioMusicaQuantos: 0,
            ministerioMusicaPessoas: 0,
            ministerioLouvorQuantos: 0,
            ministerioLouvorPessoas: 0,
            ministerioIntercessaoQuantos: 0,
            ministerioIntercessaoPessoas: 0,
            ministerioEnsinoQuantos: 0,
            ministerioEnsinoPessoas: 0,
            ministerioEvangelismoQuantos: 0,
            ministerioEvangelismoPessoas: 0,
            ministerioCriancasQuantos: 0,
            ministerioCriancasPessoas: 0,
            ministerioJovensQuantos: 0,
            ministerioJovensPessoas: 0,
            ministerioCasaisQuantos: 0,
            ministerioCasaisPessoas: 0,
            ministerioMulheresQuantos: 0,
            ministerioMulheresPessoas: 0,
            ministerioHomensQuantos: 0,
            ministerioHomensPessoas: 0,
            ministerioComunicacaoQuantos: 0,
            ministerioComunicacaoPessoas: 0,
            ministerioRecepcaoQuantos: 0,
            ministerioRecepcaoPessoas: 0,
            // Expansão
            pontosMissionarios: 0,
            congregacoes: 0,
            gruposEstudoBiblico: 0,
            // Publicações
            publicacoesExpositores: 0,
            publicacoesMetodistasEmMarcha: 0,
            publicacoesVozMissionaria: 0,
            publicacoesOutras: 0,
            // Material de Ensino
            materialEnsinoAdultos: 0,
            materialEnsinoJovens: 0,
            materialEnsinoAdolescentes: 0,
            materialEnsinoCriancas: 0,
            // Propriedades
            temploProprio: 0,
            temploAlugado: 0,
            temploCedido: 0,
            temploTotal: 0,
            casaPastoralProprio: 0,
            casaPastoralAlugado: 0,
            casaPastoralCedido: 0,
            casaPastoralTotal: 0,
            salaoReunioeProprio: 0,
            salaoReunioeAlugado: 0,
            salaoReunioeCedido: 0,
            salaoReunioeTotal: 0,
            terrenosProprio: 0,
            terrenosAlugado: 0,
            terrenosCedido: 0,
            terrenosTotal: 0,
            acampamentosProprio: 0,
            acampamentosAlugado: 0,
            acampamentosCedido: 0,
            acampamentosTotal: 0,
            edificiosEducacionaisProprio: 0,
            edificiosEducacionaisAlugado: 0,
            edificiosEducacionaisCedido: 0,
            edificiosEducacionaisTotal: 0
          });
        }
        
        const distrito = distritoMap.get(distritoNome);
        distrito.totalIgrejas++;
        
        // Identificacao (Total ano anterior)
        distrito.membrosRol += getValue(stat, 'identificacao.totalAnoAnterior.total');
        
        // Resumo - Recalcular membros comungantes
        const mcH = getValue(stat, 'identificacao.totalAnoAnterior.homens') + getValue(stat, 'identificacao.recebidos.total.homens') - getValue(stat, 'desligados.total.homens') + getValue(stat, 'resumo.ajuste.homens');
        const mcM = getValue(stat, 'identificacao.totalAnoAnterior.mulheres') + getValue(stat, 'identificacao.recebidos.total.mulheres') - getValue(stat, 'desligados.total.mulheres') + getValue(stat, 'resumo.ajuste.mulheres');
        distrito.membrosComungantes += mcH + mcM;
        distrito.membrosProfessos += getValue(stat, 'resumo.membrosAberto');
        
        // Recebidos (de identificacao, não resumo)
        distrito.recebidosProfissaoHomens += getValue(stat, 'identificacao.recebidos.profissaoFe.homens');
        distrito.recebidosProfissaoMulheres += getValue(stat, 'identificacao.recebidos.profissaoFe.mulheres');
        distrito.recebidosProfissaoTotal += getValue(stat, 'identificacao.recebidos.profissaoFe.total');
        distrito.recebidosConfirmacaoHomens += getValue(stat, 'identificacao.recebidos.confirmacaoPacto.homens');
        distrito.recebidosConfirmacaoMulheres += getValue(stat, 'identificacao.recebidos.confirmacaoPacto.mulheres');
        distrito.recebidosConfirmacaoTotal += getValue(stat, 'identificacao.recebidos.confirmacaoPacto.total');
        distrito.recebidosAssuncaoHomens += getValue(stat, 'identificacao.recebidos.assuncaoVotos.homens');
        distrito.recebidosAssuncaoMulheres += getValue(stat, 'identificacao.recebidos.assuncaoVotos.mulheres');
        distrito.recebidosAssuncaoTotal += getValue(stat, 'identificacao.recebidos.assuncaoVotos.total');
        distrito.recebidosReadmissaoConcilioHomens += getValue(stat, 'identificacao.recebidos.readmissaoConcilio.homens');
        distrito.recebidosReadmissaoConcilioMulheres += getValue(stat, 'identificacao.recebidos.readmissaoConcilio.mulheres');
        distrito.recebidosReadmissaoConcilioTotal += getValue(stat, 'identificacao.recebidos.readmissaoConcilio.total');
        distrito.recebidosReadmissaoSuperiorHomens += getValue(stat, 'identificacao.recebidos.readmissaoSuperior.homens');
        distrito.recebidosReadmissaoSuperiorMulheres += getValue(stat, 'identificacao.recebidos.readmissaoSuperior.mulheres');
        distrito.recebidosReadmissaoSuperiorTotal += getValue(stat, 'identificacao.recebidos.readmissaoSuperior.total');
        distrito.recebidosTransferenciaHomens += getValue(stat, 'identificacao.recebidos.transferencia.homens');
        distrito.recebidosTransferenciaMulheres += getValue(stat, 'identificacao.recebidos.transferencia.mulheres');
        distrito.recebidosTransferenciaTotal += getValue(stat, 'identificacao.recebidos.transferencia.total');
        distrito.recebidosTotalHomens += getValue(stat, 'identificacao.recebidos.total.homens');
        distrito.recebidosTotalMulheres += getValue(stat, 'identificacao.recebidos.total.mulheres');
        distrito.recebidosTotalTotal += getValue(stat, 'identificacao.recebidos.total.total');
        
        // Desligados
        distrito.desligadosSolicitacaoHomens += getValue(stat, 'desligados.solicitacao.homens');
        distrito.desligadosSolicitacaoMulheres += getValue(stat, 'desligados.solicitacao.mulheres');
        distrito.desligadosSolicitacaoTotal += getValue(stat, 'desligados.solicitacao.total');
        distrito.desligadosAbdicacaoHomens += getValue(stat, 'desligados.abdicacao.homens');
        distrito.desligadosAbdicacaoMulheres += getValue(stat, 'desligados.abdicacao.mulheres');
        distrito.desligadosAbdicacaoTotal += getValue(stat, 'desligados.abdicacao.total');
        distrito.desligadosDecisaoClamHomens += getValue(stat, 'desligados.decisaoClam.homens');
        distrito.desligadosDecisaoClamMulheres += getValue(stat, 'desligados.decisaoClam.mulheres');
        distrito.desligadosDecisaoClamTotal += getValue(stat, 'desligados.decisaoClam.total');
        distrito.desligadosJulgamentoHomens += getValue(stat, 'desligados.julgamento.homens');
        distrito.desligadosJulgamentoMulheres += getValue(stat, 'desligados.julgamento.mulheres');
        distrito.desligadosJulgamentoTotal += getValue(stat, 'desligados.julgamento.total');
        distrito.desligadosMorteHomens += getValue(stat, 'desligados.morte.homens');
        distrito.desligadosMorteMulheres += getValue(stat, 'desligados.morte.mulheres');
        distrito.desligadosMorteTotal += getValue(stat, 'desligados.morte.total');
        distrito.desligadosTransferenciaHomens += getValue(stat, 'desligados.transferencia.homens');
        distrito.desligadosTransferenciaMulheres += getValue(stat, 'desligados.transferencia.mulheres');
        distrito.desligadosTransferenciaTotal += getValue(stat, 'desligados.transferencia.total');
        distrito.desligadosTotalHomens += getValue(stat, 'desligados.total.homens');
        distrito.desligadosTotalMulheres += getValue(stat, 'desligados.total.mulheres');
        distrito.desligadosTotalTotal += getValue(stat, 'desligados.total.total');
        
        // Não Professos
        distrito.naoProfessosCriancasHomens += getValue(stat, 'naoProfessos.criancas.homens');
        distrito.naoProfessosCriancasMulheres += getValue(stat, 'naoProfessos.criancas.mulheres');
        distrito.naoProfessosCriancasTotal += getValue(stat, 'naoProfessos.criancas.total');
        distrito.naoProfessosJuvenisHomens += getValue(stat, 'naoProfessos.juvenisAdultos.homens');
        distrito.naoProfessosJuvenisMulheres += getValue(stat, 'naoProfessos.juvenisAdultos.mulheres');
        distrito.naoProfessosJuvenisTotal += getValue(stat, 'naoProfessos.juvenisAdultos.total');
        distrito.naoProfessosTotalHomens += getValue(stat, 'naoProfessos.total.homens');
        distrito.naoProfessosTotalMulheres += getValue(stat, 'naoProfessos.total.mulheres');
        distrito.naoProfessosTotal += getValue(stat, 'naoProfessos.total.total');
        
        // Ministério Leigo
        distrito.evangelistas2025Homens += getValue(stat, 'ministerioLeigo.evangelistas2025.homens');
        distrito.evangelistas2025Mulheres += getValue(stat, 'ministerioLeigo.evangelistas2025.mulheres');
        distrito.evangelistas2025Total += getValue(stat, 'ministerioLeigo.evangelistas2025.total');
        distrito.evangelistasAnterioresHomens += getValue(stat, 'ministerioLeigo.evangelistasAnteriores.homens');
        distrito.evangelistasAnterioresMulheres += getValue(stat, 'ministerioLeigo.evangelistasAnteriores.mulheres');
        distrito.evangelistasAnterioresTotal += getValue(stat, 'ministerioLeigo.evangelistasAnteriores.total');
        distrito.pastoresAcademicosHomens += getValue(stat, 'ministerioLeigo.pastoresAcademicos.homens');
        distrito.pastoresAcademicosMulheres += getValue(stat, 'ministerioLeigo.pastoresAcademicos.mulheres');
        distrito.pastoresAcademicosTotal += getValue(stat, 'ministerioLeigo.pastoresAcademicos.total');
        distrito.estudantesTeologiaHomens += getValue(stat, 'ministerioLeigo.estudantesTeologia.homens');
        distrito.estudantesTeologiaMulheres += getValue(stat, 'ministerioLeigo.estudantesTeologia.mulheres');
        distrito.estudantesTeologiaTotal += getValue(stat, 'ministerioLeigo.estudantesTeologia.total');
        distrito.missionariosHomens += getValue(stat, 'ministerioLeigo.missionarios.homens');
        distrito.missionariosMulheres += getValue(stat, 'ministerioLeigo.missionarios.mulheres');
        distrito.missionariosTotal += getValue(stat, 'ministerioLeigo.missionarios.total');
        distrito.ordemPresbiteralHomens += getValue(stat, 'ministerioLeigo.ordemPresbiteral.homens');
        distrito.ordemPresbiteralMulheres += getValue(stat, 'ministerioLeigo.ordemPresbiteral.mulheres');
        distrito.ordemPresbiteralTotal += getValue(stat, 'ministerioLeigo.ordemPresbiteral.total');
        distrito.ministerioLeigoTotalHomens += getValue(stat, 'ministerioLeigo.total.homens');
        distrito.ministerioLeigoTotalMulheres += getValue(stat, 'ministerioLeigo.total.mulheres');
        distrito.ministerioLeigoTotal += getValue(stat, 'ministerioLeigo.total.total');
        
        // Ofícios
        distrito.batismosHomens += getValue(stat, 'oficios.batismos.homens');
        distrito.batismosMulheres += getValue(stat, 'oficios.batismos.mulheres');
        distrito.batismosTotal += getValue(stat, 'oficios.batismos.total');
        distrito.funebresHomens += getValue(stat, 'oficios.funebres.homens');
        distrito.funebresMulheres += getValue(stat, 'oficios.funebres.mulheres');
        distrito.funebresTotal += getValue(stat, 'oficios.funebres.total');
        distrito.matrimoniais += getValue(stat, 'oficios.matrimoniais');
        
        // Sociedades
        distrito.sociedadesFemininasQuantidade += getValue(stat, 'sociedades.femininas.quantidade');
        distrito.sociedadesFemininasParticipantes += getValue(stat, 'sociedades.femininas.participantes');
        distrito.sociedadesMasculinasQuantidade += getValue(stat, 'sociedades.masculinas.quantidade');
        distrito.sociedadesMasculinasParticipantes += getValue(stat, 'sociedades.masculinas.participantes');
        distrito.sociedadesJovensQuantidade += getValue(stat, 'sociedades.jovens.quantidade');
        distrito.sociedadesJovensParticipantes += getValue(stat, 'sociedades.jovens.participantes');
        distrito.sociedadesInfantisQuantidade += getValue(stat, 'sociedades.infantis.quantidade');
        distrito.sociedadesInfantisParticipantes += getValue(stat, 'sociedades.infantis.participantes');
        distrito.sociedadesTotalQuantidade += getValue(stat, 'sociedades.total.quantidade');
        distrito.sociedadesTotalParticipantes += getValue(stat, 'sociedades.total.participantes');
        
        // Escola Dominical
        distrito.escolaDominicalClasses += getValue(stat, 'escolaDominical.classes');
        distrito.escolaDominicalAlunosHomens += getValue(stat, 'escolaDominical.alunos.homens');
        distrito.escolaDominicalAlunosMulheres += getValue(stat, 'escolaDominical.alunos.mulheres');
        distrito.escolaDominicalAlunosTotal += getValue(stat, 'escolaDominical.alunos.total');
        distrito.escolaDominicalProfessoresHomens += getValue(stat, 'escolaDominical.professores.homens');
        distrito.escolaDominicalProfessoresMulheres += getValue(stat, 'escolaDominical.professores.mulheres');
        distrito.escolaDominicalProfessoresTotal += getValue(stat, 'escolaDominical.professores.total');
        
        // Ação Social
        distrito.acaoSocialFamiliasBeneficiadas += getValue(stat, 'acaoSocial.familiasBeneficiadas');
        distrito.acaoSocialPessoasAtendidas += getValue(stat, 'acaoSocial.pessoasAtendidas');
        distrito.acaoSocialCestas += getValue(stat, 'acaoSocial.cestasBasicas');
        
        // Projetos Sociais
        distrito.projetosSociaisQuantidade += getValue(stat, 'projetosSociais.quantidade');
        distrito.projetosSociaisBeneficiados += getValue(stat, 'projetosSociais.beneficiados');
        
        // Projeto Educacional
        distrito.projetoEducacionalQuantidade += getValue(stat, 'projetoEducacional.quantidade');
        distrito.projetoEducacionalBeneficiados += getValue(stat, 'projetoEducacional.beneficiados');
        
        // Ministérios
        distrito.ministerioMusicaQuantos += getValue(stat, 'ministerios.musica.quantos');
        distrito.ministerioMusicaPessoas += getValue(stat, 'ministerios.musica.pessoas');
        distrito.ministerioLouvorQuantos += getValue(stat, 'ministerios.louvor.quantos');
        distrito.ministerioLouvorPessoas += getValue(stat, 'ministerios.louvor.pessoas');
        distrito.ministerioIntercessaoQuantos += getValue(stat, 'ministerios.intercessao.quantos');
        distrito.ministerioIntercessaoPessoas += getValue(stat, 'ministerios.intercessao.pessoas');
        distrito.ministerioEnsinoQuantos += getValue(stat, 'ministerios.ensino.quantos');
        distrito.ministerioEnsinoPessoas += getValue(stat, 'ministerios.ensino.pessoas');
        distrito.ministerioEvangelismoQuantos += getValue(stat, 'ministerios.evangelismo.quantos');
        distrito.ministerioEvangelismoPessoas += getValue(stat, 'ministerios.evangelismo.pessoas');
        distrito.ministerioCriancasQuantos += getValue(stat, 'ministerios.criancas.quantos');
        distrito.ministerioCriancasPessoas += getValue(stat, 'ministerios.criancas.pessoas');
        distrito.ministerioJovensQuantos += getValue(stat, 'ministerios.jovens.quantos');
        distrito.ministerioJovensPessoas += getValue(stat, 'ministerios.jovens.pessoas');
        distrito.ministerioCasaisQuantos += getValue(stat, 'ministerios.casais.quantos');
        distrito.ministerioCasaisPessoas += getValue(stat, 'ministerios.casais.pessoas');
        distrito.ministerioMulheresQuantos += getValue(stat, 'ministerios.mulheres.quantos');
        distrito.ministerioMulheresPessoas += getValue(stat, 'ministerios.mulheres.pessoas');
        distrito.ministerioHomensQuantos += getValue(stat, 'ministerios.homens.quantos');
        distrito.ministerioHomensPessoas += getValue(stat, 'ministerios.homens.pessoas');
        distrito.ministerioComunicacaoQuantos += getValue(stat, 'ministerios.comunicacao.quantos');
        distrito.ministerioComunicacaoPessoas += getValue(stat, 'ministerios.comunicacao.pessoas');
        distrito.ministerioRecepcaoQuantos += getValue(stat, 'ministerios.recepcao.quantos');
        distrito.ministerioRecepcaoPessoas += getValue(stat, 'ministerios.recepcao.pessoas');
        
        // Expansão
        distrito.pontosMissionarios += getValue(stat, 'expansao.pontosMissionarios');
        distrito.congregacoes += getValue(stat, 'expansao.congregacoes');
        distrito.gruposEstudoBiblico += getValue(stat, 'expansao.gruposEstudoBiblico');
        
        // Publicações
        distrito.publicacoesExpositores += getValue(stat, 'publicacoes.expositores');
        distrito.publicacoesMetodistasEmMarcha += getValue(stat, 'publicacoes.metodistasEmMarcha');
        distrito.publicacoesVozMissionaria += getValue(stat, 'publicacoes.vozMissionaria');
        distrito.publicacoesOutras += getValue(stat, 'publicacoes.outras');
        
        // Material de Ensino
        distrito.materialEnsinoAdultos += getValue(stat, 'materialEnsino.adultos');
        distrito.materialEnsinoJovens += getValue(stat, 'materialEnsino.jovens');
        distrito.materialEnsinoAdolescentes += getValue(stat, 'materialEnsino.adolescentes');
        distrito.materialEnsinoCriancas += getValue(stat, 'materialEnsino.criancas');
        
        // Propriedades
        distrito.temploProprio += getValue(stat, 'propriedades.templo.proprio');
        distrito.temploAlugado += getValue(stat, 'propriedades.templo.alugado');
        distrito.temploCedido += getValue(stat, 'propriedades.templo.cedido');
        distrito.temploTotal += getValue(stat, 'propriedades.templo.total');
        distrito.casaPastoralProprio += getValue(stat, 'propriedades.casaPastoral.proprio');
        distrito.casaPastoralAlugado += getValue(stat, 'propriedades.casaPastoral.alugado');
        distrito.casaPastoralCedido += getValue(stat, 'propriedades.casaPastoral.cedido');
        distrito.casaPastoralTotal += getValue(stat, 'propriedades.casaPastoral.total');
        distrito.salaoReunioeProprio += getValue(stat, 'propriedades.salaoReunioes.proprio');
        distrito.salaoReunioeAlugado += getValue(stat, 'propriedades.salaoReunioes.alugado');
        distrito.salaoReunioeCedido += getValue(stat, 'propriedades.salaoReunioes.cedido');
        distrito.salaoReunioeTotal += getValue(stat, 'propriedades.salaoReunioes.total');
        distrito.terrenosProprio += getValue(stat, 'propriedades.terrenos.proprio');
        distrito.terrenosAlugado += getValue(stat, 'propriedades.terrenos.alugado');
        distrito.terrenosCedido += getValue(stat, 'propriedades.terrenos.cedido');
        distrito.terrenosTotal += getValue(stat, 'propriedades.terrenos.total');
        distrito.acampamentosProprio += getValue(stat, 'propriedades.acampamentos.proprio');
        distrito.acampamentosAlugado += getValue(stat, 'propriedades.acampamentos.alugado');
        distrito.acampamentosCedido += getValue(stat, 'propriedades.acampamentos.cedido');
        distrito.acampamentosTotal += getValue(stat, 'propriedades.acampamentos.total');
        distrito.edificiosEducacionaisProprio += getValue(stat, 'propriedades.edificiosEducacionais.proprio');
        distrito.edificiosEducacionaisAlugado += getValue(stat, 'propriedades.edificiosEducacionais.alugado');
        distrito.edificiosEducacionaisCedido += getValue(stat, 'propriedades.edificiosEducacionais.cedido');
        distrito.edificiosEducacionaisTotal += getValue(stat, 'propriedades.edificiosEducacionais.total');
      });

      const distritosData = Array.from(distritoMap.values());

      // Criar workbook
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(distritosData);
      XLSX.utils.book_append_sheet(wb, ws, "Distritos Consolidado");
      XLSX.writeFile(wb, `Distritos_Consolidado_${selectedYear}.xlsx`);
      
      toast.success("Relatório por distritos exportado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar:", error);
      toast.error("Erro ao exportar relatório");
    }
  };

  const exportTotalizadores = async () => {
    try {
      const { data: estatisticas, error } = await supabase
        .from("estatisticas")
        .select(`
          *,
          igrejas!inner(
            nome,
            distrito_id,
            distritos!inner(
              nome,
              sede_regional_id,
              sede_regional!inner(nome)
            )
          )
        `)
        .eq("ano", selectedYear)
        .in("status", ["enviada", "rascunho"]);

      if (error) throw error;

      const getValue = (obj: any, path: string, defaultValue: number = 0): number => {
        try {
          const value = path.split('.').reduce((acc, key) => acc?.[key], obj);
          return Number(value) || defaultValue;
        } catch {
          return defaultValue;
        }
      };

      // Calcular totalizadores
      const totalizadores = {
        ano: selectedYear,
        totalIgrejas: estatisticas?.length || 0,
        // Resumo
        totalMembrosRol: 0,
        totalMembrosComungantes: 0,
        totalMembrosProfessos: 0,
        totalRecebidosProfissao: 0,
        totalRecebidosAclamacao: 0,
        totalRecebidosJurisdição: 0,
        // Desligados
        totalDesligadosExclusao: 0,
        totalDesligadosTransferencia: 0,
        totalDesligadosEliminacao: 0,
        totalDesligadosFalecimento: 0,
        // Não Professos
        totalNaoProfessosCriancasHomens: 0,
        totalNaoProfessosCriancasMulheres: 0,
        totalNaoProfessosCriancasTotal: 0,
        totalNaoProfessosJuvenisHomens: 0,
        totalNaoProfessosJuvenisMulheres: 0,
        totalNaoProfessosJuvenisTotal: 0,
        totalNaoProfessosHomens: 0,
        totalNaoProfessosMulheres: 0,
        totalNaoProfessos: 0,
        // Ministério Leigo
        totalEvangelistas2025Homens: 0,
        totalEvangelistas2025Mulheres: 0,
        totalEvangelistas2025: 0,
        totalEvangelistasAnterioresHomens: 0,
        totalEvangelistasAnterioresMulheres: 0,
        totalEvangelistasAnteriores: 0,
        totalPastoresAcademicosHomens: 0,
        totalPastoresAcademicosMulheres: 0,
        totalPastoresAcademicos: 0,
        totalEstudantesTeologiaHomens: 0,
        totalEstudantesTeologiaMulheres: 0,
        totalEstudantesTeologia: 0,
        totalMissionariosHomens: 0,
        totalMissionariosMulheres: 0,
        totalMissionarios: 0,
        totalOrdemPresbyteralHomens: 0,
        totalOrdemPresbyteralMulheres: 0,
        totalOrdemPresbiteral: 0,
        // Ofícios
        totalBatismosHomens: 0,
        totalBatismosMulheres: 0,
        totalBatismos: 0,
        totalFunebresHomens: 0,
        totalFunebresMulheres: 0,
        totalFunebres: 0,
        totalMatrimoniais: 0,
        // Sociedades
        totalSociedadesFemininasQuantidade: 0,
        totalSociedadesFemininasParticipantes: 0,
        totalSociedadesMasculinasQuantidade: 0,
        totalSociedadesMasculinasParticipantes: 0,
        totalSociedadesJovensQuantidade: 0,
        totalSociedadesJovensParticipantes: 0,
        totalSociedadesInfantisQuantidade: 0,
        totalSociedadesInfantisParticipantes: 0,
        totalSociedadesQuantidade: 0,
        totalSociedadesParticipantes: 0,
        // Escola Dominical
        totalEscolaDominicalClasses: 0,
        totalEscolaDominicalAlunosHomens: 0,
        totalEscolaDominicalAlunosMulheres: 0,
        totalEscolaDominicalAlunos: 0,
        totalEscolaDominicalProfessoresHomens: 0,
        totalEscolaDominicalProfessoresMulheres: 0,
        totalEscolaDominicalProfessores: 0,
        // Ação Social
        totalAcaoSocialFamiliasBeneficiadas: 0,
        totalAcaoSocialPessoasAtendidas: 0,
        totalAcaoSocialCestas: 0,
        // Projetos Sociais
        totalProjetosSociaisQuantidade: 0,
        totalProjetosSociaisBeneficiados: 0,
        // Projeto Educacional
        totalProjetoEducacionalQuantidade: 0,
        totalProjetoEducacionalBeneficiados: 0,
        // Ministérios
        totalMinisterioMusicaQuantos: 0,
        totalMinisterioMusicaPessoas: 0,
        totalMinisterioLouvorQuantos: 0,
        totalMinisterioLouvorPessoas: 0,
        totalMinisterioIntercessaoQuantos: 0,
        totalMinisterioIntercessaoPessoas: 0,
        totalMinisterioEnsinoQuantos: 0,
        totalMinisterioEnsinoPessoas: 0,
        totalMinisterioEvangelismoQuantos: 0,
        totalMinisterioEvangelismoPessoas: 0,
        totalMinisterioCriancasQuantos: 0,
        totalMinisterioCriancasPessoas: 0,
        totalMinisterioJovensQuantos: 0,
        totalMinisterioJovensPessoas: 0,
        totalMinisterioCasaisQuantos: 0,
        totalMinisterioCasaisPessoas: 0,
        totalMinisterioMulheresQuantos: 0,
        totalMinisterioMulheresPessoas: 0,
        totalMinisterioHomensQuantos: 0,
        totalMinisterioHomensPessoas: 0,
        totalMinisterioComunicacaoQuantos: 0,
        totalMinisterioComunicacaoPessoas: 0,
        totalMinisterioRecepcaoQuantos: 0,
        totalMinisterioRecepcaoPessoas: 0,
        // Expansão
        totalPontosMissionarios: 0,
        totalCongregacoes: 0,
        totalGruposEstudoBiblico: 0,
        // Publicações
        totalPublicacoesExpositores: 0,
        totalPublicacoesMetodistasEmMarcha: 0,
        totalPublicacoesVozMissionaria: 0,
        totalPublicacoesOutras: 0,
        // Material de Ensino
        totalMaterialEnsinoAdultos: 0,
        totalMaterialEnsinoJovens: 0,
        totalMaterialEnsinoAdolescentes: 0,
        totalMaterialEnsinoCriancas: 0,
        // Propriedades
        totalTemplosPropriedade: 0,
        totalTemplosAluguel: 0,
        totalTemplosEmprestimo: 0,
        totalSalas: 0,
        totalCasasMinisteriais: 0,
        totalOutrosImoveis: 0,
        totalTerrenos: 0,
        totalAcampamentos: 0,
        totalEdificiosEducacionais: 0
      };

      estatisticas?.forEach((stat: any) => {
        // Identificacao e Resumo - Recalcular membros comungantes
        totalizadores.totalMembrosRol += getValue(stat, 'identificacao.totalAnoAnterior.total');
        const mcTotH = getValue(stat, 'identificacao.totalAnoAnterior.homens') + getValue(stat, 'identificacao.recebidos.total.homens') - getValue(stat, 'desligados.total.homens') + getValue(stat, 'resumo.ajuste.homens');
        const mcTotM = getValue(stat, 'identificacao.totalAnoAnterior.mulheres') + getValue(stat, 'identificacao.recebidos.total.mulheres') - getValue(stat, 'desligados.total.mulheres') + getValue(stat, 'resumo.ajuste.mulheres');
        totalizadores.totalMembrosComungantes += mcTotH + mcTotM;
        totalizadores.totalMembrosProfessos += getValue(stat, 'resumo.membrosAberto');
        totalizadores.totalRecebidosProfissao += getValue(stat, 'identificacao.recebidos.profissaoFe.total');
        totalizadores.totalRecebidosAclamacao += getValue(stat, 'identificacao.recebidos.confirmacaoPacto.total');
        totalizadores.totalRecebidosJurisdição += getValue(stat, 'identificacao.recebidos.assuncaoVotos.total');
        
        // Desligados
        totalizadores.totalDesligadosExclusao += getValue(stat, 'desligados.solicitacao.total');
        totalizadores.totalDesligadosTransferencia += getValue(stat, 'desligados.transferencia.total');
        totalizadores.totalDesligadosEliminacao += getValue(stat, 'desligados.abdicacao.total');
        totalizadores.totalDesligadosFalecimento += getValue(stat, 'desligados.morte.total');
        
        // Não Professos
        totalizadores.totalNaoProfessosCriancasHomens += getValue(stat, 'naoProfessos.criancas.homens');
        totalizadores.totalNaoProfessosCriancasMulheres += getValue(stat, 'naoProfessos.criancas.mulheres');
        totalizadores.totalNaoProfessosCriancasTotal += getValue(stat, 'naoProfessos.criancas.total');
        totalizadores.totalNaoProfessosJuvenisHomens += getValue(stat, 'naoProfessos.juvenisAdultos.homens');
        totalizadores.totalNaoProfessosJuvenisMulheres += getValue(stat, 'naoProfessos.juvenisAdultos.mulheres');
        totalizadores.totalNaoProfessosJuvenisTotal += getValue(stat, 'naoProfessos.juvenisAdultos.total');
        totalizadores.totalNaoProfessosHomens += getValue(stat, 'naoProfessos.total.homens');
        totalizadores.totalNaoProfessosMulheres += getValue(stat, 'naoProfessos.total.mulheres');
        totalizadores.totalNaoProfessos += getValue(stat, 'naoProfessos.total.total');
        
        // Ministério Leigo
        totalizadores.totalEvangelistas2025Homens += getValue(stat, 'ministerioLeigo.evangelistas2025.homens');
        totalizadores.totalEvangelistas2025Mulheres += getValue(stat, 'ministerioLeigo.evangelistas2025.mulheres');
        totalizadores.totalEvangelistas2025 += getValue(stat, 'ministerioLeigo.evangelistas2025.total');
        totalizadores.totalEvangelistasAnterioresHomens += getValue(stat, 'ministerioLeigo.evangelistasAnteriores.homens');
        totalizadores.totalEvangelistasAnterioresMulheres += getValue(stat, 'ministerioLeigo.evangelistasAnteriores.mulheres');
        totalizadores.totalEvangelistasAnteriores += getValue(stat, 'ministerioLeigo.evangelistasAnteriores.total');
        totalizadores.totalPastoresAcademicosHomens += getValue(stat, 'ministerioLeigo.pastoresAcademicos.homens');
        totalizadores.totalPastoresAcademicosMulheres += getValue(stat, 'ministerioLeigo.pastoresAcademicos.mulheres');
        totalizadores.totalPastoresAcademicos += getValue(stat, 'ministerioLeigo.pastoresAcademicos.total');
        totalizadores.totalEstudantesTeologiaHomens += getValue(stat, 'ministerioLeigo.estudantesTeologia.homens');
        totalizadores.totalEstudantesTeologiaMulheres += getValue(stat, 'ministerioLeigo.estudantesTeologia.mulheres');
        totalizadores.totalEstudantesTeologia += getValue(stat, 'ministerioLeigo.estudantesTeologia.total');
        totalizadores.totalMissionariosHomens += getValue(stat, 'ministerioLeigo.missionarios.homens');
        totalizadores.totalMissionariosMulheres += getValue(stat, 'ministerioLeigo.missionarios.mulheres');
        totalizadores.totalMissionarios += getValue(stat, 'ministerioLeigo.missionarios.total');
        
        // Ordem Presbiteral (estava faltando!)
        totalizadores.totalOrdemPresbyteralHomens += getValue(stat, 'desligados.ordemPresbiteral.homens');
        totalizadores.totalOrdemPresbyteralMulheres += getValue(stat, 'desligados.ordemPresbiteral.mulheres');
        totalizadores.totalOrdemPresbiteral += getValue(stat, 'desligados.ordemPresbiteral.total');
        
        // Ofícios
        totalizadores.totalBatismosHomens += getValue(stat, 'oficios.batismos.homens');
        totalizadores.totalBatismosMulheres += getValue(stat, 'oficios.batismos.mulheres');
        totalizadores.totalBatismos += getValue(stat, 'oficios.batismos.total');
        totalizadores.totalFunebresHomens += getValue(stat, 'oficios.funebres.homens');
        totalizadores.totalFunebresMulheres += getValue(stat, 'oficios.funebres.mulheres');
        totalizadores.totalFunebres += getValue(stat, 'oficios.funebres.total');
        totalizadores.totalMatrimoniais += getValue(stat, 'oficios.matrimoniais');
        
        // Sociedades
        totalizadores.totalSociedadesFemininasQuantidade += getValue(stat, 'sociedades.femininas.quantidade');
        totalizadores.totalSociedadesFemininasParticipantes += getValue(stat, 'sociedades.femininas.participantes');
        totalizadores.totalSociedadesMasculinasQuantidade += getValue(stat, 'sociedades.masculinas.quantidade');
        totalizadores.totalSociedadesMasculinasParticipantes += getValue(stat, 'sociedades.masculinas.participantes');
        totalizadores.totalSociedadesJovensQuantidade += getValue(stat, 'sociedades.jovens.quantidade');
        totalizadores.totalSociedadesJovensParticipantes += getValue(stat, 'sociedades.jovens.participantes');
        totalizadores.totalSociedadesInfantisQuantidade += getValue(stat, 'sociedades.infantis.quantidade');
        totalizadores.totalSociedadesInfantisParticipantes += getValue(stat, 'sociedades.infantis.participantes');
        totalizadores.totalSociedadesQuantidade += getValue(stat, 'sociedades.total.quantidade');
        totalizadores.totalSociedadesParticipantes += getValue(stat, 'sociedades.total.participantes');
        
        // Escola Dominical
        totalizadores.totalEscolaDominicalClasses += getValue(stat, 'escolaDominical.classes');
        totalizadores.totalEscolaDominicalAlunosHomens += getValue(stat, 'escolaDominical.alunos.homens');
        totalizadores.totalEscolaDominicalAlunosMulheres += getValue(stat, 'escolaDominical.alunos.mulheres');
        totalizadores.totalEscolaDominicalAlunos += getValue(stat, 'escolaDominical.alunos.total');
        totalizadores.totalEscolaDominicalProfessoresHomens += getValue(stat, 'escolaDominical.professores.homens');
        totalizadores.totalEscolaDominicalProfessoresMulheres += getValue(stat, 'escolaDominical.professores.mulheres');
        totalizadores.totalEscolaDominicalProfessores += getValue(stat, 'escolaDominical.professores.total');
        
        // Ação Social
        totalizadores.totalAcaoSocialFamiliasBeneficiadas += getValue(stat, 'acaoSocial.familiasBeneficiadas');
        totalizadores.totalAcaoSocialPessoasAtendidas += getValue(stat, 'acaoSocial.pessoasAtendidas');
        totalizadores.totalAcaoSocialCestas += getValue(stat, 'acaoSocial.cestasBasicas');
        
        // Projetos Sociais
        totalizadores.totalProjetosSociaisQuantidade += getValue(stat, 'projetosSociais.quantidade');
        totalizadores.totalProjetosSociaisBeneficiados += getValue(stat, 'projetosSociais.beneficiados');
        
        // Projeto Educacional
        totalizadores.totalProjetoEducacionalQuantidade += getValue(stat, 'projetoEducacional.quantidade');
        totalizadores.totalProjetoEducacionalBeneficiados += getValue(stat, 'projetoEducacional.beneficiados');
        
        // Ministérios
        totalizadores.totalMinisterioMusicaQuantos += getValue(stat, 'ministerios.musica.quantos');
        totalizadores.totalMinisterioMusicaPessoas += getValue(stat, 'ministerios.musica.pessoas');
        totalizadores.totalMinisterioLouvorQuantos += getValue(stat, 'ministerios.louvor.quantos');
        totalizadores.totalMinisterioLouvorPessoas += getValue(stat, 'ministerios.louvor.pessoas');
        totalizadores.totalMinisterioIntercessaoQuantos += getValue(stat, 'ministerios.intercessao.quantos');
        totalizadores.totalMinisterioIntercessaoPessoas += getValue(stat, 'ministerios.intercessao.pessoas');
        totalizadores.totalMinisterioEnsinoQuantos += getValue(stat, 'ministerios.ensino.quantos');
        totalizadores.totalMinisterioEnsinoPessoas += getValue(stat, 'ministerios.ensino.pessoas');
        totalizadores.totalMinisterioEvangelismoQuantos += getValue(stat, 'ministerios.evangelismo.quantos');
        totalizadores.totalMinisterioEvangelismoPessoas += getValue(stat, 'ministerios.evangelismo.pessoas');
        totalizadores.totalMinisterioCriancasQuantos += getValue(stat, 'ministerios.criancas.quantos');
        totalizadores.totalMinisterioCriancasPessoas += getValue(stat, 'ministerios.criancas.pessoas');
        totalizadores.totalMinisterioJovensQuantos += getValue(stat, 'ministerios.jovens.quantos');
        totalizadores.totalMinisterioJovensPessoas += getValue(stat, 'ministerios.jovens.pessoas');
        totalizadores.totalMinisterioCasaisQuantos += getValue(stat, 'ministerios.casais.quantos');
        totalizadores.totalMinisterioCasaisPessoas += getValue(stat, 'ministerios.casais.pessoas');
        totalizadores.totalMinisterioMulheresQuantos += getValue(stat, 'ministerios.mulheres.quantos');
        totalizadores.totalMinisterioMulheresPessoas += getValue(stat, 'ministerios.mulheres.pessoas');
        totalizadores.totalMinisterioHomensQuantos += getValue(stat, 'ministerios.homens.quantos');
        totalizadores.totalMinisterioHomensPessoas += getValue(stat, 'ministerios.homens.pessoas');
        totalizadores.totalMinisterioComunicacaoQuantos += getValue(stat, 'ministerios.comunicacao.quantos');
        totalizadores.totalMinisterioComunicacaoPessoas += getValue(stat, 'ministerios.comunicacao.pessoas');
        totalizadores.totalMinisterioRecepcaoQuantos += getValue(stat, 'ministerios.recepcao.quantos');
        totalizadores.totalMinisterioRecepcaoPessoas += getValue(stat, 'ministerios.recepcao.pessoas');
        
        // Expansão
        totalizadores.totalPontosMissionarios += getValue(stat, 'expansao.pontosMissionarios');
        totalizadores.totalCongregacoes += getValue(stat, 'expansao.congregacoes');
        totalizadores.totalGruposEstudoBiblico += getValue(stat, 'expansao.gruposEstudoBiblico');
        
        // Publicações
        totalizadores.totalPublicacoesExpositores += getValue(stat, 'publicacoes.expositores');
        totalizadores.totalPublicacoesMetodistasEmMarcha += getValue(stat, 'publicacoes.metodistasEmMarcha');
        totalizadores.totalPublicacoesVozMissionaria += getValue(stat, 'publicacoes.vozMissionaria');
        totalizadores.totalPublicacoesOutras += getValue(stat, 'publicacoes.outras');
        
        // Material de Ensino
        totalizadores.totalMaterialEnsinoAdultos += getValue(stat, 'materialEnsino.adultos');
        totalizadores.totalMaterialEnsinoJovens += getValue(stat, 'materialEnsino.jovens');
        totalizadores.totalMaterialEnsinoAdolescentes += getValue(stat, 'materialEnsino.adolescentes');
        totalizadores.totalMaterialEnsinoCriancas += getValue(stat, 'materialEnsino.criancas');
        
        // Propriedades (estrutura correta)
        totalizadores.totalTemplosPropriedade += getValue(stat, 'propriedades.templo.proprio');
        totalizadores.totalTemplosAluguel += getValue(stat, 'propriedades.templo.alugado');
        totalizadores.totalTemplosEmprestimo += getValue(stat, 'propriedades.templo.cedido');
        totalizadores.totalSalas += getValue(stat, 'propriedades.salaoReunioes.total');
        totalizadores.totalCasasMinisteriais += getValue(stat, 'propriedades.casaPastoral.total');
        totalizadores.totalOutrosImoveis += getValue(stat, 'propriedades.outras.total');
        totalizadores.totalTerrenos += getValue(stat, 'propriedades.terrenos.total');
        totalizadores.totalAcampamentos += getValue(stat, 'propriedades.acampamentos.total');
        totalizadores.totalEdificiosEducacionais += getValue(stat, 'propriedades.edificiosEducacionais.total');
      });

      // Criar workbook
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet([totalizadores]);
      XLSX.utils.book_append_sheet(wb, ws, "Totalizadores Gerais");
      XLSX.writeFile(wb, `Totalizadores_Gerais_${selectedYear}.xlsx`);
      
      toast.success("Relatório de totalizadores exportado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar:", error);
      toast.error("Erro ao exportar relatório");
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho com controles */}
      <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
        <div>
          <h2 className="text-3xl font-bold">Dashboard Administrativo</h2>
          <p className="text-muted-foreground">Visão consolidada dos dados estatísticos</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Ano" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button onClick={exportFullPDF} variant="default" size="default">
            <FileText className="h-4 w-4 mr-2" />
            Relatório PDF
          </Button>
          <Button onClick={exportFullExcel} variant="default" size="default">
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Relatório Excel
          </Button>
          <Button onClick={exportDistritosCompleto} variant="outline" size="default">
            <Download className="h-4 w-4 mr-2" />
            Exportar por Distritos
          </Button>
          <Button onClick={exportTotalizadores} variant="outline" size="default">
            <Download className="h-4 w-4 mr-2" />
            Exportar Totalizadores
          </Button>

          <Select value={selectedSede} onValueChange={setSelectedSede}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por Sede" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as Sedes</SelectItem>
              {stats?.sedesData.map(sede => (
                <SelectItem key={sede.nome} value={sede.nome}>{sede.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estatísticas Esperadas</CardTitle>
            <FileWarning className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.estatisticasEsperadas}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total de igrejas cadastradas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estatísticas Enviadas</CardTitle>
            <FileCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.estatisticasEnviadas}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.estatisticasEsperadas > 0 
                ? `${((stats.estatisticasEnviadas / stats.estatisticasEsperadas) * 100).toFixed(1)}% concluídas`
                : "0% concluídas"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estatísticas Pendentes</CardTitle>
            <FileClock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.estatisticasPendentes}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Em rascunho
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Membros</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalMembros.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Saldo: {stats.saldoTotal > 0 ? '+' : ''}{stats.saldoTotal}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Status dos Lançamentos */}
      <StatusCardsSection
        recentStats={recentStats}
        pendingChurches={pendingChurches}
        selectedYear={selectedYear}
        selectedSede={selectedSede}
        selectedDistrito={selectedDistrito}
        statusFilter={statusFilter}
        availableSedes={availableSedes}
        availableDistritos={availableDistritos}
        onSedeChange={setSelectedSede}
        onDistritoChange={setSelectedDistrito}
        onStatusFilterChange={setStatusFilter}
        onDeleteStatistic={deleteStatistic}
        totalEsperadas={stats.estatisticasEsperadas}
      />

      {/* Movimento de Membros */}
      <Card>
        <CardHeader>
          <CardTitle>Movimento de Membros - {selectedYear}</CardTitle>
          <CardDescription>Entradas, saídas e saldo total</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Entradas</p>
                <p className="text-2xl font-bold text-green-600">{stats.totalEntradas}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-red-500 rotate-180" />
              <div>
                <p className="text-sm text-muted-foreground">Saídas</p>
                <p className="text-2xl font-bold text-red-600">{stats.totalSaidas}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Saldo</p>
                <p className={`text-2xl font-bold ${stats.saldoTotal >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {stats.saldoTotal > 0 ? '+' : ''}{stats.saldoTotal}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gráficos por Sede Regional */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Membros por Sede Regional</CardTitle>
            <CardDescription>Distribuição de membros entre as sedes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.sedesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="membros" fill="hsl(var(--primary))" name="Membros" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Igrejas por Sede Regional</CardTitle>
            <CardDescription>Distribuição de igrejas entre as sedes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.sedesData}
                  dataKey="igrejas"
                  nameKey="nome"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {stats.sedesData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Entradas e Saídas por Sede */}
      <Card>
        <CardHeader>
          <CardTitle>Movimento por Sede Regional</CardTitle>
          <CardDescription>Entradas e saídas de membros por sede</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={stats.sedesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="nome" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="entradas" fill="hsl(var(--chart-2))" name="Entradas" />
              <Bar dataKey="saidas" fill="hsl(var(--chart-1))" name="Saídas" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Sistema de Abas */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <LayoutDashboard className="h-4 w-4" />
            Visão Geral
          </TabsTrigger>
          <TabsTrigger value="distritos" className="flex items-center gap-2">
            <ListTree className="h-4 w-4" />
            Igrejas por Distrito
          </TabsTrigger>
          <TabsTrigger value="ranking" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Ranking de Igrejas
          </TabsTrigger>
        </TabsList>

        {/* Aba Visão Geral */}
        <TabsContent value="overview" className="space-y-6">
          {/* Gráfico Comparativo entre Anos */}
          <YearlyComparisonChart 
            selectedSede={selectedSede}
            selectedDistrito={selectedDistrito}
            availableSedes={availableSedes}
            availableDistritos={availableDistritos}
          />

          {/* Gráfico de Distritos por Membros */}
          <Card>
            <CardHeader>
              <CardTitle>Distritos por Membros</CardTitle>
              <CardDescription>
                {selectedSede === "todas" 
                  ? `Todos os ${filteredDistritosData.length} distritos` 
                  : `Distritos da ${selectedSede}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <ResponsiveContainer width={Math.max(800, filteredDistritosData.length * 60)} height={400}>
                  <BarChart data={filteredDistritosData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="nome" 
                      angle={-45} 
                      textAnchor="end" 
                      height={120}
                      interval={0}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="membros" fill="hsl(var(--primary))" name="Membros" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Top 10 Igrejas */}
          <Card>
            <CardHeader>
              <CardTitle>Top 10 Igrejas por Membros</CardTitle>
              <CardDescription>Igrejas com maior número de membros em {selectedYear}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={stats.topIgrejas} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="nome" type="category" width={200} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="membros" fill="hsl(var(--chart-3))" name="Membros" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba Igrejas por Distrito */}
        <TabsContent value="distritos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Church className="h-5 w-5" />
                Igrejas por Distrito
              </CardTitle>
              <CardDescription>
                {selectedSede === "todas" 
                  ? `Todos os ${filteredDistritosData.length} distritos` 
                  : `Distritos da ${selectedSede}`}
                {" - "}Clique em um distrito para ver suas igrejas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredDistritosData.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    Nenhum dado disponível
                  </div>
                ) : (
                  filteredDistritosData.map((distrito) => (
                    <div key={distrito.nome} className="border rounded-lg overflow-hidden">
                      <div 
                        className="flex items-center justify-between p-4 bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => setExpandedDistrito(expandedDistrito === distrito.nome ? null : distrito.nome)}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
                            <Building2 className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">{distrito.nome}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Badge variant="outline">{distrito.sede}</Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-primary">{distrito.igrejas}</p>
                            <p className="text-xs text-muted-foreground">de {distrito.igrejasTotal} igrejas</p>
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-semibold">{distrito.membros.toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">membros</p>
                          </div>
                          <div className="text-center">
                            <p className={`text-lg font-semibold ${
                              distrito.entradas - distrito.saidas >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {distrito.entradas - distrito.saidas > 0 ? '+' : ''}{distrito.entradas - distrito.saidas}
                            </p>
                            <p className="text-xs text-muted-foreground">saldo</p>
                          </div>
                          <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform ${
                            expandedDistrito === distrito.nome ? 'rotate-90' : ''
                          }`} />
                        </div>
                      </div>
                      
                      {expandedDistrito === distrito.nome && (
                        <div className="border-t">
                          {distrito.igrejasLista.length === 0 ? (
                            <div className="p-4 text-center text-muted-foreground">
                              Nenhuma igreja com estatística lançada
                            </div>
                          ) : (
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Igreja</TableHead>
                                  <TableHead className="text-right">Membros</TableHead>
                                  <TableHead className="text-right">Entradas</TableHead>
                                  <TableHead className="text-right">Saídas</TableHead>
                                  <TableHead className="text-right">Saldo</TableHead>
                                  <TableHead>Status</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {distrito.igrejasLista.sort((a, b) => b.membros - a.membros).map((igreja) => (
                                  <TableRow key={igreja.nome} className="hover:bg-muted/30">
                                    <TableCell className="font-medium">{igreja.nome}</TableCell>
                                    <TableCell className="text-right font-semibold">{igreja.membros.toLocaleString()}</TableCell>
                                    <TableCell className="text-right text-green-600">+{igreja.entradas}</TableCell>
                                    <TableCell className="text-right text-red-600">-{igreja.saidas}</TableCell>
                                    <TableCell className={`text-right font-semibold ${
                                      igreja.entradas - igreja.saidas >= 0 ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                      {igreja.entradas - igreja.saidas > 0 ? '+' : ''}{igreja.entradas - igreja.saidas}
                                    </TableCell>
                                    <TableCell>
                                      {igreja.status === "enviada" ? (
                                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                                          <CheckCircle2 className="w-3 h-3 mr-1" />
                                          Enviada
                                        </Badge>
                                      ) : (
                                        <Badge variant="outline" className="text-orange-600 border-orange-600">
                                          <Clock className="w-3 h-3 mr-1" />
                                          Rascunho
                                        </Badge>
                                      )}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba Ranking de Igrejas */}
        <TabsContent value="ranking" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Igrejas por Membros</CardTitle>
              <CardDescription>Igrejas com maior número de membros em {selectedYear}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.topIgrejas.map((igreja, index) => (
                  <div 
                    key={igreja.nome}
                    className="flex items-center justify-between p-4 rounded-lg border bg-card hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-lg">{igreja.nome}</p>
                        <p className="text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3 inline mr-1" />
                          {igreja.distrito}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{igreja.membros.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">membros</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
