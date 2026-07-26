import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Loader2 } from 'lucide-react';

interface StatsData {
  distritoNome: string;
  sedeNome: string;
  distritoStats: {
    totalMembros: number;
    entradas: number;
    saidas: number;
    saldo: number;
  };
  sedeStats: {
    totalMembros: number;
    entradas: number;
    saidas: number;
    saldo: number;
  };
  igrejaStats: {
    totalMembros: number;
    entradas: number;
    saidas: number;
    saldo: number;
  };
}

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))', 'hsl(var(--chart-6))', 'hsl(var(--chart-7))'];

export function StatsCharts() {
  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Buscar igreja do clérigo
      const { data: igreja, error: igrejaError } = await supabase
        .from('igrejas')
        .select(`
          id,
          nome,
          distrito:distritos(
            id,
            nome,
            sede_regional:sede_regional(id, nome)
          )
        `)
        .eq('clerigo_responsavel_id', user.id)
        .single();

      if (igrejaError || !igreja) {
        console.error('Erro ao buscar igreja:', igrejaError);
        setLoading(false);
        return;
      }

      const distritoId = (igreja.distrito as any)?.id;
      const sedeId = (igreja.distrito as any)?.sede_regional?.id;

      // Buscar estatísticas do ano atual
      const { data: allStats, error: statsError } = await supabase
        .from('estatisticas')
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
        .eq('ano', currentYear);

      if (statsError) throw statsError;

      // Consolidar dados do distrito
      const distritoData = (allStats || []).filter(
        (stat: any) => stat.igreja?.distrito?.id === distritoId
      );

      let distritoTotalMembros = 0;
      let distritoEntradas = 0;
      let distritoSaidas = 0;

      distritoData.forEach((stat: any) => {
        const membrosAnt = 
          (stat.identificacao?.totalAnoAnterior?.homens || 0) +
          (stat.identificacao?.totalAnoAnterior?.mulheres || 0);
        const recebidos = 
          (stat.identificacao?.recebidos?.total?.homens || 0) +
          (stat.identificacao?.recebidos?.total?.mulheres || 0);
        const desligados = 
          (stat.desligados?.total?.homens || 0) +
          (stat.desligados?.total?.mulheres || 0);

        distritoTotalMembros += membrosAnt;
        distritoEntradas += recebidos;
        distritoSaidas += desligados;
      });

      // Consolidar dados da sede
      const sedeData = (allStats || []).filter(
        (stat: any) => stat.igreja?.distrito?.sede_regional?.id === sedeId
      );

      let sedeTotalMembros = 0;
      let sedeEntradas = 0;
      let sedeSaidas = 0;

      sedeData.forEach((stat: any) => {
        const membrosAnt = 
          (stat.identificacao?.totalAnoAnterior?.homens || 0) +
          (stat.identificacao?.totalAnoAnterior?.mulheres || 0);
        const recebidos = 
          (stat.identificacao?.recebidos?.total?.homens || 0) +
          (stat.identificacao?.recebidos?.total?.mulheres || 0);
        const desligados = 
          (stat.desligados?.total?.homens || 0) +
          (stat.desligados?.total?.mulheres || 0);

        sedeTotalMembros += membrosAnt;
        sedeEntradas += recebidos;
        sedeSaidas += desligados;
      });

      // Dados da igreja
      const igrejaData = (allStats || []).find(
        (stat: any) => stat.igreja_id === igreja.id
      );

      let igrejaTotalMembros = 0;
      let igrejaEntradas = 0;
      let igrejaSaidas = 0;

      if (igrejaData) {
        const identificacao = igrejaData.identificacao as any;
        const desligados = igrejaData.desligados as any;
        
        igrejaTotalMembros = 
          (identificacao?.totalAnoAnterior?.homens || 0) +
          (identificacao?.totalAnoAnterior?.mulheres || 0);
        igrejaEntradas = 
          (identificacao?.recebidos?.total?.homens || 0) +
          (identificacao?.recebidos?.total?.mulheres || 0);
        igrejaSaidas = 
          (desligados?.total?.homens || 0) +
          (desligados?.total?.mulheres || 0);
      }

      setStatsData({
        distritoNome: (igreja.distrito as any)?.nome || '',
        sedeNome: (igreja.distrito as any)?.sede_regional?.nome || '',
        distritoStats: {
          totalMembros: distritoTotalMembros,
          entradas: distritoEntradas,
          saidas: distritoSaidas,
          saldo: distritoTotalMembros + distritoEntradas - distritoSaidas
        },
        sedeStats: {
          totalMembros: sedeTotalMembros,
          entradas: sedeEntradas,
          saidas: sedeSaidas,
          saldo: sedeTotalMembros + sedeEntradas - sedeSaidas
        },
        igrejaStats: {
          totalMembros: igrejaTotalMembros,
          entradas: igrejaEntradas,
          saidas: igrejaSaidas,
          saldo: igrejaTotalMembros + igrejaEntradas - igrejaSaidas
        }
      });
    } catch (error: any) {
      console.error('Erro ao buscar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="shadow-elegant">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (!statsData) {
    return (
      <Card className="shadow-elegant">
        <CardContent className="py-8 text-center text-muted-foreground">
          Nenhuma estatística disponível para o ano de {currentYear}
        </CardContent>
      </Card>
    );
  }

  const comparisonData = [
    {
      name: 'Minha Igreja',
      'Total Membros': statsData.igrejaStats.totalMembros,
      'Entradas': statsData.igrejaStats.entradas,
      'Saídas': statsData.igrejaStats.saidas,
      'Saldo': statsData.igrejaStats.saldo
    },
    {
      name: statsData.distritoNome,
      'Total Membros': statsData.distritoStats.totalMembros,
      'Entradas': statsData.distritoStats.entradas,
      'Saídas': statsData.distritoStats.saidas,
      'Saldo': statsData.distritoStats.saldo
    },
    {
      name: statsData.sedeNome,
      'Total Membros': statsData.sedeStats.totalMembros,
      'Entradas': statsData.sedeStats.entradas,
      'Saídas': statsData.sedeStats.saidas,
      'Saldo': statsData.sedeStats.saldo
    }
  ];

  const pieData = [
    { name: 'Minha Igreja', value: statsData.igrejaStats.saldo },
    { name: statsData.distritoNome, value: statsData.distritoStats.saldo - statsData.igrejaStats.saldo },
    { name: 'Outras Igrejas da Sede', value: statsData.sedeStats.saldo - statsData.distritoStats.saldo }
  ].filter(item => item.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle>Comparativo de Membros {currentYear}</CardTitle>
          <CardDescription>
            Igreja vs Distrito vs Sede Regional
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--foreground))"
                tick={{ fill: 'hsl(var(--foreground))' }}
              />
              <YAxis 
                stroke="hsl(var(--foreground))"
                tick={{ fill: 'hsl(var(--foreground))' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--foreground))'
                }}
              />
              <Legend 
                wrapperStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Bar dataKey="Total Membros" fill="hsl(var(--chart-1))" />
              <Bar dataKey="Entradas" fill="hsl(var(--chart-2))" />
              <Bar dataKey="Saídas" fill="hsl(var(--chart-5))" />
              <Bar dataKey="Saldo" fill="hsl(var(--chart-4))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle>Distribuição de Membros Atuais</CardTitle>
          <CardDescription>
            Saldo total por região
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="hsl(var(--primary))"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--foreground))'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="shadow-elegant lg:col-span-2">
        <CardHeader>
          <CardTitle>Resumo Consolidado</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Minha Igreja</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Membros:</span>
                  <span className="font-medium">{statsData.igrejaStats.totalMembros}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Entradas:</span>
                  <span className="font-medium text-secondary">{statsData.igrejaStats.entradas}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Saídas:</span>
                  <span className="font-medium text-accent">{statsData.igrejaStats.saidas}</span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="font-semibold">Saldo:</span>
                  <span className="font-bold text-primary">{statsData.igrejaStats.saldo}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-lg">{statsData.distritoNome}</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Membros:</span>
                  <span className="font-medium">{statsData.distritoStats.totalMembros}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Entradas:</span>
                  <span className="font-medium text-secondary">{statsData.distritoStats.entradas}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Saídas:</span>
                  <span className="font-medium text-accent">{statsData.distritoStats.saidas}</span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="font-semibold">Saldo:</span>
                  <span className="font-bold text-primary">{statsData.distritoStats.saldo}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-lg">{statsData.sedeNome}</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Membros:</span>
                  <span className="font-medium">{statsData.sedeStats.totalMembros}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Entradas:</span>
                  <span className="font-medium text-secondary">{statsData.sedeStats.entradas}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Saídas:</span>
                  <span className="font-medium text-accent">{statsData.sedeStats.saidas}</span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="font-semibold">Saldo:</span>
                  <span className="font-bold text-primary">{statsData.sedeStats.saldo}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
