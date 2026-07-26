import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { logout } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Church, Users, Building2, MapPin, LogOut, UserCheck, BarChart3, AlertCircle } from 'lucide-react';
import { AdminNav } from '@/components/AdminNav';
import { ClerigoNav } from '@/components/ClerigoNav';
import { StatsCharts } from '@/components/dashboard/StatsCharts';
import { AdminDashboard } from '@/components/dashboard/AdminDashboard';
import { ClerigoStatsDashboard } from '@/components/dashboard/ClerigoStatsDashboard';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Stats {
  igrejas: number;
  distritos: number;
  sedes: number;
  clerigos: number;
}

interface ClerigoStatus {
  hasChurch: boolean;
  churchName: string | null;
}

const Dashboard = () => {
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [stats, setStats] = useState<Stats>({ igrejas: 0, distritos: 0, sedes: 0, clerigos: 0 });
  const [loadingStats, setLoadingStats] = useState(true);
  const [clerigoStatus, setClerigoStatus] = useState<ClerigoStatus>({ hasChurch: false, churchName: null });

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchStats();
      if (userRole === "clerigo") {
        checkClerigoChurch();
      }
    }
  }, [user, userRole]);

  const checkClerigoChurch = async () => {
    try {
      const { data, error } = await supabase
        .from("igrejas")
        .select("id, nome")
        .eq("clerigo_responsavel_id", user?.id)
        .maybeSingle();

      if (error) throw error;

      setClerigoStatus({
        hasChurch: !!data,
        churchName: data?.nome || null
      });
    } catch (error) {
      console.error("Erro ao verificar igreja do clérigo:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const [igrejasRes, distritosRes, sedesRes, clerigosRes] = await Promise.all([
        supabase.from('igrejas').select('id', { count: 'exact', head: true }),
        supabase.from('distritos').select('id', { count: 'exact', head: true }),
        supabase.from('sede_regional').select('id', { count: 'exact', head: true }),
        supabase.from('user_roles').select('id', { count: 'exact', head: true }).eq('role', 'clerigo'),
      ]);

      setStats({
        igrejas: igrejasRes.count || 0,
        distritos: distritosRes.count || 0,
        sedes: sedesRes.count || 0,
        clerigos: clerigosRes.count || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleLogout = async () => {
    const { error } = await logout();
    if (!error) {
      toast({
        title: "Logout realizado",
        description: "Até logo!",
      });
      navigate('/auth');
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Navigation */}
      {userRole === 'admin' && <AdminNav />}
      {userRole === 'clerigo' && <ClerigoNav />}
      
      {/* Header */}
      <header className="border-b bg-card shadow-card" style={{ marginTop: '3.5rem' }}>
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-accent rounded-full flex items-center justify-center">
              <Church className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Sistema de Estatísticas Eclesiásticas</h1>
              <p className="text-sm text-muted-foreground">
                {userRole === 'admin' ? 'Administrador' : 'Clérigo'}
              </p>
            </div>
          </div>
          <Button onClick={handleLogout} variant="outline" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Painel de Controle</h2>
          <p className="text-muted-foreground">Visão geral do sistema</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-card hover:shadow-elegant transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Igrejas
              </CardTitle>
              <Church className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {loadingStats ? '...' : stats.igrejas}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-elegant transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Distritos
              </CardTitle>
              <MapPin className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {loadingStats ? '...' : stats.distritos}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-elegant transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Sedes Regionais
              </CardTitle>
              <Building2 className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {loadingStats ? '...' : stats.sedes}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-elegant transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Clérigos Cadastrados
              </CardTitle>
              <Users className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {loadingStats ? '...' : stats.clerigos}
              </div>
            </CardContent>
          </Card>
        </div>


        {/* Admin View */}
        {userRole === 'admin' && (
          <AdminDashboard />
        )}

        {/* Clérigo View */}
        {userRole === 'clerigo' && (
          <div className="space-y-6">
            {/* Alerta de Status */}
            {!clerigoStatus.hasChurch ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Acesso às Estatísticas Não Disponível</AlertTitle>
                <AlertDescription>
                  Você não está vinculado a nenhuma igreja no sistema. Entre em contato com o administrador para vincular sua conta a uma igreja e poder registrar estatísticas.
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="border-primary/50 bg-primary/5">
                <Church className="h-4 w-4" />
                <AlertTitle>Igreja Vinculada</AlertTitle>
                <AlertDescription>
                  Você está vinculado à igreja: <strong>{clerigoStatus.churchName}</strong>
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <Card className={`shadow-elegant hover:shadow-glow transition-all border-primary/20 ${!clerigoStatus.hasChurch ? 'opacity-50' : ''}`}>
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-gradient-accent rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Preencher Estatísticas</CardTitle>
                      <CardDescription>Registre dados das suas igrejas</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {clerigoStatus.hasChurch 
                      ? "Acesse o formulário completo para registrar todas as informações estatísticas das igrejas sob sua responsabilidade."
                      : "Vinculação a uma igreja necessária para acessar o formulário de estatísticas."}
                  </p>
                  <Button 
                    variant="default" 
                    className="w-full"
                    size="lg"
                    onClick={() => navigate('/estatisticas')}
                    disabled={!clerigoStatus.hasChurch}
                  >
                    {clerigoStatus.hasChurch ? 'Abrir Formulário' : 'Indisponível'}
                  </Button>
                </CardContent>
              </Card>

              <Card className="shadow-elegant hover:shadow-glow transition-all border-primary/20">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-gradient-accent rounded-lg flex items-center justify-center">
                      <Church className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Minhas Igrejas</CardTitle>
                      <CardDescription>Informações e dados</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Visualize gráficos e relatórios das estatísticas já submetidas pelas suas igrejas.
                  </p>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    size="lg"
                    onClick={() => navigate('/estatisticas')}
                  >
                    Ver Relatórios
                  </Button>
                </CardContent>
              </Card>
            </div>

            <ClerigoStatsDashboard />
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
