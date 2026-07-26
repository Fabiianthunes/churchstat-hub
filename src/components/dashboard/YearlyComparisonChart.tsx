import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart
} from "recharts";
import { Loader2, TrendingUp, TrendingDown, Minus, CalendarRange, FileDown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { exportYearlyComparisonPDF } from "@/lib/pdfYearlyComparison";
import { toast } from "sonner";

interface YearlyData {
  ano: number;
  totalMembros: number;
  entradas: number;
  saidas: number;
  saldo: number;
  igrejasReportadas: number;
}

interface YearlyComparisonChartProps {
  selectedSede?: string;
  selectedDistrito?: string;
  availableSedes?: Array<{ id: string; nome: string }>;
  availableDistritos?: Array<{ id: string; nome: string }>;
}

export function YearlyComparisonChart({
  selectedSede = "todas",
  selectedDistrito = "todos",
  availableSedes = [],
  availableDistritos = []
}: YearlyComparisonChartProps) {
  const [yearlyData, setYearlyData] = useState<YearlyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState<"line" | "area" | "bar">("area");

  useEffect(() => {
    fetchYearlyData();
  }, [selectedSede, selectedDistrito]);

  const fetchYearlyData = async () => {
    try {
      setLoading(true);

      // Buscar estatísticas de todos os anos disponíveis
      let query = supabase
        .from("estatisticas")
        .select(`
          ano,
          identificacao,
          desligados,
          resumo,
          status,
          igreja_id,
          igrejas!inner(
            id,
            nome,
            distrito_id,
            distritos!inner(
              id,
              nome,
              sede_regional_id,
              sede_regional!inner(id, nome)
            )
          )
        `)
        .in("status", ["enviada", "rascunho"]);

      const { data: estatisticas, error } = await query;

      if (error) throw error;

      // Filtrar por sede e distrito se selecionados
      let filteredStats = estatisticas || [];

      if (selectedSede !== "todas") {
        const sede = availableSedes.find(s => s.nome === selectedSede);
        if (sede) {
          filteredStats = filteredStats.filter((stat: any) => 
            stat.igrejas?.distritos?.sede_regional?.id === sede.id
          );
        }
      }

      if (selectedDistrito !== "todos") {
        const distrito = availableDistritos.find(d => d.nome === selectedDistrito);
        if (distrito) {
          filteredStats = filteredStats.filter((stat: any) => 
            stat.igrejas?.distritos?.id === distrito.id
          );
        }
      }

      // Agrupar por ano
      const yearMap = new Map<number, {
        totalMembros: number;
        entradas: number;
        saidas: number;
        igrejasReportadas: number;
      }>();

      filteredStats.forEach((stat: any) => {
        const ano = stat.ano;
        const identificacao = stat.identificacao as any;
        const desligados = stat.desligados as any;
        const resumo = stat.resumo as any;

        // Campo 3.5 - Total Final (considera ajustes)
        const ajusteHomens = Number(resumo?.ajuste?.homens) || 0;
        const ajusteMulheres = Number(resumo?.ajuste?.mulheres) || 0;
        const totalMembrosAtuais = resumo?.totalMembrosAtuais || { homens: 0, mulheres: 0 };
        const membrosAtuais = (Number(totalMembrosAtuais.homens) + ajusteHomens) + (Number(totalMembrosAtuais.mulheres) + ajusteMulheres);

        const entradas = 
          (identificacao?.recebidos?.total?.homens || 0) +
          (identificacao?.recebidos?.total?.mulheres || 0);

        const saidas = 
          (desligados?.total?.homens || 0) +
          (desligados?.total?.mulheres || 0);

        if (!yearMap.has(ano)) {
          yearMap.set(ano, {
            totalMembros: 0,
            entradas: 0,
            saidas: 0,
            igrejasReportadas: 0
          });
        }

        const current = yearMap.get(ano)!;
        current.totalMembros += membrosAtuais;
        current.entradas += entradas;
        current.saidas += saidas;
        current.igrejasReportadas += 1;
      });

      // Converter para array ordenado por ano
      const data: YearlyData[] = Array.from(yearMap.entries())
        .map(([ano, values]) => ({
          ano,
          ...values,
          saldo: values.entradas - values.saidas
        }))
        .sort((a, b) => a.ano - b.ano);

      setYearlyData(data);
    } catch (error) {
      console.error("Erro ao buscar dados anuais:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calcular variação percentual
  const getVariation = () => {
    if (yearlyData.length < 2) return null;
    const lastYear = yearlyData[yearlyData.length - 1];
    const previousYear = yearlyData[yearlyData.length - 2];
    
    if (previousYear.totalMembros === 0) return null;
    
    const variation = ((lastYear.totalMembros - previousYear.totalMembros) / previousYear.totalMembros) * 100;
    return variation;
  };

  const variation = getVariation();

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (yearlyData.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12 text-muted-foreground">
          <CalendarRange className="h-6 w-6 mr-2" />
          Nenhum dado histórico disponível
        </CardContent>
      </Card>
    );
  }

  const renderChart = () => {
    const commonProps = {
      data: yearlyData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 }
    };

    const xAxisProps = {
      dataKey: "ano" as const,
      stroke: "hsl(var(--foreground))",
      tick: { fill: 'hsl(var(--foreground))' },
      tickFormatter: (value: number) => String(value),
      type: "number" as const,
      domain: ['dataMin', 'dataMax'] as [string, string],
      allowDecimals: false,
      padding: { left: 20, right: 20 },
    };

    const tooltipStyle = {
      backgroundColor: 'hsl(var(--card))',
      border: '1px solid hsl(var(--border))',
      borderRadius: '8px',
      color: 'hsl(var(--foreground))'
    };

    switch (chartType) {
      case "line":
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis {...xAxisProps} />
            <YAxis 
              stroke="hsl(var(--foreground))"
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend />
            <Line 
              type="stepAfter" 
              dataKey="totalMembros" 
              name="Total Membros"
              stroke="hsl(var(--chart-1))" 
              strokeWidth={3}
              dot={{ fill: 'hsl(var(--chart-1))', strokeWidth: 2 }}
              activeDot={{ r: 8 }}
            />
            <Line 
              type="stepAfter" 
              dataKey="entradas" 
              name="Entradas"
              stroke="hsl(var(--chart-2))" 
              strokeWidth={2}
              dot={{ fill: 'hsl(var(--chart-2))', strokeWidth: 2 }}
            />
            <Line 
              type="stepAfter" 
              dataKey="saidas" 
              name="Saídas"
              stroke="hsl(var(--chart-5))" 
              strokeWidth={2}
              dot={{ fill: 'hsl(var(--chart-5))', strokeWidth: 2 }}
            />
          </LineChart>
        );

      case "area":
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="colorMembros" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorEntradas" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.6}/>
                <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorSaidas" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-5))" stopOpacity={0.6}/>
                <stop offset="95%" stopColor="hsl(var(--chart-5))" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis {...xAxisProps} />
            <YAxis 
              stroke="hsl(var(--foreground))"
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend />
            <Area 
              type="stepAfter" 
              dataKey="totalMembros" 
              name="Total Membros"
              stroke="hsl(var(--chart-1))" 
              fill="url(#colorMembros)"
              strokeWidth={2}
            />
            <Area 
              type="stepAfter" 
              dataKey="entradas" 
              name="Entradas"
              stroke="hsl(var(--chart-2))" 
              fill="url(#colorEntradas)"
              strokeWidth={2}
            />
            <Area 
              type="stepAfter" 
              dataKey="saidas" 
              name="Saídas"
              stroke="hsl(var(--chart-5))" 
              fill="url(#colorSaidas)"
              strokeWidth={2}
            />
          </AreaChart>
        );

      case "bar":
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis {...xAxisProps} />
            <YAxis 
              yAxisId="left"
              stroke="hsl(var(--foreground))"
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              stroke="hsl(var(--foreground))"
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend />
            <Bar 
              yAxisId="left"
              dataKey="entradas" 
              name="Entradas"
              fill="hsl(var(--chart-2))" 
            />
            <Bar 
              yAxisId="left"
              dataKey="saidas" 
              name="Saídas"
              fill="hsl(var(--chart-5))" 
            />
            <Line 
              yAxisId="right"
              type="stepAfter" 
              dataKey="totalMembros" 
              name="Total Membros"
              stroke="hsl(var(--chart-1))" 
              strokeWidth={3}
              dot={{ fill: 'hsl(var(--chart-1))', strokeWidth: 2, r: 4 }}
            />
          </ComposedChart>
        );
    }
  };

  return (
    <Card className="col-span-full">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2">
            <CalendarRange className="h-5 w-5" />
            Evolução Anual de Membros
          </CardTitle>
          <CardDescription>
            Comparativo de crescimento/decrescimento ao longo dos anos
            {selectedSede !== "todas" && ` - ${selectedSede}`}
            {selectedDistrito !== "todos" && ` - ${selectedDistrito}`}
          </CardDescription>
        </div>
        <div className="flex items-center gap-4">
          {variation !== null && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Variação:</span>
              <Badge 
                variant={variation > 0 ? "default" : variation < 0 ? "destructive" : "secondary"}
                className="flex items-center gap-1"
              >
                {variation > 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : variation < 0 ? (
                  <TrendingDown className="h-3 w-3" />
                ) : (
                  <Minus className="h-3 w-3" />
                )}
                {variation > 0 ? "+" : ""}{variation.toFixed(1)}%
              </Badge>
            </div>
          )}
          <Select value={chartType} onValueChange={(v) => setChartType(v as any)}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="area">Área</SelectItem>
              <SelectItem value="line">Linha</SelectItem>
              <SelectItem value="bar">Combinado</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              try {
                exportYearlyComparisonPDF(yearlyData, {
                  selectedSede,
                  selectedDistrito
                });
                toast.success("PDF exportado com sucesso!");
              } catch (error) {
                console.error("Erro ao exportar PDF:", error);
                toast.error("Erro ao exportar PDF");
              }
            }}
            disabled={yearlyData.length === 0}
          >
            <FileDown className="h-4 w-4 mr-2" />
            Exportar PDF
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          {renderChart()}
        </ResponsiveContainer>

        {/* Cards de resumo por ano */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t">
          {yearlyData.map((data, index) => {
            const previousYear = yearlyData[index - 1];
            let yearVariation = null;
            if (previousYear && previousYear.totalMembros > 0) {
              yearVariation = ((data.totalMembros - previousYear.totalMembros) / previousYear.totalMembros) * 100;
            }

            return (
              <div 
                key={data.ano} 
                className="p-3 rounded-lg bg-muted/30 border space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{data.ano}</span>
                  {yearVariation !== null && (
                    <Badge 
                      variant={yearVariation > 0 ? "default" : yearVariation < 0 ? "destructive" : "secondary"}
                      className="text-xs px-1"
                    >
                      {yearVariation > 0 ? "+" : ""}{yearVariation.toFixed(0)}%
                    </Badge>
                  )}
                </div>
                <div className="text-xl font-bold text-primary">
                  {data.totalMembros.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground space-y-0.5">
                  <div className="flex justify-between">
                    <span>Entradas:</span>
                    <span className="text-chart-2 font-medium">+{data.entradas}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saídas:</span>
                    <span className="text-chart-5 font-medium">-{data.saidas}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t">
                    <span>Saldo:</span>
                    <span className={`font-medium ${data.saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {data.saldo >= 0 ? "+" : ""}{data.saldo}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
