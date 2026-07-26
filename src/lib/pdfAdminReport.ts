import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface IgrejaData {
  nome: string;
  membros: number;
  entradas: number;
  saidas: number;
  status: string;
}

interface DistritoData {
  nome: string;
  sede: string;
  igrejas: number;
  igrejasTotal: number;
  membros: number;
  entradas: number;
  saidas: number;
  igrejasLista: IgrejaData[];
}

interface SedeData {
  nome: string;
  igrejas: number;
  membros: number;
  entradas: number;
  saidas: number;
}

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
  sedesData: SedeData[];
  distritosData: DistritoData[];
  topIgrejas: Array<{
    nome: string;
    distrito: string;
    membros: number;
  }>;
}

interface EstatisticaCompleta {
  igreja: string;
  distrito: string;
  sede: string;
  status: string;
  identificacao: any;
  resumo: any;
  desligados: any;
  ministerioLeigo: any;
  naoProfessos: any;
  oficios: any;
  sociedades: any;
  escolaDominical: any;
  acaoSocial: any;
  projetosSociais: any;
  projetoEducacional: any;
  ministerios: any;
  expansao: any;
  publicacoes: any;
  materialEnsino: any;
  propriedades: any;
}

const getValue = (obj: any, path: string, defaultValue: number = 0): number => {
  try {
    const value = path.split('.').reduce((acc, key) => acc?.[key], obj);
    return Number(value) || defaultValue;
  } catch {
    return defaultValue;
  }
};

