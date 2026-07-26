import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Download, Loader2, FileSpreadsheet, Filter, TrendingUp, Users, Church, CheckCircle } from "lucide-react";
import { AdminNav } from "@/components/AdminNav";
import * as XLSX from "xlsx";

interface SedeRegional {
  id: string;
  nome: string;
}

interface Distrito {
  id: string;
  nome: string;
  sede_regional_id: string;
}

interface Igreja {
  id: string;
  nome: string;
  distrito_id: string;
}

interface ConsolidatedStats {
  nome: string;
  totalIgrejas: number;
  igrejasComEstatisticas: number;
  totalMembrosAnoAnterior: number;
  totalRecebidos: number;
  totalDesligados: number;
  totalMembrosAtuais: number;
}

export default function Relatorios() {
  const { userRole, loading } = useAuth();
  const navigate = useNavigate();
  const [sedes, setSedes] = useState<SedeRegional[]>([]);
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const [selectedSede, setSelectedSede] = useState<string>("todos");
  const [selectedDistrito, setSelectedDistrito] = useState<string>("todos");
  const [selectedAno, setSelectedAno] = useState<number>(new Date().getFullYear());
  const [selectedStatus, setSelectedStatus] = useState<string>("todos");
  const [loadingData, setLoadingData] = useState(false);
  const [sedeStats, setSedeStats] = useState<ConsolidatedStats[]>([]);
  const [distritoStats, setDistritoStats] = useState<ConsolidatedStats[]>([]);
  const [totalStats, setTotalStats] = useState({
    totalIgrejas: 0,
    igrejasComEstatisticas: 0,
    estatisticasEnviadas: 0,
    estatisticasRascunho: 0,
    estatisticasPendentes: 0,
  });

  useEffect(() => {
    if (!loading && userRole !== "admin") {
      toast.error("Acesso negado. Apenas administradores podem acessar relatórios.");
      navigate("/");
    }
  }, [userRole, loading, navigate]);

  useEffect(() => {
    loadSedes();
    loadDistritos();
  }, []);

  useEffect(() => {
    loadConsolidatedData();
  }, [selectedSede, selectedDistrito, selectedAno, selectedStatus]);

  const loadSedes = async () => {
    try {
      const { data, error } = await supabase
        .from("sede_regional")
        .select("*")
        .order("nome");
      
      if (error) throw error;
      setSedes(data || []);
    } catch (error: any) {
      toast.error("Erro ao carregar sedes: " + error.message);
    }
  };

  const loadDistritos = async () => {
    try {
      const { data, error } = await supabase
        .from("distritos")
        .select("*")
        .order("nome");
      
      if (error) throw error;
      setDistritos(data || []);
    } catch (error: any) {
      toast.error("Erro ao carregar distritos: " + error.message);
    }
  };

  const loadConsolidatedData = async () => {
    setLoadingData(true);
    try {
      // Buscar todas as estatísticas do ano
      let statsQuery = supabase
        .from("estatisticas")
        .select(`
          *,
          igreja:igrejas(
            id,
            nome,
            distrito:distritos(
              id,
              nome,
              sede_regional:sede_regional(id, nome)
            )
          )
        `)
        .eq("ano", selectedAno);

      // Aplicar filtro de status
      if (selectedStatus !== "todos") {
        statsQuery = statsQuery.eq("status", selectedStatus);
      }

      const { data: stats, error: statsError } = await statsQuery;
      if (statsError) throw statsError;

      // Consolidar por Sede Regional
      const sedeMap = new Map<string, ConsolidatedStats>();
      const distritoMap = new Map<string, ConsolidatedStats>();

      // Buscar todas as igrejas para contar total
      const { data: allIgrejas, error: igrejasError } = await supabase
        .from("igrejas")
        .select(`
          id,
          nome,
          distrito:distritos(
            id,
            nome,
            sede_regional:sede_regional(id, nome)
          )
        `);
      
      if (igrejasError) throw igrejasError;

      // Inicializar sedes
      sedes.forEach(sede => {
        const igrejasNaSede = allIgrejas?.filter(
          (i: any) => i.distrito?.sede_regional?.id === sede.id
        ).length || 0;

        sedeMap.set(sede.id, {
          nome: sede.nome,
          totalIgrejas: igrejasNaSede,
          igrejasComEstatisticas: 0,
          totalMembrosAnoAnterior: 0,
          totalRecebidos: 0,
          totalDesligados: 0,
          totalMembrosAtuais: 0,
        });
      });

      // Inicializar distritos
      distritos.forEach(distrito => {
        const igrejasNoDistrito = allIgrejas?.filter(
          (i: any) => i.distrito?.id === distrito.id
        ).length || 0;

        distritoMap.set(distrito.id, {
          nome: distrito.nome,
          totalIgrejas: igrejasNoDistrito,
          igrejasComEstatisticas: 0,
          totalMembrosAnoAnterior: 0,
          totalRecebidos: 0,
          totalDesligados: 0,
          totalMembrosAtuais: 0,
        });
      });

      // Processar estatísticas
      stats?.forEach((stat: any) => {
        const sedeId = stat.igreja?.distrito?.sede_regional?.id;
        const distritoId = stat.igreja?.distrito?.id;

        const membrosAnoAnterior = (
          (stat.identificacao?.totalAnoAnterior?.homens || 0) +
          (stat.identificacao?.totalAnoAnterior?.mulheres || 0)
        );

        const recebidos = (
          (stat.identificacao?.recebidos?.total?.homens || 0) +
          (stat.identificacao?.recebidos?.total?.mulheres || 0)
        );

        const desligados = (
          (stat.desligados?.total?.homens || 0) +
          (stat.desligados?.total?.mulheres || 0)
        );

        // Calcular total final com ajuste (Campo 3.5)
        const ajusteHomens = Number(stat.resumo?.ajuste?.homens) || 0;
        const ajusteMulheres = Number(stat.resumo?.ajuste?.mulheres) || 0;
        const totalMembrosAtuais = stat.resumo?.totalMembrosAtuais || { homens: 0, mulheres: 0 };
        const membrosAtuais = (Number(totalMembrosAtuais.homens) + ajusteHomens) + (Number(totalMembrosAtuais.mulheres) + ajusteMulheres);

        // Atualizar sede
        if (sedeId && sedeMap.has(sedeId)) {
          const sedeData = sedeMap.get(sedeId)!;
          sedeData.igrejasComEstatisticas++;
          sedeData.totalMembrosAnoAnterior += membrosAnoAnterior;
          sedeData.totalRecebidos += recebidos;
          sedeData.totalDesligados += desligados;
          sedeData.totalMembrosAtuais += membrosAtuais;
        }

        // Atualizar distrito
        if (distritoId && distritoMap.has(distritoId)) {
          const distritoData = distritoMap.get(distritoId)!;
          distritoData.igrejasComEstatisticas++;
          distritoData.totalMembrosAnoAnterior += membrosAnoAnterior;
          distritoData.totalRecebidos += recebidos;
          distritoData.totalDesligados += desligados;
          distritoData.totalMembrosAtuais += membrosAtuais;
        }
      });

      setSedeStats(Array.from(sedeMap.values()));
      setDistritoStats(Array.from(distritoMap.values()));

      // Calcular estatísticas totais
      const totalIgrejasCount = allIgrejas?.length || 0;
      const igrejasComStats = new Set(stats?.map((s: any) => s.igreja_id)).size;
      const enviadas = stats?.filter((s: any) => s.status === 'enviada').length || 0;
      const rascunhos = stats?.filter((s: any) => s.status === 'rascunho').length || 0;
      const pendentes = totalIgrejasCount - igrejasComStats;

      setTotalStats({
        totalIgrejas: totalIgrejasCount,
        igrejasComEstatisticas: igrejasComStats,
        estatisticasEnviadas: enviadas,
        estatisticasRascunho: rascunhos,
        estatisticasPendentes: pendentes,
      });
    } catch (error: any) {
      toast.error("Erro ao carregar dados consolidados: " + error.message);
    } finally {
      setLoadingData(false);
    }
  };

  const exportToCSV = (data: ConsolidatedStats[], filename: string) => {
    const headers = [
      "Nome",
      "Total de Igrejas",
      "Igrejas com Estatísticas",
      "Membros Ano Anterior",
      "Recebidos",
      "Desligados",
      "Membros Atuais"
    ];

    const rows = data.map(stat => [
      stat.nome,
      stat.totalIgrejas,
      stat.igrejasComEstatisticas,
      stat.totalMembrosAnoAnterior,
      stat.totalRecebidos,
      stat.totalDesligados,
      stat.totalMembrosAtuais
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}_${selectedAno}.csv`);
    link.click();
  };

  const exportToXLSX = async (type: 'sedes' | 'distritos') => {
    try {
      setLoadingData(true);
      
      // Buscar todas as estatísticas do ano com todos os detalhes
      const { data: stats, error: statsError } = await supabase
        .from("estatisticas")
        .select(`
          *,
          igreja:igrejas(
            id,
            nome,
            distrito:distritos(
              id,
              nome,
              sede_regional:sede_regional(id, nome)
            )
          )
        `)
        .eq("ano", selectedAno);

      if (statsError) throw statsError;

      // Criar workbook
      const wb = XLSX.utils.book_new();

      // Sheet 1: Resumo Consolidado
      const consolidatedData = type === 'sedes' ? sedeStats : distritoStats;
      const wsData = [
        ["Nome", "Total Igrejas", "Igrejas com Estatísticas", "Membros Ano Anterior", "Recebidos", "Desligados", "Membros Atuais"],
        ...consolidatedData.map(stat => [
          stat.nome,
          stat.totalIgrejas,
          stat.igrejasComEstatisticas,
          stat.totalMembrosAnoAnterior,
          stat.totalRecebidos,
          stat.totalDesligados,
          stat.totalMembrosAtuais
        ])
      ];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      XLSX.utils.book_append_sheet(wb, ws, "Resumo");

      // Sheet 2: Dados Detalhados por Igreja
      const detailedData = [
        [
          "Igreja",
          "Distrito", 
          "Sede Regional",
          "Ano",
          "Status",
          "Membros Ano Anterior (H)",
          "Membros Ano Anterior (M)",
          "Total Ano Anterior",
          "Recebidos (H)",
          "Recebidos (M)",
          "Total Recebidos",
          "Desligados (H)",
          "Desligados (M)",
          "Total Desligados",
          "Membros Atuais"
        ],
        ...(stats || []).map((stat: any) => {
          const membrosAntH = stat.identificacao?.totalAnoAnterior?.homens || 0;
          const membrosAntM = stat.identificacao?.totalAnoAnterior?.mulheres || 0;
          const recebidosH = stat.identificacao?.recebidos?.total?.homens || 0;
          const recebidosM = stat.identificacao?.recebidos?.total?.mulheres || 0;
          const desligadosH = stat.desligados?.total?.homens || 0;
          const desligadosM = stat.desligados?.total?.mulheres || 0;
          
          // Calcular total final com ajuste (Campo 3.5)
          const ajusteHomens = Number(stat.resumo?.ajuste?.homens) || 0;
          const ajusteMulheres = Number(stat.resumo?.ajuste?.mulheres) || 0;
          const totalMembrosAtuais = stat.resumo?.totalMembrosAtuais || { homens: 0, mulheres: 0 };
          const membrosAtuais = (Number(totalMembrosAtuais.homens) + ajusteHomens) + (Number(totalMembrosAtuais.mulheres) + ajusteMulheres);

          return [
            stat.igreja?.nome || "",
            stat.igreja?.distrito?.nome || "",
            stat.igreja?.distrito?.sede_regional?.nome || "",
            stat.ano,
            stat.status,
            membrosAntH,
            membrosAntM,
            membrosAntH + membrosAntM,
            recebidosH,
            recebidosM,
            recebidosH + recebidosM,
            desligadosH,
            desligadosM,
            desligadosH + desligadosM,
            membrosAtuais
          ];
        })
      ];
      const wsDetailed = XLSX.utils.aoa_to_sheet(detailedData);
      XLSX.utils.book_append_sheet(wb, wsDetailed, "Detalhado");

      // Exportar
      XLSX.writeFile(wb, `relatorio_estatisticas_${type}_${selectedAno}.xlsx`);
      toast.success("Relatório exportado com sucesso!");
    } catch (error: any) {
      toast.error("Erro ao exportar: " + error.message);
    } finally {
      setLoadingData(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <AdminNav />
      
      <div className="container mx-auto py-8 px-4" style={{ marginTop: "3.5rem" }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/")}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <CardTitle className="text-3xl">Relatórios Consolidados</CardTitle>
                <CardDescription>Visualize estatísticas consolidadas por sede regional e distrito</CardDescription>
              </div>
            </div>

            {/* Filtros Avançados */}
            <div className="space-y-4 mt-6">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Filter className="h-4 w-4" />
                <span className="text-sm font-medium">Filtros Avançados</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label>Ano de Referência</Label>
                  <Select
                    value={selectedAno.toString()}
                    onValueChange={(value) => setSelectedAno(parseInt(value))}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[2025, 2024, 2023, 2022, 2021, 2020].map(ano => (
                        <SelectItem key={ano} value={ano.toString()}>
                          {ano}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Sede Regional</Label>
                  <Select value={selectedSede} onValueChange={setSelectedSede}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todas</SelectItem>
                      {sedes.map(sede => (
                        <SelectItem key={sede.id} value={sede.id}>
                          {sede.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Distrito</Label>
                  <Select value={selectedDistrito} onValueChange={setSelectedDistrito}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos</SelectItem>
                      {distritos
                        .filter(d => selectedSede === "todos" || d.sede_regional_id === selectedSede)
                        .map(distrito => (
                          <SelectItem key={distrito.id} value={distrito.id}>
                            {distrito.nome}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Status</Label>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos</SelectItem>
                      <SelectItem value="enviada">Enviada</SelectItem>
                      <SelectItem value="rascunho">Rascunho</SelectItem>
                      <SelectItem value="pendente">Pendente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Cards de Estatísticas Gerais */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Church className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{totalStats.totalIgrejas}</p>
                      <p className="text-xs text-muted-foreground">Total de Igrejas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-chart-2/10">
                      <CheckCircle className="h-5 w-5 text-chart-2" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{totalStats.estatisticasEnviadas}</p>
                      <p className="text-xs text-muted-foreground">Enviadas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-chart-3/10">
                      <TrendingUp className="h-5 w-5 text-chart-3" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{totalStats.estatisticasRascunho}</p>
                      <p className="text-xs text-muted-foreground">Rascunhos</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-destructive/10">
                      <Users className="h-5 w-5 text-destructive" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{totalStats.estatisticasPendentes}</p>
                      <p className="text-xs text-muted-foreground">Pendentes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-chart-1/10">
                      <FileSpreadsheet className="h-5 w-5 text-chart-1" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {totalStats.totalIgrejas > 0 
                          ? Math.round((totalStats.igrejasComEstatisticas / totalStats.totalIgrejas) * 100)
                          : 0}%
                      </p>
                      <p className="text-xs text-muted-foreground">Taxa de Resposta</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardHeader>

          <CardContent>
            {loadingData ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <Tabs defaultValue="sedes">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="sedes">Por Sede Regional</TabsTrigger>
                  <TabsTrigger value="distritos">Por Distrito</TabsTrigger>
                </TabsList>

                <TabsContent value="sedes" className="space-y-4">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => exportToCSV(sedeStats, "relatorio_sedes")}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Exportar CSV
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => exportToXLSX('sedes')}
                      disabled={loadingData}
                    >
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Exportar XLSX
                    </Button>
                  </div>

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Sede Regional</TableHead>
                          <TableHead className="text-right">Total Igrejas</TableHead>
                          <TableHead className="text-right">Com Estatísticas</TableHead>
                          <TableHead className="text-right">Membros Ano Anterior</TableHead>
                          <TableHead className="text-right">Recebidos</TableHead>
                          <TableHead className="text-right">Desligados</TableHead>
                          <TableHead className="text-right">Membros Atuais</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sedeStats
                          .filter(stat => selectedSede === "todos" || sedes.find(s => s.nome === stat.nome)?.id === selectedSede)
                          .map((stat, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">{stat.nome}</TableCell>
                              <TableCell className="text-right">{stat.totalIgrejas}</TableCell>
                              <TableCell className="text-right">{stat.igrejasComEstatisticas}</TableCell>
                              <TableCell className="text-right">{stat.totalMembrosAnoAnterior}</TableCell>
                              <TableCell className="text-right">{stat.totalRecebidos}</TableCell>
                              <TableCell className="text-right">{stat.totalDesligados}</TableCell>
                              <TableCell className="text-right font-semibold">{stat.totalMembrosAtuais}</TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>

                <TabsContent value="distritos" className="space-y-4">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => exportToCSV(distritoStats, "relatorio_distritos")}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Exportar CSV
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => exportToXLSX('distritos')}
                      disabled={loadingData}
                    >
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Exportar XLSX
                    </Button>
                  </div>

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Distrito</TableHead>
                          <TableHead className="text-right">Total Igrejas</TableHead>
                          <TableHead className="text-right">Com Estatísticas</TableHead>
                          <TableHead className="text-right">Membros Ano Anterior</TableHead>
                          <TableHead className="text-right">Recebidos</TableHead>
                          <TableHead className="text-right">Desligados</TableHead>
                          <TableHead className="text-right">Membros Atuais</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {distritoStats
                          .filter(stat => {
                            const distrito = distritos.find(d => d.nome === stat.nome);
                            if (selectedDistrito !== "todos" && distrito?.id !== selectedDistrito) return false;
                            if (selectedSede !== "todos" && distrito?.sede_regional_id !== selectedSede) return false;
                            return true;
                          })
                          .map((stat, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">{stat.nome}</TableCell>
                              <TableCell className="text-right">{stat.totalIgrejas}</TableCell>
                              <TableCell className="text-right">{stat.igrejasComEstatisticas}</TableCell>
                              <TableCell className="text-right">{stat.totalMembrosAnoAnterior}</TableCell>
                              <TableCell className="text-right">{stat.totalRecebidos}</TableCell>
                              <TableCell className="text-right">{stat.totalDesligados}</TableCell>
                              <TableCell className="text-right font-semibold">{stat.totalMembrosAtuais}</TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
