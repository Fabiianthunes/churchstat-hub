import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft } from 'lucide-react';
import SedesTab from '@/components/admin/SedesTab';
import DistritosTab from '@/components/admin/DistritosTab';
import IgrejasTab from '@/components/admin/IgrejasTab';
import { AdminNav } from '@/components/AdminNav';

const Hierarquia = () => {
  const { userRole, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && userRole !== 'admin') {
      navigate('/');
    }
  }, [userRole, loading, navigate]);

  if (loading) {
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
          <h2 className="text-3xl font-bold mb-2">Gerenciar Hierarquia</h2>
          <p className="text-muted-foreground">Configure sedes, distritos e igrejas</p>
        </div>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Estrutura Organizacional</CardTitle>
            <CardDescription>
              Gerencie a hierarquia completa da organização
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="sedes" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="sedes">Sedes Regionais</TabsTrigger>
                <TabsTrigger value="distritos">Distritos</TabsTrigger>
                <TabsTrigger value="igrejas">Igrejas</TabsTrigger>
              </TabsList>
              
              <TabsContent value="sedes" className="mt-6">
                <SedesTab />
              </TabsContent>
              
              <TabsContent value="distritos" className="mt-6">
                <DistritosTab />
              </TabsContent>
              
              <TabsContent value="igrejas" className="mt-6">
                <IgrejasTab />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Hierarquia;
