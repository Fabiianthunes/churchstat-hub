import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, ArrowLeft, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { exportStatisticsToExcel } from "@/lib/excelExport";
import { IdentificacaoTab } from "@/components/estatisticas/IdentificacaoTab";
import { DesligadosTab } from "@/components/estatisticas/DesligadosTab";
import { ResumoTab } from "@/components/estatisticas/ResumoTab";
import { MinisterioLeigoTab } from "@/components/estatisticas/MinisterioLeigoTab";
import { NaoProfessosTab } from "@/components/estatisticas/NaoProfessosTab";
import { OficiosTab } from "@/components/estatisticas/OficiosTab";
import { SociedadesTab } from "@/components/estatisticas/SociedadesTab";
import { EscolaDominicalTab } from "@/components/estatisticas/EscolaDominicalTab";
import { AcaoSocialTab } from "@/components/estatisticas/AcaoSocialTab";
import { ProjetosSociaisTab } from "@/components/estatisticas/ProjetosSociaisTab";
import { MinisteriosTab } from "@/components/estatisticas/MinisteriosTab";
import { ProjetoEducacionalTab } from "@/components/estatisticas/ProjetoEducacionalTab";
import { ExpansaoTab } from "@/components/estatisticas/ExpansaoTab";
import { PublicacoesTab } from "@/components/estatisticas/PublicacoesTab";
import { MaterialEnsinoTab } from "@/components/estatisticas/MaterialEnsinoTab";
import { PropriedadesTab } from "@/components/estatisticas/PropriedadesTab";
import { HistoricoDialog } from "@/components/estatisticas/HistoricoDialog";
import { RevisaoTab } from "@/components/estatisticas/RevisaoTab";

