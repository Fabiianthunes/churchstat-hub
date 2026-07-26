import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Users, UserCheck, UserMinus, GraduationCap, BookOpen, Church, Heart, TrendingUp, Calendar } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface StatsData {
  identificacao?: any;
  desligados?: any;
  resumo?: any;
  ministerioLeigo?: any;
  naoProfessos?: any;
  oficios?: any;
  escolaDominical?: any;
  ministerios?: any;
  expansao?: any;
}

export function ClerigoStatsDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [igrejaName, setIgrejaName] = useState<string>('');
  const [igrejaId, setIgrejaId] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [availableYears, setAvailableYears] = useState<number[]>([]);

  // Gerar lista de anos disponíveis (de 2020 até o ano atual)
  useEffect(() => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear; year >= 2020; year--) {
      years.push(year);
    }
    setAvailableYears(years);
  }, []);

  useEffect(() => {
    if (user) {
      fetchIgreja();
    }
  }, [user]);

  useEffect(() => {
    if (igrejaId) {
      fetchStats();
    }
  }, [igrejaId, selectedYear]);

  const fetchIgreja = async () => {
    try {
      const { data: igrejaData, error: igrejaError } = await supabase
        .from('igrejas')
        .select('id, nome')
        .eq('clerigo_responsavel_id', user?.id)
        .maybeSingle();

      if (igrejaError) {
        console.error('Erro ao buscar igreja:', igrejaError);
        setLoading(false);
        return;
      }

      if (!igrejaData) {
        setLoading(false);
        return;
      }

      setIgrejaName(igrejaData.nome);
      setIgrejaId(igrejaData.id);
    } catch (error) {
      console.error('Erro ao buscar igreja:', error);
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      const { data: statsData, error: statsError } = await supabase
        .from('estatisticas')
        .select('*')
        .eq('igreja_id', igrejaId)
        .eq('ano', selectedYear)
        .maybeSingle();

      if (statsError) {
        console.error('Erro ao buscar estatísticas:', statsError);
      }

      setStats(statsData || {});
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-muted-foreground">Carregando estatísticas...</p>
      </div>
    );
  }

  // Year selector component
  const YearSelector = () => (
    <div className="flex items-center gap-2">
      <Calendar className="w-4 h-4 text-muted-foreground" />
      <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
        <SelectTrigger className="w-[120px]">
          <SelectValue placeholder="Ano" />
        </SelectTrigger>
        <SelectContent>
          {availableYears.map((year) => (
            <SelectItem key={year} value={year.toString()}>
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  if (!stats || Object.keys(stats).length === 0) {
    return (
      <Card className="shadow-elegant">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Dashboard de Estatísticas</CardTitle>
              <CardDescription>
                {igrejaName ? `Igreja: ${igrejaName}` : 'Nenhuma igreja associada'}
              </CardDescription>
            </div>
            <YearSelector />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Church className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">
              Ainda não há estatísticas cadastradas para {selectedYear}.
            </p>
            <p className="text-sm text-muted-foreground">
              Preencha o formulário de estatísticas para visualizar o dashboard.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Os dados do banco usam snake_case, não camelCase
  const identificacao = (stats as any).identificacao || {};
  const desligados = (stats as any).desligados || {};
  const resumo = (stats as any).resumo || {};
  const ministerioLeigo = (stats as any).ministerio_leigo || {};
  const naoProfessos = (stats as any).nao_professos || {};
  const oficios = (stats as any).oficios || {};
  const escolaDominical = (stats as any).escola_dominical || {};
  const ministerios = (stats as any).ministerios || {};
  const expansao = (stats as any).expansao || {};

  // Helper function to safely extract numeric values
  const getNumericValue = (value: any): number => {
    if (typeof value === 'number') return value;
    if (typeof value === 'object' && value !== null) {
      return value.total || 0;
    }
    return 0;
  };

  // Campo 3.5 - Total Final (considera ajustes)
  const ajusteHomens = Number(resumo.ajuste?.homens) || 0;
  const ajusteMulheres = Number(resumo.ajuste?.mulheres) || 0;
  const totalMembrosAtuais = resumo.totalMembrosAtuais || { homens: 0, mulheres: 0, total: 0 };
  const totalFinal = (totalMembrosAtuais.homens + ajusteHomens) + (totalMembrosAtuais.mulheres + ajusteMulheres);
  
  const totalRecebidos = getNumericValue(identificacao.recebidos?.total);
  const totalDesligados = getNumericValue(desligados.total);
  const totalNaoProfessos = getNumericValue(naoProfessos.total);
  const totalED = getNumericValue(escolaDominical.total);

  return (
    <div className="space-y-6">
      <Card className="shadow-elegant border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <CardTitle className="text-2xl">Dashboard de Estatísticas {selectedYear}</CardTitle>
              <CardDescription className="text-base">
                {igrejaName && `Igreja: ${igrejaName}`}
              </CardDescription>
            </div>
            <YearSelector />
          </div>
        </CardHeader>
      </Card>

      {/* Seção 1, 2, 3 - Resumo Geral */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-card hover:shadow-elegant transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total de Membros
            </CardTitle>
            <Users className="w-5 h-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalFinal}</div>
            <p className="text-xs text-muted-foreground mt-1">Campo 3.5 - Total Final</p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elegant transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Recebidos em {selectedYear}
            </CardTitle>
            <UserCheck className="w-5 h-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalRecebidos}</div>
            <p className="text-xs text-muted-foreground mt-1">Novos membros</p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elegant transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Desligados em {selectedYear}
            </CardTitle>
            <UserMinus className="w-5 h-5 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalDesligados}</div>
            <p className="text-xs text-muted-foreground mt-1">Saídas</p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elegant transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Não Professos
            </CardTitle>
            <Heart className="w-5 h-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalNaoProfessos}</div>
            <p className="text-xs text-muted-foreground mt-1">Seção 5</p>
          </CardContent>
        </Card>
      </div>

      {/* Seção 4 - Ministério Leigo */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary" />
            Ministério Leigo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Evangelistas {selectedYear}</p>
              <p className="text-2xl font-bold">
                {getNumericValue(ministerioLeigo.evangelistas2025)}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Evangelistas Anteriores</p>
              <p className="text-2xl font-bold">
                {getNumericValue(ministerioLeigo.evangelistasAnteriores)}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Pastores Acadêmicos</p>
              <p className="text-2xl font-bold">
                {getNumericValue(ministerioLeigo.pastoresAcademicos)}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Estudantes de Teologia</p>
              <p className="text-2xl font-bold">
                {getNumericValue(ministerioLeigo.estudantesTeologia)}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Missionários</p>
              <p className="text-2xl font-bold">
                {getNumericValue(ministerioLeigo.missionarios)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seção 6 - Ofícios */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Church className="w-5 h-5 text-primary" />
            Ofícios Religiosos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Batismos Infantis</p>
              <p className="text-3xl font-bold">{getNumericValue(oficios.batismos)}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Ofícios Fúnebres</p>
              <p className="text-3xl font-bold">{getNumericValue(oficios.funebres)}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Ofícios Matrimoniais</p>
              <p className="text-3xl font-bold">{oficios.matrimoniais || 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seção 8 e 9 - Escola Dominical */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Escola Dominical
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Total Geral de Matriculados</span>
              <span className="text-2xl font-bold">{escolaDominical.total?.total || 0}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex justify-between bg-muted/30 p-2 rounded">
                <span className="text-muted-foreground">Total Homens:</span>
                <span className="font-semibold">{escolaDominical.total?.homens || 0}</span>
              </div>
              <div className="flex justify-between bg-muted/30 p-2 rounded">
                <span className="text-muted-foreground">Total Mulheres:</span>
                <span className="font-semibold">{escolaDominical.total?.mulheres || 0}</span>
              </div>
            </div>
            
            <div className="border-t pt-4">
              <p className="text-sm font-medium mb-3">Detalhamento por Categoria</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div className="bg-muted/20 p-3 rounded-lg">
                  <p className="text-muted-foreground font-medium">8.1 - Crianças</p>
                  <div className="flex justify-between mt-1">
                    <span>H: {escolaDominical.criancas?.homens || 0}</span>
                    <span>M: {escolaDominical.criancas?.mulheres || 0}</span>
                    <span className="font-bold">T: {escolaDominical.criancas?.total || 0}</span>
                  </div>
                </div>
                <div className="bg-muted/20 p-3 rounded-lg">
                  <p className="text-muted-foreground font-medium">8.2 - Juvenis</p>
                  <div className="flex justify-between mt-1">
                    <span>H: {escolaDominical.juvenis?.homens || 0}</span>
                    <span>M: {escolaDominical.juvenis?.mulheres || 0}</span>
                    <span className="font-bold">T: {escolaDominical.juvenis?.total || 0}</span>
                  </div>
                </div>
                <div className="bg-muted/20 p-3 rounded-lg">
                  <p className="text-muted-foreground font-medium">8.3 - Jovens</p>
                  <div className="flex justify-between mt-1">
                    <span>H: {escolaDominical.jovens?.homens || 0}</span>
                    <span>M: {escolaDominical.jovens?.mulheres || 0}</span>
                    <span className="font-bold">T: {escolaDominical.jovens?.total || 0}</span>
                  </div>
                </div>
                <div className="bg-muted/20 p-3 rounded-lg">
                  <p className="text-muted-foreground font-medium">8.4 - Adultos</p>
                  <div className="flex justify-between mt-1">
                    <span>H: {escolaDominical.adultos?.homens || 0}</span>
                    <span>M: {escolaDominical.adultos?.mulheres || 0}</span>
                    <span className="font-bold">T: {escolaDominical.adultos?.total || 0}</span>
                  </div>
                </div>
                <div className="bg-muted/20 p-3 rounded-lg">
                  <p className="text-muted-foreground font-medium">8.5 - Oficiais/Professores</p>
                  <div className="flex justify-between mt-1">
                    <span>H: {escolaDominical.oficiaisProfessores?.homens || 0}</span>
                    <span>M: {escolaDominical.oficiaisProfessores?.mulheres || 0}</span>
                    <span className="font-bold">T: {escolaDominical.oficiaisProfessores?.total || 0}</span>
                  </div>
                </div>
                <div className="bg-muted/20 p-3 rounded-lg">
                  <p className="text-muted-foreground font-medium">8.6 - Outras Classes</p>
                  <div className="flex justify-between mt-1">
                    <span>H: {escolaDominical.outras?.homens || 0}</span>
                    <span>M: {escolaDominical.outras?.mulheres || 0}</span>
                    <span className="font-bold">T: {escolaDominical.outras?.total || 0}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm font-medium mb-3">Seção 9 - Quantidade de ED</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <p className="text-muted-foreground text-xs">9.1 - EDs existentes</p>
                  <p className="text-xl font-bold">{escolaDominical.quantidadeED || 0}</p>
                </div>
                <div className="bg-primary/10 p-3 rounded-lg">
                  <p className="text-muted-foreground text-xs">9.2 - Assistência média</p>
                  <p className="text-xl font-bold">{escolaDominical.assistenciaMedia || 0}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seção 14 - Expansão Missionária */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Expansão Missionária
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Pontos Missionários</p>
              <p className="text-2xl font-bold">{expansao.pontosMissionarios || 0}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Congregações</p>
              <p className="text-2xl font-bold">{expansao.congregacoes || 0}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Grupos de Estudo</p>
              <p className="text-2xl font-bold">{expansao.gruposEstudoBiblico || 0}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Células</p>
              <p className="text-2xl font-bold">{expansao.celulas || 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seção 13 - Ministérios */}
      {ministerios && Object.keys(ministerios).length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Ministérios {selectedYear}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-sm">
              {Object.entries(ministerios).map(([key, value]: [string, any]) => {
                if (typeof value === 'object' && value.quantos !== undefined) {
                  return (
                    <div key={key} className="space-y-1">
                      <p className="text-muted-foreground capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      <p className="font-semibold">{value.quantos} ministérios</p>
                      <p className="text-xs text-muted-foreground">{value.pessoas || 0} pessoas</p>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