export function exportAdminDashboardToPDF(
  stats: ConsolidatedStats,
  estatisticasCompletas: EstatisticaCompleta[],
  ano: number,
  filtroSede?: string,
  filtroDistrito?: string
) {
  const doc = new jsPDF();
  let yPosition = 20;
  
  // Função para adicionar nova página se necessário
  const checkNewPage = (requiredSpace: number = 40) => {
    if (yPosition > 270 - requiredSpace) {
      doc.addPage();
      yPosition = 20;
    }
  };

  // ========== CAPA ==========
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('Relatório Consolidado de Estatísticas', 105, 50, { align: 'center' });
  
  doc.setFontSize(16);
  doc.text('Dashboard Administrativo', 105, 65, { align: 'center' });
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`Ano: ${ano}`, 105, 85, { align: 'center' });
  
  if (filtroSede && filtroSede !== 'todas') {
    doc.text(`Sede Regional: ${filtroSede}`, 105, 95, { align: 'center' });
  }
  if (filtroDistrito && filtroDistrito !== 'todos') {
    doc.text(`Distrito: ${filtroDistrito}`, 105, 105, { align: 'center' });
  }
  
  doc.setFontSize(10);
  doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 105, 130, { align: 'center' });

  // ========== PÁGINA 2: RESUMO EXECUTIVO ==========
  doc.addPage();
  yPosition = 20;
  
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Resumo Executivo', 14, yPosition);
  yPosition += 15;

  // Cards de resumo
  autoTable(doc, {
    startY: yPosition,
    head: [['Indicador', 'Valor']],
    body: [
      ['Total de Sedes Regionais', stats.totalSedes.toString()],
      ['Total de Distritos', stats.totalDistritos.toString()],
      ['Total de Igrejas', stats.totalIgrejas.toString()],
      ['Total de Membros', stats.totalMembros.toLocaleString('pt-BR')],
      ['Total de Entradas', stats.totalEntradas.toLocaleString('pt-BR')],
      ['Total de Saídas', stats.totalSaidas.toLocaleString('pt-BR')],
      ['Saldo (Entradas - Saídas)', stats.saldoTotal.toLocaleString('pt-BR')],
      ['Estatísticas Esperadas', stats.estatisticasEsperadas.toString()],
      ['Estatísticas Enviadas', stats.estatisticasEnviadas.toString()],
      ['Estatísticas Pendentes (Rascunho)', stats.estatisticasPendentes.toString()],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
    styles: { fontSize: 11 },
  });
  yPosition = (doc as any).lastAutoTable.finalY + 15;

  // Taxa de submissão
  const taxaSubmissao = stats.estatisticasEsperadas > 0 
    ? ((stats.estatisticasEnviadas / stats.estatisticasEsperadas) * 100).toFixed(1)
    : '0';
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Porcentagem de estatísticas enviadas: ${taxaSubmissao}%`, 14, yPosition);
  yPosition += 15;

  // ========== DADOS POR SEDE REGIONAL ==========
  checkNewPage(60);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Dados por Sede Regional', 14, yPosition);
  yPosition += 10;

  const sedesTableData = stats.sedesData.map(sede => [
    sede.nome,
    sede.igrejas.toString(),
    sede.membros.toLocaleString('pt-BR'),
    sede.entradas.toLocaleString('pt-BR'),
    sede.saidas.toLocaleString('pt-BR'),
    (sede.entradas - sede.saidas).toLocaleString('pt-BR'),
  ]);

  autoTable(doc, {
    startY: yPosition,
    head: [['Sede Regional', 'Igrejas', 'Membros', 'Entradas', 'Saídas', 'Saldo']],
    body: sedesTableData,
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
    styles: { fontSize: 9 },
  });
  yPosition = (doc as any).lastAutoTable.finalY + 15;

  // ========== DADOS POR DISTRITO ==========
  doc.addPage();
  yPosition = 20;
  
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Dados por Distrito', 14, yPosition);
  yPosition += 10;

  const distritosTableData = stats.distritosData.map(distrito => [
    distrito.nome,
    distrito.sede,
    `${distrito.igrejas}/${distrito.igrejasTotal}`,
    distrito.membros.toLocaleString('pt-BR'),
    distrito.entradas.toLocaleString('pt-BR'),
    distrito.saidas.toLocaleString('pt-BR'),
    (distrito.entradas - distrito.saidas).toLocaleString('pt-BR'),
  ]);

  autoTable(doc, {
    startY: yPosition,
    head: [['Distrito', 'Sede', 'Igrejas (c/ estat.)', 'Membros', 'Entradas', 'Saídas', 'Saldo']],
    body: distritosTableData,
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
    styles: { fontSize: 8 },
  });
  yPosition = (doc as any).lastAutoTable.finalY + 15;

  // ========== TOP 10 IGREJAS ==========
  checkNewPage(80);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Top 10 Igrejas por Número de Membros', 14, yPosition);
  yPosition += 10;

  const topIgrejasData = stats.topIgrejas.slice(0, 10).map((igreja, index) => [
    `${index + 1}º`,
    igreja.nome,
    igreja.distrito,
    igreja.membros.toLocaleString('pt-BR'),
  ]);

  autoTable(doc, {
    startY: yPosition,
    head: [['Posição', 'Igreja', 'Distrito', 'Membros']],
    body: topIgrejasData,
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
    styles: { fontSize: 10 },
  });
  yPosition = (doc as any).lastAutoTable.finalY + 20;

  // ========== DETALHAMENTO POR DISTRITO COM IGREJAS ==========
  doc.addPage();
  yPosition = 20;
  
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Detalhamento por Distrito e Igrejas', 14, yPosition);
  yPosition += 15;

  for (const distrito of stats.distritosData) {
    checkNewPage(50);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`${distrito.nome} (${distrito.sede})`, 14, yPosition);
    yPosition += 5;

    if (distrito.igrejasLista && distrito.igrejasLista.length > 0) {
      const igrejasData = distrito.igrejasLista.map(igreja => [
        igreja.nome,
        igreja.membros.toLocaleString('pt-BR'),
        igreja.entradas.toLocaleString('pt-BR'),
        igreja.saidas.toLocaleString('pt-BR'),
        igreja.status === 'enviada' ? 'Enviada' : igreja.status === 'rascunho' ? 'Rascunho' : 'Pendente',
      ]);

      autoTable(doc, {
        startY: yPosition,
        head: [['Igreja', 'Membros', 'Entradas', 'Saídas', 'Status']],
        body: igrejasData,
        theme: 'striped',
        headStyles: { fillColor: [100, 100, 100], fontSize: 8 },
        styles: { fontSize: 8 },
        margin: { left: 14 },
      });
      yPosition = (doc as any).lastAutoTable.finalY + 10;
    } else {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.text('Nenhuma estatística registrada para este distrito.', 20, yPosition);
      yPosition += 10;
    }
  }

  // ========== SEÇÕES ESTATÍSTICAS CONSOLIDADAS (17 SEÇÕES) ==========
  if (estatisticasCompletas && estatisticasCompletas.length > 0) {
    // Calcular totais consolidados
    const consolidado = calcularTotaisConsolidados(estatisticasCompletas);

    // SEÇÃO 1 - IDENTIFICAÇÃO E ROL DE MEMBROS
    doc.addPage();
    yPosition = 20;
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 1 - Identificação e Rol de Membros', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Homens', 'Mulheres', 'Total']],
      body: [
        ['Total de Membros arrolados no ano anterior', 
          consolidado.identificacao.totalAnoAnteriorHomens.toLocaleString('pt-BR'),
          consolidado.identificacao.totalAnoAnteriorMulheres.toLocaleString('pt-BR'),
          consolidado.identificacao.totalAnoAnteriorTotal.toLocaleString('pt-BR')],
        ['1.1 - Recebidos por Profissão de Fé e batismo', 
          consolidado.identificacao.profissaoFeHomens.toLocaleString('pt-BR'),
          consolidado.identificacao.profissaoFeMulheres.toLocaleString('pt-BR'),
          consolidado.identificacao.profissaoFeTotal.toLocaleString('pt-BR')],
        ['1.2 - Recebidos por Confirmação de Pacto Batismal', 
          consolidado.identificacao.confirmacaoPactoHomens.toLocaleString('pt-BR'),
          consolidado.identificacao.confirmacaoPactoMulheres.toLocaleString('pt-BR'),
          consolidado.identificacao.confirmacaoPactoTotal.toLocaleString('pt-BR')],
        ['1.3 - Recebidos por Assunção de Votos', 
          consolidado.identificacao.assuncaoVotosHomens.toLocaleString('pt-BR'),
          consolidado.identificacao.assuncaoVotosMulheres.toLocaleString('pt-BR'),
          consolidado.identificacao.assuncaoVotosTotal.toLocaleString('pt-BR')],
        ['1.4 - Recebidos por Readmissão no Concílio Local', 
          consolidado.identificacao.readmissaoConcilioHomens.toLocaleString('pt-BR'),
          consolidado.identificacao.readmissaoConcilioMulheres.toLocaleString('pt-BR'),
          consolidado.identificacao.readmissaoConcilioTotal.toLocaleString('pt-BR')],
        ['1.5 - Recebidos por Readmissão - Decisão Instância Superior', 
          consolidado.identificacao.readmissaoSuperiorHomens.toLocaleString('pt-BR'),
          consolidado.identificacao.readmissaoSuperiorMulheres.toLocaleString('pt-BR'),
          consolidado.identificacao.readmissaoSuperiorTotal.toLocaleString('pt-BR')],
        ['1.6 - Recebidos por Transferência', 
          consolidado.identificacao.transferenciaHomens.toLocaleString('pt-BR'),
          consolidado.identificacao.transferenciaMulheres.toLocaleString('pt-BR'),
          consolidado.identificacao.transferenciaTotal.toLocaleString('pt-BR')],
        ['TOTAL DE RECEBIDOS', 
          consolidado.identificacao.totalRecebidosHomens.toLocaleString('pt-BR'),
          consolidado.identificacao.totalRecebidosMulheres.toLocaleString('pt-BR'),
          consolidado.identificacao.totalRecebidosTotal.toLocaleString('pt-BR')],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 2 - DESLIGADOS
    checkNewPage(80);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 2 - Desligados (ou Transferidos)', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Motivo', 'Homens', 'Mulheres', 'Total']],
      body: [
        ['2.1 - Por Solicitação', 
          consolidado.desligados.solicitacaoHomens.toLocaleString('pt-BR'),
          consolidado.desligados.solicitacaoMulheres.toLocaleString('pt-BR'),
          consolidado.desligados.solicitacaoTotal.toLocaleString('pt-BR')],
        ['2.2 - Por Abdicação de Votos', 
          consolidado.desligados.abdicacaoHomens.toLocaleString('pt-BR'),
          consolidado.desligados.abdicacaoMulheres.toLocaleString('pt-BR'),
          consolidado.desligados.abdicacaoTotal.toLocaleString('pt-BR')],
        ['2.3 - Por Decisão da CLAM', 
          consolidado.desligados.decisaoClamHomens.toLocaleString('pt-BR'),
          consolidado.desligados.decisaoClamMulheres.toLocaleString('pt-BR'),
          consolidado.desligados.decisaoClamTotal.toLocaleString('pt-BR')],
        ['2.4 - Por Julgamento', 
          consolidado.desligados.julgamentoHomens.toLocaleString('pt-BR'),
          consolidado.desligados.julgamentoMulheres.toLocaleString('pt-BR'),
          consolidado.desligados.julgamentoTotal.toLocaleString('pt-BR')],
        ['2.5 - Por Morte', 
          consolidado.desligados.morteHomens.toLocaleString('pt-BR'),
          consolidado.desligados.morteMulheres.toLocaleString('pt-BR'),
          consolidado.desligados.morteTotal.toLocaleString('pt-BR')],
        ['2.6 - Por Transferência p/ outra Igreja Metodista', 
          consolidado.desligados.transferenciaHomens.toLocaleString('pt-BR'),
          consolidado.desligados.transferenciaMulheres.toLocaleString('pt-BR'),
          consolidado.desligados.transferenciaTotal.toLocaleString('pt-BR')],
        ['2.7 - Transferidos à Ordem Presbiteral', 
          consolidado.desligados.ordemPresbyteralHomens.toLocaleString('pt-BR'),
          consolidado.desligados.ordemPresbyteralMulheres.toLocaleString('pt-BR'),
          consolidado.desligados.ordemPresbyteralTotal.toLocaleString('pt-BR')],
        ['TOTAL DE DESLIGADOS', 
          consolidado.desligados.totalHomens.toLocaleString('pt-BR'),
          consolidado.desligados.totalMulheres.toLocaleString('pt-BR'),
          consolidado.desligados.totalTotal.toLocaleString('pt-BR')],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 3 - RESUMO
    checkNewPage(60);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 3 - Resumo', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Homens', 'Mulheres', 'Total']],
      body: [
        ['3.4 - Total de Membros Atuais (calculado)', 
          consolidado.resumo.totalMembrosAtuaisHomens.toLocaleString('pt-BR'),
          consolidado.resumo.totalMembrosAtuaisMulheres.toLocaleString('pt-BR'),
          consolidado.resumo.totalMembrosAtuaisTotal.toLocaleString('pt-BR')],
        ['Ajuste de erro estatístico', 
          consolidado.resumo.ajusteHomens.toLocaleString('pt-BR'),
          consolidado.resumo.ajusteMulheres.toLocaleString('pt-BR'),
          consolidado.resumo.ajusteTotal.toLocaleString('pt-BR')],
        ['3.5 - TOTAL FINAL DE MEMBROS', 
          consolidado.resumo.totalFinalHomens.toLocaleString('pt-BR'),
          consolidado.resumo.totalFinalMulheres.toLocaleString('pt-BR'),
          consolidado.resumo.totalFinalTotal.toLocaleString('pt-BR')],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 4 - MINISTÉRIO LEIGO
    checkNewPage(80);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 4 - Ministério Leigo', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Homens', 'Mulheres', 'Total']],
      body: [
        ['4.1 - Evangelistas consagrados em ' + ano, 
          consolidado.ministerioLeigo.evangelistas2025Homens.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.evangelistas2025Mulheres.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.evangelistas2025Total.toLocaleString('pt-BR')],
        ['4.2 - Evangelistas consagrados nos anos anteriores', 
          consolidado.ministerioLeigo.evangelistasAnterioresHomens.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.evangelistasAnterioresMulheres.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.evangelistasAnterioresTotal.toLocaleString('pt-BR')],
        ['4.3 - Pastores Acadêmicos Nomeados', 
          consolidado.ministerioLeigo.pastoresAcademicosHomens.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.pastoresAcademicosMulheres.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.pastoresAcademicosTotal.toLocaleString('pt-BR')],
        ['4.4 - Estudantes de Teologia (1º ao 3º Ano)', 
          consolidado.ministerioLeigo.estudantesTeologiaHomens.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.estudantesTeologiaMulheres.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.estudantesTeologiaTotal.toLocaleString('pt-BR')],
        ['4.5 - Missionários Designados', 
          consolidado.ministerioLeigo.missionariosHomens.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.missionariosMulheres.toLocaleString('pt-BR'),
          consolidado.ministerioLeigo.missionariosTotal.toLocaleString('pt-BR')],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 5 - NÃO PROFESSOS
    checkNewPage(60);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 5 - Metodistas Não Professos', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Homens', 'Mulheres', 'Total']],
      body: [
        ['5.1 - Crianças não professas até 11 anos', 
          consolidado.naoProfessos.criancasHomens.toLocaleString('pt-BR'),
          consolidado.naoProfessos.criancasMulheres.toLocaleString('pt-BR'),
          consolidado.naoProfessos.criancasTotal.toLocaleString('pt-BR')],
        ['5.2 - Juvenis, jovens e adultos não professos', 
          consolidado.naoProfessos.juvenisAdultosHomens.toLocaleString('pt-BR'),
          consolidado.naoProfessos.juvenisAdultosMulheres.toLocaleString('pt-BR'),
          consolidado.naoProfessos.juvenisAdultosTotal.toLocaleString('pt-BR')],
        ['TOTAL DE NÃO PROFESSOS', 
          consolidado.naoProfessos.totalHomens.toLocaleString('pt-BR'),
          consolidado.naoProfessos.totalMulheres.toLocaleString('pt-BR'),
          consolidado.naoProfessos.totalTotal.toLocaleString('pt-BR')],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 6 - OFÍCIOS
    checkNewPage(60);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 6 - Ofícios Religiosos', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Homens', 'Mulheres', 'Total']],
      body: [
        ['6.1 - Batismos Infantis', 
          consolidado.oficios.batismosHomens.toLocaleString('pt-BR'),
          consolidado.oficios.batismosMulheres.toLocaleString('pt-BR'),
          consolidado.oficios.batismosTotal.toLocaleString('pt-BR')],
        ['6.2 - Ofícios Fúnebres', 
          consolidado.oficios.funebresHomens.toLocaleString('pt-BR'),
          consolidado.oficios.funebresMulheres.toLocaleString('pt-BR'),
          consolidado.oficios.funebresTotal.toLocaleString('pt-BR')],
        ['6.3 - Ofícios Matrimoniais', '-', '-', consolidado.oficios.matrimoniais.toLocaleString('pt-BR')],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 7 - SOCIEDADES
    doc.addPage();
    yPosition = 20;
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 7 - Sociedades e Ministérios', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Sociedade/Ministério', 'Quantidade', 'Participantes']],
      body: [
        ['Sociedade de Crianças', consolidado.sociedades.criancasQtd.toString(), consolidado.sociedades.criancasParticipantes.toString()],
        ['Sociedade de Juvenis', consolidado.sociedades.juvenisQtd.toString(), consolidado.sociedades.juvenisParticipantes.toString()],
        ['Ministério de Juvenis', consolidado.sociedades.ministerioJuvenisQtd.toString(), consolidado.sociedades.ministerioJuvenisParticipantes.toString()],
        ['Sociedade de Jovens', consolidado.sociedades.jovensQtd.toString(), consolidado.sociedades.jovensParticipantes.toString()],
        ['Ministério de Jovens', consolidado.sociedades.ministerioJovensQtd.toString(), consolidado.sociedades.ministerioJovensParticipantes.toString()],
        ['Sociedade de Mulheres', consolidado.sociedades.mulheresQtd.toString(), consolidado.sociedades.mulheresParticipantes.toString()],
        ['Ministério de Mulheres', consolidado.sociedades.ministerioMulheresQtd.toString(), consolidado.sociedades.ministerioMulheresParticipantes.toString()],
        ['Sociedade de Homens', consolidado.sociedades.homensQtd.toString(), consolidado.sociedades.homensParticipantes.toString()],
        ['Ministério de Homens', consolidado.sociedades.ministerioHomensQtd.toString(), consolidado.sociedades.ministerioHomensParticipantes.toString()],
        ['Sociedade Mista', consolidado.sociedades.mistaQtd.toString(), consolidado.sociedades.mistaParticipantes.toString()],
        ['Ministério Misto', consolidado.sociedades.ministerioMistoQtd.toString(), consolidado.sociedades.ministerioMistoParticipantes.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 8 e 9 - ESCOLA DOMINICAL
    checkNewPage(100);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 8/9 - Escola Dominical', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Homens', 'Mulheres', 'Total']],
      body: [
        ['8.1 - Crianças matriculadas', 
          consolidado.escolaDominical.criancasHomens.toString(),
          consolidado.escolaDominical.criancasMulheres.toString(),
          consolidado.escolaDominical.criancasTotal.toString()],
        ['8.2 - Juvenis matriculados', 
          consolidado.escolaDominical.juvenisHomens.toString(),
          consolidado.escolaDominical.juvenisMulheres.toString(),
          consolidado.escolaDominical.juvenisTotal.toString()],
        ['8.3 - Jovens matriculados', 
          consolidado.escolaDominical.jovensHomens.toString(),
          consolidado.escolaDominical.jovensMulheres.toString(),
          consolidado.escolaDominical.jovensTotal.toString()],
        ['8.4 - Adultos matriculados', 
          consolidado.escolaDominical.adultosHomens.toString(),
          consolidado.escolaDominical.adultosMulheres.toString(),
          consolidado.escolaDominical.adultosTotal.toString()],
        ['8.5 - Oficiais e Professores', 
          consolidado.escolaDominical.oficiaisHomens.toString(),
          consolidado.escolaDominical.oficiaisMulheres.toString(),
          consolidado.escolaDominical.oficiaisTotal.toString()],
        ['8.6 - Outras Classes', 
          consolidado.escolaDominical.outrasHomens.toString(),
          consolidado.escolaDominical.outrasMulheres.toString(),
          consolidado.escolaDominical.outrasTotal.toString()],
        ['TOTAL GERAL ED', 
          consolidado.escolaDominical.totalHomens.toString(),
          consolidado.escolaDominical.totalMulheres.toString(),
          consolidado.escolaDominical.totalTotal.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 5;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`9.1 - Quantidade de EDs: ${consolidado.escolaDominical.quantidadeED}`, 14, yPosition);
    yPosition += 5;
    doc.text(`9.2 - Assistência média dominical: ${consolidado.escolaDominical.assistenciaMedia}`, 14, yPosition);
    yPosition += 15;

    // SEÇÃO 10 - AÇÃO SOCIAL
    checkNewPage(80);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 10 - Ação Social (AMAS)', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Quantidade', 'Pessoas']],
      body: [
        ['10.1 - PAIF', consolidado.acaoSocial.paifQtd.toString(), consolidado.acaoSocial.paifPessoas.toString()],
        ['10.2 - PAEFI', consolidado.acaoSocial.paefiQtd.toString(), consolidado.acaoSocial.paefiPessoas.toString()],
        ['10.3 - Pessoas em situação de Rua', consolidado.acaoSocial.situacaoRuaQtd.toString(), consolidado.acaoSocial.situacaoRuaPessoas.toString()],
        ['10.4 - Integração ao Mercado de Trabalho', consolidado.acaoSocial.mercadoTrabalhoQtd.toString(), consolidado.acaoSocial.mercadoTrabalhoPessoas.toString()],
        ['10.5 - Apoio à Criança e Adolescente', consolidado.acaoSocial.criancaAdolescenteQtd.toString(), consolidado.acaoSocial.criancaAdolescentePessoas.toString()],
        ['10.6 - Outros serviços de Ação Social', consolidado.acaoSocial.outrosAcaoSocialQtd.toString(), consolidado.acaoSocial.outrosAcaoSocialPessoas.toString()],
        ['TOTAL ÁREA 01 - AÇÃO SOCIAL', consolidado.acaoSocial.totalAcaoSocialQtd.toString(), consolidado.acaoSocial.totalAcaoSocialPessoas.toString()],
        ['', '', ''],
        ['10.7 - Creche', consolidado.acaoSocial.crecheQtd.toString(), consolidado.acaoSocial.crechePessoas.toString()],
        ['10.8 - Reforço Escolar', consolidado.acaoSocial.reforcoEscolarQtd.toString(), consolidado.acaoSocial.reforcoEscolarPessoas.toString()],
        ['10.9 - Alfabetização', consolidado.acaoSocial.alfabetizacaoQtd.toString(), consolidado.acaoSocial.alfabetizacaoPessoas.toString()],
        ['10.10 - Educação Infantil', consolidado.acaoSocial.educacaoInfantilQtd.toString(), consolidado.acaoSocial.educacaoInfantilPessoas.toString()],
        ['10.11 - Ensino Fundamental', consolidado.acaoSocial.ensinoFundamentalQtd.toString(), consolidado.acaoSocial.ensinoFundamentalPessoas.toString()],
        ['10.12 - Ensino Profissionalizante', consolidado.acaoSocial.ensinoProfissionalizanteQtd.toString(), consolidado.acaoSocial.ensinoProfissionalizantePessoas.toString()],
        ['10.13 - Outros serviços de Educação', consolidado.acaoSocial.outrosEducacaoQtd.toString(), consolidado.acaoSocial.outrosEducacaoPessoas.toString()],
        ['TOTAL ÁREA 02 - EDUCAÇÃO', consolidado.acaoSocial.totalEducacaoQtd.toString(), consolidado.acaoSocial.totalEducacaoPessoas.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 8 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 11 - PROJETOS SOCIAIS
    doc.addPage();
    yPosition = 20;
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 11 - Projetos Sociais', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Quantidade', 'Pessoas']],
      body: [
        ['11.1 - Distribuição de Alimentos', consolidado.projetosSociais.alimentosQtd.toString(), consolidado.projetosSociais.alimentosPessoas.toString()],
        ['11.2 - Distribuição de Roupas', consolidado.projetosSociais.roupasQtd.toString(), consolidado.projetosSociais.roupasPessoas.toString()],
        ['11.3 - Assistência Jurídica', consolidado.projetosSociais.juridicaQtd.toString(), consolidado.projetosSociais.juridicaPessoas.toString()],
        ['11.4 - Assistência Psicológica', consolidado.projetosSociais.psicologicaQtd.toString(), consolidado.projetosSociais.psicologicaPessoas.toString()],
        ['11.5 - Outros Projetos Sociais', consolidado.projetosSociais.outrosQtd.toString(), consolidado.projetosSociais.outrosPessoas.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 12 - PROJETO EDUCACIONAL
    checkNewPage(60);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 12 - Projeto Educacional', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Quantidade', 'Pessoas']],
      body: [
        ['12.1 - Foram feitas "Palestras Motivacionais ou Educativas"?', consolidado.projetoEducacional.palestrasQtd.toString(), consolidado.projetoEducacional.palestrasPessoas.toString()],
        ['12.2 - Foram feitos "Cursos de Preparação de Professores para Escola Dominical"?', consolidado.projetoEducacional.cursosQtd.toString(), consolidado.projetoEducacional.cursosPessoas.toString()],
        ['12.3 - Foi feito "Curso de Formação de Líderes"?', consolidado.projetoEducacional.lideresQtd.toString(), consolidado.projetoEducacional.lideresPessoas.toString()],
        ['12.4 - Foram feitos "Acampamentos e Retiros" durante o ano?', consolidado.projetoEducacional.acampamentosQtd.toString(), consolidado.projetoEducacional.acampamentosPessoas.toString()],
        ['12.5 - Foram formados "Outros Projetos" durante o ano?', consolidado.projetoEducacional.outrosQtd.toString(), consolidado.projetoEducacional.outrosPessoas.toString()],
        ['Total Seção 12', consolidado.projetoEducacional.totalQtd.toString(), consolidado.projetoEducacional.totalPessoas.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 13 - MINISTÉRIOS
    checkNewPage(100);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 13 - Ministérios', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Ministério', 'Quantidade', 'Pessoas']],
      body: [
        ['13.1 - Ministério de "Ação Social"', consolidado.ministerios.acaoSocialQtd.toString(), consolidado.ministerios.acaoSocialPessoas.toString()],
        ['13.2 - Ministério de "Apoio Administrativo"', consolidado.ministerios.apoioAdministrativoQtd.toString(), consolidado.ministerios.apoioAdministrativoPessoas.toString()],
        ['13.3 - Ministério de "Expansão Missionária"', consolidado.ministerios.expansaoMissionariaQtd.toString(), consolidado.ministerios.expansaoMissionariaPessoas.toString()],
        ['13.4 - Ministério de "Educação Cristã"', consolidado.ministerios.educacaoCristaQtd.toString(), consolidado.ministerios.educacaoCristaPessoas.toString()],
        ['13.5 - Ministério de "Comunicação"', consolidado.ministerios.comunicacaoQtd.toString(), consolidado.ministerios.comunicacaoPessoas.toString()],
        ['13.6 - Ministério de "Música & Arte / Louvor"', consolidado.ministerios.musicaArteQtd.toString(), consolidado.ministerios.musicaArtePessoas.toString()],
        ['13.7 - Ministério de "Ornamentação"', consolidado.ministerios.ornamentacaoQtd.toString(), consolidado.ministerios.ornamentacaoPessoas.toString()],
        ['13.8 - Ministério de "Apoio Pastoral"', consolidado.ministerios.apoioPastoralQtd.toString(), consolidado.ministerios.apoioPastoralPessoas.toString()],
        ['13.9 - Ministério de "Intercessão"', consolidado.ministerios.intercessaoQtd.toString(), consolidado.ministerios.intercessaoPessoas.toString()],
        ['13.10 - Outros Ministérios', consolidado.ministerios.outrosQtd.toString(), consolidado.ministerios.outrosPessoas.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 14 - EXPANSÃO MISSIONÁRIA
    checkNewPage(60);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 14 - Expansão Missionária', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Campo', 'Total']],
      body: [
        [`14.1 - Com quantos Pontos Missionários a Igreja Local terminou ${ano}?`, consolidado.expansao.pontosMissionarios.toString()],
        [`14.2 - Quantos Grupos (discipulado, células, pequenos grupos, de comunhão etc) foram formados na igreja em ${ano}?`, consolidado.expansao.gruposEstudoBiblico.toString()],
        [`14.2a - Quantas Pessoas participaram dos Grupos durante ${ano}?`, consolidado.expansao.pessoasGrupos.toString()],
        [`14.3 - Com quantas Congregações a Igreja Local terminou ${ano}?`, consolidado.expansao.congregacoes.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 15 - PUBLICAÇÕES
    checkNewPage(60);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 15 - Publicações', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Publicação', 'Quantidade']],
      body: [
        ['15.1 - Voz Missionária', consolidado.publicacoes.vozMissionaria.toString()],
        ['15.2 - No Cenáculo', consolidado.publicacoes.noCenaculo.toString()],
        ['15.3 - Outras Publicações', consolidado.publicacoes.outras.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 16 - MATERIAL DE ENSINO
    checkNewPage(100);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 16 - Material de Ensino da Escola Dominical', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Material', 'Quantidade']],
      body: [
        ['16.1 - Kit Crescer Bem-Te-Vi', consolidado.materialEnsino.kitCrescer.toString()],
        ['16.2 - Bem-Te-Vi Jardim', consolidado.materialEnsino.bemTeViJardim.toString()],
        ['16.3 - Bem-Te-Vi', consolidado.materialEnsino.bemTeVi.toString()],
        ['16.4 - Bem-Te-Vi em Vôo', consolidado.materialEnsino.bemTeViVoo.toString()],
        ['16.5 - Flâmula Juvenil', consolidado.materialEnsino.flamulaJuvenil.toString()],
        ['16.6 - Cruz de Malta', consolidado.materialEnsino.cruzMalta.toString()],
        ['16.7 - Em Marcha', consolidado.materialEnsino.emMarcha.toString()],
        ['16.8 - Outros', consolidado.materialEnsino.outros.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
    yPosition = (doc as any).lastAutoTable.finalY + 15;

    // SEÇÃO 17 - PROPRIEDADES
    checkNewPage(80);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Seção 17 - Propriedades', 14, yPosition);
    yPosition += 10;

    autoTable(doc, {
      startY: yPosition,
      head: [['Propriedade', 'Quantidade']],
      body: [
        ['17.1 - Templos', consolidado.propriedades.templos.toString()],
        ['17.2 - Casas Pastorais', consolidado.propriedades.casasPastorais.toString()],
        ['17.3 - Edifícios Educacionais', consolidado.propriedades.edificiosEducacionais.toString()],
        ['17.4 - Acampamentos', consolidado.propriedades.acampamentos.toString()],
        ['17.5 - Terrenos', consolidado.propriedades.terrenos.toString()],
        ['17.6 - Outros Imóveis', consolidado.propriedades.outrosImoveis.toString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
      styles: { fontSize: 9 },
    });
  }

  // Salvar o PDF
  const filtros = [];
  if (filtroSede && filtroSede !== 'todas') filtros.push(filtroSede);
  if (filtroDistrito && filtroDistrito !== 'todos') filtros.push(filtroDistrito);
  const filtroSuffix = filtros.length > 0 ? `_${filtros.join('_')}` : '';
  
  doc.save(`Relatorio_Consolidado_${ano}${filtroSuffix}.pdf`);
}

function calcularTotaisConsolidados(estatisticas: EstatisticaCompleta[]) {
  const consolidado = {
    identificacao: {
      totalAnoAnteriorHomens: 0,
      totalAnoAnteriorMulheres: 0,
      totalAnoAnteriorTotal: 0,
      profissaoFeHomens: 0,
      profissaoFeMulheres: 0,
      profissaoFeTotal: 0,
      confirmacaoPactoHomens: 0,
      confirmacaoPactoMulheres: 0,
      confirmacaoPactoTotal: 0,
      assuncaoVotosHomens: 0,
      assuncaoVotosMulheres: 0,
      assuncaoVotosTotal: 0,
      readmissaoConcilioHomens: 0,
      readmissaoConcilioMulheres: 0,
      readmissaoConcilioTotal: 0,
      readmissaoSuperiorHomens: 0,
      readmissaoSuperiorMulheres: 0,
      readmissaoSuperiorTotal: 0,
      transferenciaHomens: 0,
      transferenciaMulheres: 0,
      transferenciaTotal: 0,
      totalRecebidosHomens: 0,
      totalRecebidosMulheres: 0,
      totalRecebidosTotal: 0,
    },
    desligados: {
      solicitacaoHomens: 0,
      solicitacaoMulheres: 0,
      solicitacaoTotal: 0,
      abdicacaoHomens: 0,
      abdicacaoMulheres: 0,
      abdicacaoTotal: 0,
      decisaoClamHomens: 0,
      decisaoClamMulheres: 0,
      decisaoClamTotal: 0,
      julgamentoHomens: 0,
      julgamentoMulheres: 0,
      julgamentoTotal: 0,
      morteHomens: 0,
      morteMulheres: 0,
      morteTotal: 0,
      transferenciaHomens: 0,
      transferenciaMulheres: 0,
      transferenciaTotal: 0,
      ordemPresbyteralHomens: 0,
      ordemPresbyteralMulheres: 0,
      ordemPresbyteralTotal: 0,
      totalHomens: 0,
      totalMulheres: 0,
      totalTotal: 0,
    },
    resumo: {
      totalMembrosAtuaisHomens: 0,
      totalMembrosAtuaisMulheres: 0,
      totalMembrosAtuaisTotal: 0,
      ajusteHomens: 0,
      ajusteMulheres: 0,
      ajusteTotal: 0,
      totalFinalHomens: 0,
      totalFinalMulheres: 0,
      totalFinalTotal: 0,
    },
    ministerioLeigo: {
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
    },
    naoProfessos: {
      criancasHomens: 0,
      criancasMulheres: 0,
      criancasTotal: 0,
      juvenisAdultosHomens: 0,
      juvenisAdultosMulheres: 0,
      juvenisAdultosTotal: 0,
      totalHomens: 0,
      totalMulheres: 0,
      totalTotal: 0,
    },
    oficios: {
      batismosHomens: 0,
      batismosMulheres: 0,
      batismosTotal: 0,
      funebresHomens: 0,
      funebresMulheres: 0,
      funebresTotal: 0,
      matrimoniais: 0,
    },
    sociedades: {
      criancasQtd: 0, criancasParticipantes: 0,
      juvenisQtd: 0, juvenisParticipantes: 0,
      ministerioJuvenisQtd: 0, ministerioJuvenisParticipantes: 0,
      jovensQtd: 0, jovensParticipantes: 0,
      ministerioJovensQtd: 0, ministerioJovensParticipantes: 0,
      mulheresQtd: 0, mulheresParticipantes: 0,
      ministerioMulheresQtd: 0, ministerioMulheresParticipantes: 0,
      homensQtd: 0, homensParticipantes: 0,
      ministerioHomensQtd: 0, ministerioHomensParticipantes: 0,
      mistaQtd: 0, mistaParticipantes: 0,
      ministerioMistoQtd: 0, ministerioMistoParticipantes: 0,
    },
    escolaDominical: {
      criancasHomens: 0, criancasMulheres: 0, criancasTotal: 0,
      juvenisHomens: 0, juvenisMulheres: 0, juvenisTotal: 0,
      jovensHomens: 0, jovensMulheres: 0, jovensTotal: 0,
      adultosHomens: 0, adultosMulheres: 0, adultosTotal: 0,
      oficiaisHomens: 0, oficiaisMulheres: 0, oficiaisTotal: 0,
      outrasHomens: 0, outrasMulheres: 0, outrasTotal: 0,
      totalHomens: 0, totalMulheres: 0, totalTotal: 0,
      quantidadeED: 0,
      assistenciaMedia: 0,
    },
    acaoSocial: {
      paifQtd: 0, paifPessoas: 0,
      paefiQtd: 0, paefiPessoas: 0,
      situacaoRuaQtd: 0, situacaoRuaPessoas: 0,
      mercadoTrabalhoQtd: 0, mercadoTrabalhoPessoas: 0,
      criancaAdolescenteQtd: 0, criancaAdolescentePessoas: 0,
      outrosAcaoSocialQtd: 0, outrosAcaoSocialPessoas: 0,
      totalAcaoSocialQtd: 0, totalAcaoSocialPessoas: 0,
      crecheQtd: 0, crechePessoas: 0,
      reforcoEscolarQtd: 0, reforcoEscolarPessoas: 0,
      alfabetizacaoQtd: 0, alfabetizacaoPessoas: 0,
      educacaoInfantilQtd: 0, educacaoInfantilPessoas: 0,
      ensinoFundamentalQtd: 0, ensinoFundamentalPessoas: 0,
      ensinoProfissionalizanteQtd: 0, ensinoProfissionalizantePessoas: 0,
      outrosEducacaoQtd: 0, outrosEducacaoPessoas: 0,
      totalEducacaoQtd: 0, totalEducacaoPessoas: 0,
    },
    projetosSociais: {
      alimentosQtd: 0, alimentosPessoas: 0,
      roupasQtd: 0, roupasPessoas: 0,
      juridicaQtd: 0, juridicaPessoas: 0,
      psicologicaQtd: 0, psicologicaPessoas: 0,
      outrosQtd: 0, outrosPessoas: 0,
    },
    projetoEducacional: {
      palestrasQtd: 0, palestrasPessoas: 0,
      cursosQtd: 0, cursosPessoas: 0,
      lideresQtd: 0, lideresPessoas: 0,
      acampamentosQtd: 0, acampamentosPessoas: 0,
      outrosQtd: 0, outrosPessoas: 0,
      totalQtd: 0, totalPessoas: 0,
    },
    ministerios: {
      acaoSocialQtd: 0, acaoSocialPessoas: 0,
      apoioAdministrativoQtd: 0, apoioAdministrativoPessoas: 0,
      expansaoMissionariaQtd: 0, expansaoMissionariaPessoas: 0,
      educacaoCristaQtd: 0, educacaoCristaPessoas: 0,
      comunicacaoQtd: 0, comunicacaoPessoas: 0,
      musicaArteQtd: 0, musicaArtePessoas: 0,
      ornamentacaoQtd: 0, ornamentacaoPessoas: 0,
      apoioPastoralQtd: 0, apoioPastoralPessoas: 0,
      intercessaoQtd: 0, intercessaoPessoas: 0,
      outrosQtd: 0, outrosPessoas: 0,
    },
    expansao: {
      pontosMissionarios: 0,
      gruposEstudoBiblico: 0,
      pessoasGrupos: 0,
      congregacoes: 0,
    },
    publicacoes: {
      vozMissionaria: 0,
      noCenaculo: 0,
      outras: 0,
    },
    materialEnsino: {
      kitCrescer: 0,
      bemTeViJardim: 0,
      bemTeVi: 0,
      bemTeViVoo: 0,
      flamulaJuvenil: 0,
      cruzMalta: 0,
      emMarcha: 0,
      outros: 0,
    },
    propriedades: {
      templos: 0,
      casasPastorais: 0,
      edificiosEducacionais: 0,
      acampamentos: 0,
      terrenos: 0,
      outrosImoveis: 0,
    },
  };

  for (const estat of estatisticas) {
    // Identificação
    consolidado.identificacao.totalAnoAnteriorHomens += getValue(estat, 'identificacao.totalAnoAnterior.homens');
    consolidado.identificacao.totalAnoAnteriorMulheres += getValue(estat, 'identificacao.totalAnoAnterior.mulheres');
    consolidado.identificacao.totalAnoAnteriorTotal += getValue(estat, 'identificacao.totalAnoAnterior.total');
    consolidado.identificacao.profissaoFeHomens += getValue(estat, 'identificacao.recebidos.profissaoFe.homens');
    consolidado.identificacao.profissaoFeMulheres += getValue(estat, 'identificacao.recebidos.profissaoFe.mulheres');
    consolidado.identificacao.profissaoFeTotal += getValue(estat, 'identificacao.recebidos.profissaoFe.total');
    consolidado.identificacao.confirmacaoPactoHomens += getValue(estat, 'identificacao.recebidos.confirmacaoPacto.homens');
    consolidado.identificacao.confirmacaoPactoMulheres += getValue(estat, 'identificacao.recebidos.confirmacaoPacto.mulheres');
    consolidado.identificacao.confirmacaoPactoTotal += getValue(estat, 'identificacao.recebidos.confirmacaoPacto.total');
    consolidado.identificacao.assuncaoVotosHomens += getValue(estat, 'identificacao.recebidos.assuncaoVotos.homens');
    consolidado.identificacao.assuncaoVotosMulheres += getValue(estat, 'identificacao.recebidos.assuncaoVotos.mulheres');
    consolidado.identificacao.assuncaoVotosTotal += getValue(estat, 'identificacao.recebidos.assuncaoVotos.total');
    consolidado.identificacao.readmissaoConcilioHomens += getValue(estat, 'identificacao.recebidos.readmissaoConcilio.homens');
    consolidado.identificacao.readmissaoConcilioMulheres += getValue(estat, 'identificacao.recebidos.readmissaoConcilio.mulheres');
    consolidado.identificacao.readmissaoConcilioTotal += getValue(estat, 'identificacao.recebidos.readmissaoConcilio.total');
    consolidado.identificacao.readmissaoSuperiorHomens += getValue(estat, 'identificacao.recebidos.readmissaoSuperior.homens');
    consolidado.identificacao.readmissaoSuperiorMulheres += getValue(estat, 'identificacao.recebidos.readmissaoSuperior.mulheres');
    consolidado.identificacao.readmissaoSuperiorTotal += getValue(estat, 'identificacao.recebidos.readmissaoSuperior.total');
    consolidado.identificacao.transferenciaHomens += getValue(estat, 'identificacao.recebidos.transferencia.homens');
    consolidado.identificacao.transferenciaMulheres += getValue(estat, 'identificacao.recebidos.transferencia.mulheres');
    consolidado.identificacao.transferenciaTotal += getValue(estat, 'identificacao.recebidos.transferencia.total');
    consolidado.identificacao.totalRecebidosHomens += getValue(estat, 'identificacao.recebidos.total.homens');
    consolidado.identificacao.totalRecebidosMulheres += getValue(estat, 'identificacao.recebidos.total.mulheres');
    consolidado.identificacao.totalRecebidosTotal += getValue(estat, 'identificacao.recebidos.total.total');

    // Desligados
    consolidado.desligados.solicitacaoHomens += getValue(estat, 'desligados.solicitacao.homens');
    consolidado.desligados.solicitacaoMulheres += getValue(estat, 'desligados.solicitacao.mulheres');
    consolidado.desligados.solicitacaoTotal += getValue(estat, 'desligados.solicitacao.total');
    consolidado.desligados.abdicacaoHomens += getValue(estat, 'desligados.abdicacao.homens');
    consolidado.desligados.abdicacaoMulheres += getValue(estat, 'desligados.abdicacao.mulheres');
    consolidado.desligados.abdicacaoTotal += getValue(estat, 'desligados.abdicacao.total');
    consolidado.desligados.decisaoClamHomens += getValue(estat, 'desligados.decisaoClam.homens');
    consolidado.desligados.decisaoClamMulheres += getValue(estat, 'desligados.decisaoClam.mulheres');
    consolidado.desligados.decisaoClamTotal += getValue(estat, 'desligados.decisaoClam.total');
    consolidado.desligados.julgamentoHomens += getValue(estat, 'desligados.julgamento.homens');
    consolidado.desligados.julgamentoMulheres += getValue(estat, 'desligados.julgamento.mulheres');
    consolidado.desligados.julgamentoTotal += getValue(estat, 'desligados.julgamento.total');
    consolidado.desligados.morteHomens += getValue(estat, 'desligados.morte.homens');
    consolidado.desligados.morteMulheres += getValue(estat, 'desligados.morte.mulheres');
    consolidado.desligados.morteTotal += getValue(estat, 'desligados.morte.total');
    consolidado.desligados.transferenciaHomens += getValue(estat, 'desligados.transferencia.homens');
    consolidado.desligados.transferenciaMulheres += getValue(estat, 'desligados.transferencia.mulheres');
    consolidado.desligados.transferenciaTotal += getValue(estat, 'desligados.transferencia.total');
    consolidado.desligados.ordemPresbyteralHomens += getValue(estat, 'desligados.ordemPresbiteral.homens');
    consolidado.desligados.ordemPresbyteralMulheres += getValue(estat, 'desligados.ordemPresbiteral.mulheres');
    consolidado.desligados.ordemPresbyteralTotal += getValue(estat, 'desligados.ordemPresbiteral.total');
    consolidado.desligados.totalHomens += getValue(estat, 'desligados.total.homens');
    consolidado.desligados.totalMulheres += getValue(estat, 'desligados.total.mulheres');
    consolidado.desligados.totalTotal += getValue(estat, 'desligados.total.total');

    // Resumo - Recalcular a partir dos dados fonte
    const tAnoAntH = getValue(estat, 'identificacao.totalAnoAnterior.homens');
    const tAnoAntM = getValue(estat, 'identificacao.totalAnoAnterior.mulheres');
    const recTotH = getValue(estat, 'identificacao.recebidos.total.homens');
    const recTotM = getValue(estat, 'identificacao.recebidos.total.mulheres');
    const desTotH = getValue(estat, 'desligados.total.homens');
    const desTotM = getValue(estat, 'desligados.total.mulheres');
    const totalMembrosAtuaisHomens = tAnoAntH + recTotH - desTotH;
    const totalMembrosAtuaisMulheres = tAnoAntM + recTotM - desTotM;
    const ajusteHomens = getValue(estat, 'resumo.ajuste.homens');
    const ajusteMulheres = getValue(estat, 'resumo.ajuste.mulheres');
    consolidado.resumo.totalMembrosAtuaisHomens += totalMembrosAtuaisHomens;
    consolidado.resumo.totalMembrosAtuaisMulheres += totalMembrosAtuaisMulheres;
    consolidado.resumo.totalMembrosAtuaisTotal += totalMembrosAtuaisHomens + totalMembrosAtuaisMulheres;
    consolidado.resumo.ajusteHomens += ajusteHomens;
    consolidado.resumo.ajusteMulheres += ajusteMulheres;
    consolidado.resumo.ajusteTotal += ajusteHomens + ajusteMulheres;
    consolidado.resumo.totalFinalHomens += totalMembrosAtuaisHomens + ajusteHomens;
    consolidado.resumo.totalFinalMulheres += totalMembrosAtuaisMulheres + ajusteMulheres;
    consolidado.resumo.totalFinalTotal += (totalMembrosAtuaisHomens + ajusteHomens) + (totalMembrosAtuaisMulheres + ajusteMulheres);

    // Ministério Leigo
    consolidado.ministerioLeigo.evangelistas2025Homens += getValue(estat, 'ministerioLeigo.evangelistas2025.homens');
    consolidado.ministerioLeigo.evangelistas2025Mulheres += getValue(estat, 'ministerioLeigo.evangelistas2025.mulheres');
    consolidado.ministerioLeigo.evangelistas2025Total += getValue(estat, 'ministerioLeigo.evangelistas2025.total');
    consolidado.ministerioLeigo.evangelistasAnterioresHomens += getValue(estat, 'ministerioLeigo.evangelistasAnteriores.homens');
    consolidado.ministerioLeigo.evangelistasAnterioresMulheres += getValue(estat, 'ministerioLeigo.evangelistasAnteriores.mulheres');
    consolidado.ministerioLeigo.evangelistasAnterioresTotal += getValue(estat, 'ministerioLeigo.evangelistasAnteriores.total');
    consolidado.ministerioLeigo.pastoresAcademicosHomens += getValue(estat, 'ministerioLeigo.pastoresAcademicos.homens');
    consolidado.ministerioLeigo.pastoresAcademicosMulheres += getValue(estat, 'ministerioLeigo.pastoresAcademicos.mulheres');
    consolidado.ministerioLeigo.pastoresAcademicosTotal += getValue(estat, 'ministerioLeigo.pastoresAcademicos.total');
    consolidado.ministerioLeigo.estudantesTeologiaHomens += getValue(estat, 'ministerioLeigo.estudantesTeologia.homens');
    consolidado.ministerioLeigo.estudantesTeologiaMulheres += getValue(estat, 'ministerioLeigo.estudantesTeologia.mulheres');
    consolidado.ministerioLeigo.estudantesTeologiaTotal += getValue(estat, 'ministerioLeigo.estudantesTeologia.total');
    consolidado.ministerioLeigo.missionariosHomens += getValue(estat, 'ministerioLeigo.missionarios.homens');
    consolidado.ministerioLeigo.missionariosMulheres += getValue(estat, 'ministerioLeigo.missionarios.mulheres');
    consolidado.ministerioLeigo.missionariosTotal += getValue(estat, 'ministerioLeigo.missionarios.total');

    // Não Professos
    const npCriancasHomens = getValue(estat, 'naoProfessos.criancas.homens');
    const npCriancasMulheres = getValue(estat, 'naoProfessos.criancas.mulheres');
    const npCriancasTotal = npCriancasHomens + npCriancasMulheres;
    const npJuvenisAdultosHomens = getValue(estat, 'naoProfessos.juvenisAdultos.homens');
    const npJuvenisAdultosMulheres = getValue(estat, 'naoProfessos.juvenisAdultos.mulheres');
    const npJuvenisAdultosTotal = npJuvenisAdultosHomens + npJuvenisAdultosMulheres;
    const npTotalHomens = npCriancasHomens + npJuvenisAdultosHomens;
    const npTotalMulheres = npCriancasMulheres + npJuvenisAdultosMulheres;
    const npTotalGeral = npTotalHomens + npTotalMulheres;

    consolidado.naoProfessos.criancasHomens += npCriancasHomens;
    consolidado.naoProfessos.criancasMulheres += npCriancasMulheres;
    consolidado.naoProfessos.criancasTotal += npCriancasTotal;
    consolidado.naoProfessos.juvenisAdultosHomens += npJuvenisAdultosHomens;
    consolidado.naoProfessos.juvenisAdultosMulheres += npJuvenisAdultosMulheres;
    consolidado.naoProfessos.juvenisAdultosTotal += npJuvenisAdultosTotal;
    consolidado.naoProfessos.totalHomens += npTotalHomens;
    consolidado.naoProfessos.totalMulheres += npTotalMulheres;
    consolidado.naoProfessos.totalTotal += npTotalGeral;

    // Ofícios
    consolidado.oficios.batismosHomens += getValue(estat, 'oficios.batismos.homens');
    consolidado.oficios.batismosMulheres += getValue(estat, 'oficios.batismos.mulheres');
    consolidado.oficios.batismosTotal += getValue(estat, 'oficios.batismos.total');
    consolidado.oficios.funebresHomens += getValue(estat, 'oficios.funebres.homens');
    consolidado.oficios.funebresMulheres += getValue(estat, 'oficios.funebres.mulheres');
    consolidado.oficios.funebresTotal += getValue(estat, 'oficios.funebres.total');
    consolidado.oficios.matrimoniais += getValue(estat, 'oficios.matrimoniais');

    // Sociedades
    consolidado.sociedades.criancasQtd += getValue(estat, 'sociedades.criancas.quantidade');
    consolidado.sociedades.criancasParticipantes += getValue(estat, 'sociedades.criancas.participantes');
    consolidado.sociedades.juvenisQtd += getValue(estat, 'sociedades.juvenis.quantidade');
    consolidado.sociedades.juvenisParticipantes += getValue(estat, 'sociedades.juvenis.participantes');
    consolidado.sociedades.ministerioJuvenisQtd += getValue(estat, 'sociedades.ministerioJuvenis.quantidade');
    consolidado.sociedades.ministerioJuvenisParticipantes += getValue(estat, 'sociedades.ministerioJuvenis.participantes');
    consolidado.sociedades.jovensQtd += getValue(estat, 'sociedades.jovens.quantidade');
    consolidado.sociedades.jovensParticipantes += getValue(estat, 'sociedades.jovens.participantes');
    consolidado.sociedades.ministerioJovensQtd += getValue(estat, 'sociedades.ministerioJovens.quantidade');
    consolidado.sociedades.ministerioJovensParticipantes += getValue(estat, 'sociedades.ministerioJovens.participantes');
    consolidado.sociedades.mulheresQtd += getValue(estat, 'sociedades.mulheres.quantidade');
    consolidado.sociedades.mulheresParticipantes += getValue(estat, 'sociedades.mulheres.participantes');
    consolidado.sociedades.ministerioMulheresQtd += getValue(estat, 'sociedades.ministerioMulheres.quantidade');
    consolidado.sociedades.ministerioMulheresParticipantes += getValue(estat, 'sociedades.ministerioMulheres.participantes');
    consolidado.sociedades.homensQtd += getValue(estat, 'sociedades.homens.quantidade');
    consolidado.sociedades.homensParticipantes += getValue(estat, 'sociedades.homens.participantes');
    consolidado.sociedades.ministerioHomensQtd += getValue(estat, 'sociedades.ministerioHomens.quantidade');
    consolidado.sociedades.ministerioHomensParticipantes += getValue(estat, 'sociedades.ministerioHomens.participantes');
    consolidado.sociedades.mistaQtd += getValue(estat, 'sociedades.mista.quantidade');
    consolidado.sociedades.mistaParticipantes += getValue(estat, 'sociedades.mista.participantes');
    consolidado.sociedades.ministerioMistoQtd += getValue(estat, 'sociedades.ministerioMisto.quantidade');
    consolidado.sociedades.ministerioMistoParticipantes += getValue(estat, 'sociedades.ministerioMisto.participantes');

    // Escola Dominical
    consolidado.escolaDominical.criancasHomens += getValue(estat, 'escolaDominical.criancas.homens');
    consolidado.escolaDominical.criancasMulheres += getValue(estat, 'escolaDominical.criancas.mulheres');
    consolidado.escolaDominical.criancasTotal += getValue(estat, 'escolaDominical.criancas.total');
    consolidado.escolaDominical.juvenisHomens += getValue(estat, 'escolaDominical.juvenis.homens');
    consolidado.escolaDominical.juvenisMulheres += getValue(estat, 'escolaDominical.juvenis.mulheres');
    consolidado.escolaDominical.juvenisTotal += getValue(estat, 'escolaDominical.juvenis.total');
    consolidado.escolaDominical.jovensHomens += getValue(estat, 'escolaDominical.jovens.homens');
    consolidado.escolaDominical.jovensMulheres += getValue(estat, 'escolaDominical.jovens.mulheres');
    consolidado.escolaDominical.jovensTotal += getValue(estat, 'escolaDominical.jovens.total');
    consolidado.escolaDominical.adultosHomens += getValue(estat, 'escolaDominical.adultos.homens');
    consolidado.escolaDominical.adultosMulheres += getValue(estat, 'escolaDominical.adultos.mulheres');
    consolidado.escolaDominical.adultosTotal += getValue(estat, 'escolaDominical.adultos.total');
    consolidado.escolaDominical.oficiaisHomens += getValue(estat, 'escolaDominical.oficiaisProfessores.homens');
    consolidado.escolaDominical.oficiaisMulheres += getValue(estat, 'escolaDominical.oficiaisProfessores.mulheres');
    consolidado.escolaDominical.oficiaisTotal += getValue(estat, 'escolaDominical.oficiaisProfessores.total');
    consolidado.escolaDominical.outrasHomens += getValue(estat, 'escolaDominical.outras.homens');
    consolidado.escolaDominical.outrasMulheres += getValue(estat, 'escolaDominical.outras.mulheres');
    consolidado.escolaDominical.outrasTotal += getValue(estat, 'escolaDominical.outras.total');
    consolidado.escolaDominical.totalHomens += getValue(estat, 'escolaDominical.total.homens');
    consolidado.escolaDominical.totalMulheres += getValue(estat, 'escolaDominical.total.mulheres');
    consolidado.escolaDominical.totalTotal += getValue(estat, 'escolaDominical.total.total');
    consolidado.escolaDominical.quantidadeED += getValue(estat, 'escolaDominical.quantidadeED');
    consolidado.escolaDominical.assistenciaMedia += getValue(estat, 'escolaDominical.assistenciaMedia');

    // Ação Social
    consolidado.acaoSocial.paifQtd += getValue(estat, 'acaoSocial.paif.quantidade');
    consolidado.acaoSocial.paifPessoas += getValue(estat, 'acaoSocial.paif.pessoas');
    consolidado.acaoSocial.paefiQtd += getValue(estat, 'acaoSocial.paefi.quantidade');
    consolidado.acaoSocial.paefiPessoas += getValue(estat, 'acaoSocial.paefi.pessoas');
    consolidado.acaoSocial.situacaoRuaQtd += getValue(estat, 'acaoSocial.situacaoRua.quantidade');
    consolidado.acaoSocial.situacaoRuaPessoas += getValue(estat, 'acaoSocial.situacaoRua.pessoas');
    consolidado.acaoSocial.mercadoTrabalhoQtd += getValue(estat, 'acaoSocial.mercadoTrabalho.quantidade');
    consolidado.acaoSocial.mercadoTrabalhoPessoas += getValue(estat, 'acaoSocial.mercadoTrabalho.pessoas');
    consolidado.acaoSocial.criancaAdolescenteQtd += getValue(estat, 'acaoSocial.criancaAdolescente.quantidade');
    consolidado.acaoSocial.criancaAdolescentePessoas += getValue(estat, 'acaoSocial.criancaAdolescente.pessoas');
    consolidado.acaoSocial.outrosAcaoSocialQtd += getValue(estat, 'acaoSocial.outrosAcaoSocial.quantidade');
    consolidado.acaoSocial.outrosAcaoSocialPessoas += getValue(estat, 'acaoSocial.outrosAcaoSocial.pessoas');
    consolidado.acaoSocial.totalAcaoSocialQtd += getValue(estat, 'acaoSocial.totalAcaoSocial.quantidade');
    consolidado.acaoSocial.totalAcaoSocialPessoas += getValue(estat, 'acaoSocial.totalAcaoSocial.pessoas');
    consolidado.acaoSocial.crecheQtd += getValue(estat, 'acaoSocial.creche.quantidade');
    consolidado.acaoSocial.crechePessoas += getValue(estat, 'acaoSocial.creche.pessoas');
    consolidado.acaoSocial.reforcoEscolarQtd += getValue(estat, 'acaoSocial.reforcoEscolar.quantidade');
    consolidado.acaoSocial.reforcoEscolarPessoas += getValue(estat, 'acaoSocial.reforcoEscolar.pessoas');
    consolidado.acaoSocial.alfabetizacaoQtd += getValue(estat, 'acaoSocial.alfabetizacao.quantidade');
    consolidado.acaoSocial.alfabetizacaoPessoas += getValue(estat, 'acaoSocial.alfabetizacao.pessoas');
    consolidado.acaoSocial.educacaoInfantilQtd += getValue(estat, 'acaoSocial.educacaoInfantil.quantidade');
    consolidado.acaoSocial.educacaoInfantilPessoas += getValue(estat, 'acaoSocial.educacaoInfantil.pessoas');
    consolidado.acaoSocial.ensinoFundamentalQtd += getValue(estat, 'acaoSocial.ensinoFundamental.quantidade');
    consolidado.acaoSocial.ensinoFundamentalPessoas += getValue(estat, 'acaoSocial.ensinoFundamental.pessoas');
    consolidado.acaoSocial.ensinoProfissionalizanteQtd += getValue(estat, 'acaoSocial.ensinoProfissionalizante.quantidade');
    consolidado.acaoSocial.ensinoProfissionalizantePessoas += getValue(estat, 'acaoSocial.ensinoProfissionalizante.pessoas');
    consolidado.acaoSocial.outrosEducacaoQtd += getValue(estat, 'acaoSocial.outrosEducacao.quantidade');
    consolidado.acaoSocial.outrosEducacaoPessoas += getValue(estat, 'acaoSocial.outrosEducacao.pessoas');
    consolidado.acaoSocial.totalEducacaoQtd += getValue(estat, 'acaoSocial.totalEducacao.quantidade');
    consolidado.acaoSocial.totalEducacaoPessoas += getValue(estat, 'acaoSocial.totalEducacao.pessoas');

    // Projetos Sociais
    consolidado.projetosSociais.alimentosQtd += getValue(estat, 'projetosSociais.alimentos.quantidade');
    consolidado.projetosSociais.alimentosPessoas += getValue(estat, 'projetosSociais.alimentos.pessoas');
    consolidado.projetosSociais.roupasQtd += getValue(estat, 'projetosSociais.roupas.quantidade');
    consolidado.projetosSociais.roupasPessoas += getValue(estat, 'projetosSociais.roupas.pessoas');
    consolidado.projetosSociais.juridicaQtd += getValue(estat, 'projetosSociais.juridica.quantidade');
    consolidado.projetosSociais.juridicaPessoas += getValue(estat, 'projetosSociais.juridica.pessoas');
    consolidado.projetosSociais.psicologicaQtd += getValue(estat, 'projetosSociais.psicologica.quantidade');
    consolidado.projetosSociais.psicologicaPessoas += getValue(estat, 'projetosSociais.psicologica.pessoas');
    consolidado.projetosSociais.outrosQtd += getValue(estat, 'projetosSociais.outros.quantidade');
    consolidado.projetosSociais.outrosPessoas += getValue(estat, 'projetosSociais.outros.pessoas');

    // Projeto Educacional (12.1 a 12.5)
    consolidado.projetoEducacional.palestrasQtd += getValue(estat, 'projetoEducacional.palestras.quantidade');
    consolidado.projetoEducacional.palestrasPessoas += getValue(estat, 'projetoEducacional.palestras.pessoas');
    consolidado.projetoEducacional.cursosQtd += getValue(estat, 'projetoEducacional.cursos.quantidade');
    consolidado.projetoEducacional.cursosPessoas += getValue(estat, 'projetoEducacional.cursos.pessoas');
    consolidado.projetoEducacional.lideresQtd += getValue(estat, 'projetoEducacional.lideres.quantidade');
    consolidado.projetoEducacional.lideresPessoas += getValue(estat, 'projetoEducacional.lideres.pessoas');
    consolidado.projetoEducacional.acampamentosQtd += getValue(estat, 'projetoEducacional.acampamentos.quantidade');
    consolidado.projetoEducacional.acampamentosPessoas += getValue(estat, 'projetoEducacional.acampamentos.pessoas');
    consolidado.projetoEducacional.outrosQtd += getValue(estat, 'projetoEducacional.outros.quantidade');
    consolidado.projetoEducacional.outrosPessoas += getValue(estat, 'projetoEducacional.outros.pessoas');
    consolidado.projetoEducacional.totalQtd += getValue(estat, 'projetoEducacional.total.quantidade');
    consolidado.projetoEducacional.totalPessoas += getValue(estat, 'projetoEducacional.total.pessoas');

    // Ministérios (13.1 a 13.10)
    consolidado.ministerios.acaoSocialQtd += getValue(estat, 'ministerios.acaoSocial.quantos');
    consolidado.ministerios.acaoSocialPessoas += getValue(estat, 'ministerios.acaoSocial.pessoas');
    consolidado.ministerios.apoioAdministrativoQtd += getValue(estat, 'ministerios.apoioAdministrativo.quantos');
    consolidado.ministerios.apoioAdministrativoPessoas += getValue(estat, 'ministerios.apoioAdministrativo.pessoas');
    consolidado.ministerios.expansaoMissionariaQtd += getValue(estat, 'ministerios.expansaoMissionaria.quantos');
    consolidado.ministerios.expansaoMissionariaPessoas += getValue(estat, 'ministerios.expansaoMissionaria.pessoas');
    consolidado.ministerios.educacaoCristaQtd += getValue(estat, 'ministerios.educacaoCrista.quantos');
    consolidado.ministerios.educacaoCristaPessoas += getValue(estat, 'ministerios.educacaoCrista.pessoas');
    consolidado.ministerios.comunicacaoQtd += getValue(estat, 'ministerios.comunicacao.quantos');
    consolidado.ministerios.comunicacaoPessoas += getValue(estat, 'ministerios.comunicacao.pessoas');
    consolidado.ministerios.musicaArteQtd += getValue(estat, 'ministerios.musicaArte.quantos');
    consolidado.ministerios.musicaArtePessoas += getValue(estat, 'ministerios.musicaArte.pessoas');
    consolidado.ministerios.ornamentacaoQtd += getValue(estat, 'ministerios.ornamentacao.quantos');
    consolidado.ministerios.ornamentacaoPessoas += getValue(estat, 'ministerios.ornamentacao.pessoas');
    consolidado.ministerios.apoioPastoralQtd += getValue(estat, 'ministerios.apoioPastoral.quantos');
    consolidado.ministerios.apoioPastoralPessoas += getValue(estat, 'ministerios.apoioPastoral.pessoas');
    consolidado.ministerios.intercessaoQtd += getValue(estat, 'ministerios.intercessao.quantos');
    consolidado.ministerios.intercessaoPessoas += getValue(estat, 'ministerios.intercessao.pessoas');
    consolidado.ministerios.outrosQtd += getValue(estat, 'ministerios.outros.quantos');
    consolidado.ministerios.outrosPessoas += getValue(estat, 'ministerios.outros.pessoas');

    // Expansão
    consolidado.expansao.pontosMissionarios += getValue(estat, 'expansao.pontosMissionarios');
    consolidado.expansao.gruposEstudoBiblico += getValue(estat, 'expansao.gruposEstudoBiblico');
    consolidado.expansao.pessoasGrupos += getValue(estat, 'expansao.pessoasGrupos');
    consolidado.expansao.congregacoes += getValue(estat, 'expansao.congregacoes');

    // Publicações
    consolidado.publicacoes.vozMissionaria += getValue(estat, 'publicacoes.vozMissionaria');
    consolidado.publicacoes.noCenaculo += getValue(estat, 'publicacoes.noCenaculo');
    consolidado.publicacoes.outras += getValue(estat, 'publicacoes.outras');

    // Material de Ensino
    consolidado.materialEnsino.kitCrescer += getValue(estat, 'materialEnsino.kitCrescer');
    consolidado.materialEnsino.bemTeViJardim += getValue(estat, 'materialEnsino.bemTeViJardim');
    consolidado.materialEnsino.bemTeVi += getValue(estat, 'materialEnsino.bemTeVi');
    consolidado.materialEnsino.bemTeViVoo += getValue(estat, 'materialEnsino.bemTeViVoo');
    consolidado.materialEnsino.flamulaJuvenil += getValue(estat, 'materialEnsino.flamulaJuvenil');
    consolidado.materialEnsino.cruzMalta += getValue(estat, 'materialEnsino.cruzMalta');
    consolidado.materialEnsino.emMarcha += getValue(estat, 'materialEnsino.emMarcha');
    consolidado.materialEnsino.outros += getValue(estat, 'materialEnsino.outros');

    // Propriedades (estrutura: propriedades.templo.total, propriedades.casaPastoral.total, etc.)
    consolidado.propriedades.templos += getValue(estat, 'propriedades.templo.total');
    consolidado.propriedades.casasPastorais += getValue(estat, 'propriedades.casaPastoral.total');
    consolidado.propriedades.edificiosEducacionais += getValue(estat, 'propriedades.edificiosEducacionais.total');
    consolidado.propriedades.acampamentos += getValue(estat, 'propriedades.acampamentos.total');
    consolidado.propriedades.terrenos += getValue(estat, 'propriedades.terrenos.total');
    consolidado.propriedades.outrosImoveis += getValue(estat, 'propriedades.outrosImoveis.total');
  }

  return consolidado;
}