export default function Estatisticas() {
  const { user, userRole } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("identificacao");
  const [igrejas, setIgrejas] = useState<any[]>([]);
  const [selectedIgreja, setSelectedIgreja] = useState<string>("");
  const [selectedIgrejaData, setSelectedIgrejaData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [existingStats, setExistingStats] = useState<any>(null);

  const form = useForm<any>({
    defaultValues: {
      ano: undefined,
      identificacao: {},
      desligados: {},
      resumo: {},
      ministerioLeigo: {},
      naoProfessos: {},
      oficios: {},
      sociedades: {},
      escolaDominical: {},
      acaoSocial: {},
      projetosSociais: {},
      projetoEducacional: {},
      ministerios: {},
      expansao: {},
      publicacoes: {},
      materialEnsino: {},
      propriedades: {},
    },
  });

  const ano = form.watch("ano");

  // Carregar igrejas disponíveis
  useEffect(() => {
    async function loadIgrejas() {
      try {
        let query = supabase
          .from("igrejas")
          .select(`
            id, 
            nome,
            clerigo_responsavel_id,
            profiles!igrejas_clerigo_responsavel_id_fkey(nome),
            distrito_id,
            distritos!igrejas_distrito_id_fkey(nome)
          `);
        
        // Se não for admin, mostrar apenas suas igrejas
        if (userRole !== "admin") {
          query = query.eq("clerigo_responsavel_id", user?.id);
        }
        
        const { data, error } = await query.order("nome");
        
        if (error) throw error;
        setIgrejas(data || []);
        
        // Mostrar aviso se clérigo não tem igrejas vinculadas
        if (userRole === "clerigo" && (!data || data.length === 0)) {
          toast.error("Você não está vinculado a nenhuma igreja. Entre em contato com o administrador do sistema.");
        }
        
        // Se só tem uma igreja, selecionar automaticamente
        if (data?.length === 1) {
          setSelectedIgreja(data[0].id);
          setSelectedIgrejaData(data[0]);
        }
      } catch (error: any) {
        toast.error("Erro ao carregar igrejas: " + error.message);
      }
    }
    
    if (user) {
      loadIgrejas();
    }
  }, [user, userRole]);

  // Atualizar dados da igreja selecionada
  useEffect(() => {
    if (selectedIgreja) {
      const igrejaData = igrejas.find(i => i.id === selectedIgreja);
      setSelectedIgrejaData(igrejaData);
    }
  }, [selectedIgreja, igrejas]);

  // Carregar dados existentes quando igreja e ano mudarem
  useEffect(() => {
    async function loadExistingData() {
      if (!selectedIgreja || !ano) return;
      
      try {
        const { data, error } = await supabase
          .from("estatisticas")
          .select("*")
          .eq("igreja_id", selectedIgreja)
          .eq("ano", ano)
          .maybeSingle();
        
        if (error) throw error;
        
        if (data) {
          setExistingStats(data);
          // Preencher formulário com dados existentes
          form.reset({
            ano: data.ano,
            identificacao: data.identificacao,
            desligados: data.desligados,
            resumo: data.resumo,
            ministerioLeigo: data.ministerio_leigo,
            naoProfessos: data.nao_professos,
            oficios: data.oficios,
            sociedades: data.sociedades,
            escolaDominical: data.escola_dominical,
            acaoSocial: data.acao_social,
            projetosSociais: data.projetos_sociais,
            projetoEducacional: data.projeto_educacional,
            ministerios: data.ministerios,
            expansao: data.expansao,
            publicacoes: data.publicacoes,
            materialEnsino: data.material_ensino,
            propriedades: data.propriedades,
          });
          toast.info("Dados existentes carregados");
        } else {
          setExistingStats(null);
          form.reset({ ano });
        }
      } catch (error: any) {
        toast.error("Erro ao carregar dados: " + error.message);
      }
    }
    
    loadExistingData();
  }, [selectedIgreja, ano, form]);

  const handleSave = async (status: 'rascunho' | 'enviada') => {
    if (!selectedIgreja) {
      toast.error("Selecione uma igreja");
      return;
    }
    if (!ano) {
      toast.error("Selecione o ano de referência");
      return;
    }

    setLoading(true);
    try {
      const data = form.getValues();
      
      // Recalcular resumo.totalMembrosAtuais a partir dos dados fonte
      const identificacao = data.identificacao || {};
      const desligados = data.desligados || {};
      const resumo = data.resumo || {};
      
      const totalAnoAnterior = identificacao.totalAnoAnterior || { homens: 0, mulheres: 0, total: 0 };
      const recebidosTotal = identificacao.recebidos?.total || { homens: 0, mulheres: 0, total: 0 };
      const desligadosTotal = desligados.total || { homens: 0, mulheres: 0, total: 0 };
      
      const membrosHomens = (Number(totalAnoAnterior.homens) || 0) + (Number(recebidosTotal.homens) || 0) - (Number(desligadosTotal.homens) || 0);
      const membrosMulheres = (Number(totalAnoAnterior.mulheres) || 0) + (Number(recebidosTotal.mulheres) || 0) - (Number(desligadosTotal.mulheres) || 0);
      
      resumo.totalMembrosAtuais = {
        homens: membrosHomens,
        mulheres: membrosMulheres,
        total: membrosHomens + membrosMulheres
      };

      // Recalcular não professos para garantir consistência dos totais
      const naoProfessos = data.naoProfessos || {};
      const npCriancasHomens = Number(naoProfessos.criancas?.homens) || 0;
      const npCriancasMulheres = Number(naoProfessos.criancas?.mulheres) || 0;
      const npCriancasTotal = npCriancasHomens + npCriancasMulheres;
      const npJuvenisHomens = Number(naoProfessos.juvenisAdultos?.homens) || 0;
      const npJuvenisMulheres = Number(naoProfessos.juvenisAdultos?.mulheres) || 0;
      const npJuvenisTotal = npJuvenisHomens + npJuvenisMulheres;
      const npTotalHomens = npCriancasHomens + npJuvenisHomens;
      const npTotalMulheres = npCriancasMulheres + npJuvenisMulheres;
      const npTotalGeral = npTotalHomens + npTotalMulheres;

      const naoProfessosCorrigido = {
        ...naoProfessos,
        criancas: {
          ...(naoProfessos.criancas || {}),
          homens: npCriancasHomens,
          mulheres: npCriancasMulheres,
          total: npCriancasTotal,
        },
        juvenisAdultos: {
          ...(naoProfessos.juvenisAdultos || {}),
          homens: npJuvenisHomens,
          mulheres: npJuvenisMulheres,
          total: npJuvenisTotal,
        },
        total: {
          homens: npTotalHomens,
          mulheres: npTotalMulheres,
          total: npTotalGeral,
        },
      };
      
      const estatisticaData = {
        ano: data.ano,
        igreja_id: selectedIgreja,
        criado_por: user?.id,
        status,
        identificacao: identificacao,
        desligados: desligados,
        resumo: resumo,
        ministerio_leigo: data.ministerioLeigo || {},
        nao_professos: naoProfessosCorrigido,
        oficios: data.oficios || {},
        sociedades: data.sociedades || {},
        escola_dominical: data.escolaDominical || {},
        acao_social: data.acaoSocial || {},
        projetos_sociais: data.projetosSociais || {},
        projeto_educacional: data.projetoEducacional || {},
        ministerios: data.ministerios || {},
        expansao: data.expansao || {},
        publicacoes: data.publicacoes || {},
        material_ensino: data.materialEnsino || {},
        propriedades: data.propriedades || {},
      };

      if (existingStats) {
        // Atualizar
        const { error } = await supabase
          .from("estatisticas")
          .update(estatisticaData)
          .eq("id", existingStats.id);
        
        if (error) throw error;
        toast.success(status === 'rascunho' ? "Rascunho salvo com sucesso!" : "Estatística enviada com sucesso!");
      } else {
        // Criar novo
        const { error } = await supabase
          .from("estatisticas")
          .insert(estatisticaData);
        
        if (error) throw error;
        toast.success(status === 'rascunho' ? "Rascunho salvo com sucesso!" : "Estatística enviada com sucesso!");
      }

      // Recarregar dados após salvar
      const { data: updatedStats } = await supabase
        .from("estatisticas")
        .select("*")
        .eq("igreja_id", selectedIgreja)
        .eq("ano", data.ano)
        .maybeSingle();
      
      if (updatedStats) {
        setExistingStats(updatedStats);
      }
    } catch (error: any) {
      toast.error("Erro ao salvar: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    await handleSave('enviada');
  };

  const exportToXLSX = () => {
    if (!selectedIgreja) {
      toast.error("Selecione uma igreja para exportar");
      return;
    }

    try {
      const formData = form.getValues();
      const churchName = selectedIgrejaData?.nome || "Igreja";
      const clerigoName = selectedIgrejaData?.profiles?.nome || undefined;
      const distritoName = selectedIgrejaData?.distritos?.nome || undefined;
      
      exportStatisticsToExcel(formData, churchName, clerigoName, distritoName);
      toast.success("Arquivo exportado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar:", error);
      toast.error("Erro ao exportar arquivo Excel");
    }
  };

  // Mostrar mensagem se não houver igrejas para clérigos
  if (userRole === "clerigo" && igrejas.length === 0) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Acesso Restrito</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-muted-foreground">
              Você não está vinculado a nenhuma igreja no sistema.
            </p>
            <p className="text-center text-sm text-muted-foreground">
              Entre em contato com o administrador do sistema para vincular sua conta a uma igreja e poder registrar estatísticas.
            </p>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate(-1)}
                className="shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <CardTitle className="text-3xl">Formulário de Estatísticas</CardTitle>
            </div>
            <Button
              variant="outline"
              onClick={exportToXLSX}
              disabled={!selectedIgreja}
              className="shrink-0"
            >
              <Download className="mr-2 h-4 w-4" />
              Exportar Excel
            </Button>
          </div>
          
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Seleção de Igreja */}
            <div>
              <Label htmlFor="igreja">Igreja *</Label>
              <Select value={selectedIgreja} onValueChange={setSelectedIgreja}>
                <SelectTrigger id="igreja" className="mt-2">
                  <SelectValue placeholder="Selecione uma igreja" />
                </SelectTrigger>
                <SelectContent>
                  {igrejas.map((igreja) => (
                    <SelectItem key={igreja.id} value={igreja.id}>
                      {igreja.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Ano de Referência */}
            <div>
              <Label htmlFor="ano">Ano de Referência *</Label>
              <Select 
                value={ano ? ano.toString() : ""} 
                onValueChange={(value) => form.setValue("ano", parseInt(value))}
              >
                <SelectTrigger id="ano" className="mt-2">
                  <SelectValue placeholder="Selecione o ano" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: new Date().getFullYear() - 2019 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            {existingStats && (
              <div className="p-3 bg-primary/10 rounded-md flex-1">
                <p className="text-sm font-medium">
                  Editando estatísticas existentes • Última atualização:{" "}
                  {new Date(existingStats.updated_at).toLocaleDateString("pt-BR")}
                </p>
              </div>
            )}
            <div className={existingStats ? "ml-4" : ""}>
              <HistoricoDialog
                igrejaId={selectedIgreja}
                onLoadStats={(stats) => {
                  setExistingStats(stats);
                  form.reset({
                    ano: stats.ano,
                    identificacao: stats.identificacao,
                    desligados: stats.desligados,
                    resumo: stats.resumo,
                    ministerioLeigo: stats.ministerio_leigo,
                    naoProfessos: stats.nao_professos,
                    oficios: stats.oficios,
                    sociedades: stats.sociedades,
                    escolaDominical: stats.escola_dominical,
                    acaoSocial: stats.acao_social,
                    projetosSociais: stats.projetos_sociais,
                    projetoEducacional: stats.projeto_educacional,
                    ministerios: stats.ministerios,
                    expansao: stats.expansao,
                    publicacoes: stats.publicacoes,
                    materialEnsino: stats.material_ensino,
                    propriedades: stats.propriedades,
                  });
                }}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {!selectedIgreja || !ano ? (
            <div className="text-center py-12 space-y-3">
              <p className="text-lg font-medium text-muted-foreground">
                Selecione a igreja e o ano de referência para iniciar o lançamento.
              </p>
              <p className="text-sm text-muted-foreground">
                {!selectedIgreja && !ano 
                  ? "É necessário informar a igreja e o ano." 
                  : !selectedIgreja 
                    ? "Selecione a igreja." 
                    : "Selecione o ano de referência."}
              </p>
            </div>
          ) : (
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-4 lg:grid-cols-7 gap-2 h-auto mb-6">
                <TabsTrigger value="identificacao">Identificação</TabsTrigger>
                <TabsTrigger value="desligados">Desligados</TabsTrigger>
                <TabsTrigger value="resumo">Resumo</TabsTrigger>
                <TabsTrigger value="ministerio">Ministério Leigo</TabsTrigger>
                <TabsTrigger value="naoprofessos">Não Professos</TabsTrigger>
                <TabsTrigger value="oficios">Ofícios</TabsTrigger>
                <TabsTrigger value="sociedades">Sociedades</TabsTrigger>
                <TabsTrigger value="escoladominical">Escola Dominical</TabsTrigger>
                <TabsTrigger value="acaosocial">Ação Social (AMAS)</TabsTrigger>
                <TabsTrigger value="projetossociais">Projetos Sociais</TabsTrigger>
                <TabsTrigger value="projetoeducacional">Projeto Educacional</TabsTrigger>
                <TabsTrigger value="ministerios">Ministérios</TabsTrigger>
                <TabsTrigger value="expansao">Expansão</TabsTrigger>
                <TabsTrigger value="publicacoes">Publicações</TabsTrigger>
                <TabsTrigger value="materialensino">Material Ensino</TabsTrigger>
                <TabsTrigger value="propriedades">Propriedades</TabsTrigger>
                <TabsTrigger value="revisao">Revisão</TabsTrigger>
              </TabsList>

              <TabsContent value="identificacao">
                <IdentificacaoTab form={form} />
                <div className="flex justify-end mt-4">
                  <Button type="button" onClick={() => setActiveTab("desligados")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="desligados">
                <DesligadosTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("identificacao")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("resumo")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="resumo">
                <ResumoTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("desligados")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("ministerio")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="ministerio">
                <MinisterioLeigoTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("resumo")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("naoprofessos")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="naoprofessos">
                <NaoProfessosTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("ministerio")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("oficios")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="oficios">
                <OficiosTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("naoprofessos")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("sociedades")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="sociedades">
                <SociedadesTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("oficios")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("escoladominical")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="escoladominical">
                <EscolaDominicalTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("sociedades")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("acaosocial")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="acaosocial">
                <AcaoSocialTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("escoladominical")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("projetossociais")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="projetossociais">
                <ProjetosSociaisTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("acaosocial")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("projetoeducacional")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="projetoeducacional">
                <ProjetoEducacionalTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("projetossociais")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("ministerios")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="ministerios">
                <MinisteriosTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("projetoeducacional")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("expansao")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="expansao">
                <ExpansaoTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("ministerios")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("publicacoes")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="publicacoes">
                <PublicacoesTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("expansao")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("materialensino")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="materialensino">
                <MaterialEnsinoTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("publicacoes")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("propriedades")}>
                    Avançar <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="propriedades">
                <PropriedadesTab form={form} />
                <div className="flex justify-between mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("materialensino")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("revisao")}>
                    Avançar para Revisão <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="revisao">
                <RevisaoTab 
                  form={form} 
                  churchName={selectedIgrejaData?.nome}
                  clerigoName={selectedIgrejaData?.profiles?.nome}
                  distritoName={selectedIgrejaData?.distritos?.nome}
                />
                <div className="flex flex-col sm:flex-row justify-between gap-4 mt-4">
                  <Button type="button" variant="outline" onClick={() => setActiveTab("propriedades")}>
                    <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
                  </Button>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => handleSave('rascunho')}
                      disabled={loading}
                    >
                      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Salvar Rascunho
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading}
                    >
                      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Enviar Estatística
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

          </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
