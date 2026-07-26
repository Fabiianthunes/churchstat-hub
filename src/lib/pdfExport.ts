import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface EstatisticasData {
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
  ano: number;
}

const n = (val: any): number => Number(val) || 0;

function checkNewPage(doc: jsPDF, yPosition: number, threshold = 230): number {
  if (yPosition > threshold) {
    doc.addPage();
    return 20;
  }
  return yPosition;
}

export function exportStatisticsToPDF(
  data: EstatisticasData, 
  churchName: string,
  clerigoName?: string,
  distritoName?: string
) {
  const doc = new jsPDF();
  const ano = data.ano || new Date().getFullYear();
  
  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Relatório de Estatísticas Eclesiásticas', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Igreja: ${churchName}`, 105, 30, { align: 'center' });
  doc.text(`Ano: ${ano}`, 105, 37, { align: 'center' });
  
  if (clerigoName) {
    doc.text(`Clérigo Responsável: ${clerigoName}`, 105, 44, { align: 'center' });
  }
  if (distritoName) {
    doc.text(`Distrito: ${distritoName}`, 105, 51, { align: 'center' });
  }
  
  let y = clerigoName || distritoName ? 65 : 50;

  // =============================================
  // Seção 1 - Identificação
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 1 - Identificação e Rol de Membros', 14, y);
  y += 7;
  
  const ident = data.identificacao || {};
  if (ident) {
    autoTable(doc, {
      startY: y,
      head: [['Campo', 'Homens', 'Mulheres', 'Total']],
      body: [
        ['Total de Membros arrolados no ano anterior', n(ident.totalAnoAnterior?.homens), n(ident.totalAnoAnterior?.mulheres), n(ident.totalAnoAnterior?.total)],
        ['1.1 - Profissão de Fé e batismo', n(ident.recebidos?.profissaoFe?.homens), n(ident.recebidos?.profissaoFe?.mulheres), n(ident.recebidos?.profissaoFe?.total)],
        ['1.2 - Confirmação de Pacto Batismal', n(ident.recebidos?.confirmacaoPacto?.homens), n(ident.recebidos?.confirmacaoPacto?.mulheres), n(ident.recebidos?.confirmacaoPacto?.total)],
        ['1.3 - Assunção de Votos', n(ident.recebidos?.assuncaoVotos?.homens), n(ident.recebidos?.assuncaoVotos?.mulheres), n(ident.recebidos?.assuncaoVotos?.total)],
        ['1.4 - Readmissão no Concílio Local', n(ident.recebidos?.readmissaoConcilio?.homens), n(ident.recebidos?.readmissaoConcilio?.mulheres), n(ident.recebidos?.readmissaoConcilio?.total)],
        ['1.5 - Readmissão - Decisão Instância Superior', n(ident.recebidos?.readmissaoSuperior?.homens), n(ident.recebidos?.readmissaoSuperior?.mulheres), n(ident.recebidos?.readmissaoSuperior?.total)],
        ['1.6 - Transferência de outra Igreja Metodista', n(ident.recebidos?.transferencia?.homens), n(ident.recebidos?.transferencia?.mulheres), n(ident.recebidos?.transferencia?.total)],
        ['TOTAL DE RECEBIDOS', n(ident.recebidos?.total?.homens), n(ident.recebidos?.total?.mulheres), n(ident.recebidos?.total?.total)],
      ],
      theme: 'striped',
      headStyles: { fillColor: [66, 66, 66] },
    });
    y = (doc as any).lastAutoTable.finalY + 10;
  }

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 2 - Desligados
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 2 - Desligados (ou Transferidos)', 14, y);
  y += 7;
  
  const desl = data.desligados || {};
  autoTable(doc, {
    startY: y,
    head: [['Motivo', 'Homens', 'Mulheres', 'Total']],
    body: [
      ['2.1 - Solicitação', n(desl.solicitacao?.homens), n(desl.solicitacao?.mulheres), n(desl.solicitacao?.total)],
      ['2.2 - Abdicação de Votos', n(desl.abdicacao?.homens), n(desl.abdicacao?.mulheres), n(desl.abdicacao?.total)],
      ['2.3 - Decisão da CLAM', n(desl.decisaoClam?.homens), n(desl.decisaoClam?.mulheres), n(desl.decisaoClam?.total)],
      ['2.4 - Julgamento', n(desl.julgamento?.homens), n(desl.julgamento?.mulheres), n(desl.julgamento?.total)],
      ['2.5 - Morte', n(desl.morte?.homens), n(desl.morte?.mulheres), n(desl.morte?.total)],
      ['2.6 - Transferência p/ outra Igreja Metodista', n(desl.transferencia?.homens), n(desl.transferencia?.mulheres), n(desl.transferencia?.total)],
      ['2.7 - Ordem Presbiteral / Ministério Pastoral', n(desl.ordemPresbiteral?.homens), n(desl.ordemPresbiteral?.mulheres), n(desl.ordemPresbiteral?.total)],
      ['TOTAL DE DESLIGADOS', n(desl.total?.homens), n(desl.total?.mulheres), n(desl.total?.total)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 3 - Resumo
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 3 - Resumo', 14, y);
  y += 7;
  
  const tAnoAntH = n(ident.totalAnoAnterior?.homens);
  const tAnoAntM = n(ident.totalAnoAnterior?.mulheres);
  const recTotH = n(ident.recebidos?.total?.homens);
  const recTotM = n(ident.recebidos?.total?.mulheres);
  const desTotH = n(desl.total?.homens);
  const desTotM = n(desl.total?.mulheres);
  const membrosH = tAnoAntH + recTotH - desTotH;
  const membrosM = tAnoAntM + recTotM - desTotM;
  const membrosT = membrosH + membrosM;
  const ajH = n(data.resumo?.ajuste?.homens);
  const ajM = n(data.resumo?.ajuste?.mulheres);
  const finalH = membrosH + ajH;
  const finalM = membrosM + ajM;
  const finalT = finalH + finalM;
  
  autoTable(doc, {
    startY: y,
    head: [['Categoria', 'Homens', 'Mulheres', 'Total']],
    body: [
      ['3.4 - Total de Membros Atuais (calculado)', membrosH, membrosM, membrosT],
      ['Ajuste de erro estatístico', ajH, ajM, ajH + ajM],
      ['3.5 - TOTAL FINAL DE MEMBROS', finalH, finalM, finalT],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 4 - Ministério Leigo
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 4 - Ministério Leigo', 14, y);
  y += 7;
  
  const ml = data.ministerioLeigo || {};
  autoTable(doc, {
    startY: y,
    head: [['Categoria', 'Homens', 'Mulheres', 'Total']],
    body: [
      [`4.1 - Evangelistas consagrados/as em ${ano}`, n(ml.evangelistas2025?.homens), n(ml.evangelistas2025?.mulheres), n(ml.evangelistas2025?.total)],
      ['4.2 - Evangelistas consagrados/as anos anteriores', n(ml.evangelistasAnteriores?.homens), n(ml.evangelistasAnteriores?.mulheres), n(ml.evangelistasAnteriores?.total)],
      ['4.3 - Pastores/as Acadêmicos/as', n(ml.pastoresAcademicos?.homens), n(ml.pastoresAcademicos?.mulheres), n(ml.pastoresAcademicos?.total)],
      ['4.4 - Estudantes de Teologia', n(ml.estudantesTeologia?.homens), n(ml.estudantesTeologia?.mulheres), n(ml.estudantesTeologia?.total)],
      [`4.5 - Missionários/as em ${ano}`, n(ml.missionarios?.homens), n(ml.missionarios?.mulheres), n(ml.missionarios?.total)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 5 - Não Professos
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 5 - Metodistas Não Professos', 14, y);
  y += 7;
  
  const np = data.naoProfessos || {};
  const npCriancasHomens = n(np.criancas?.homens);
  const npCriancasMulheres = n(np.criancas?.mulheres);
  const npCriancasTotal = npCriancasHomens + npCriancasMulheres;
  const npJuvenisHomens = n(np.juvenisAdultos?.homens);
  const npJuvenisMulheres = n(np.juvenisAdultos?.mulheres);
  const npJuvenisTotal = npJuvenisHomens + npJuvenisMulheres;
  const npTotalHomens = npCriancasHomens + npJuvenisHomens;
  const npTotalMulheres = npCriancasMulheres + npJuvenisMulheres;
  const npTotalGeral = npTotalHomens + npTotalMulheres;

  autoTable(doc, {
    startY: y,
    head: [['Categoria', 'Homens', 'Mulheres', 'Total']],
    body: [
      ['5.1 - Crianças não professas (até 11 anos)', npCriancasHomens, npCriancasMulheres, npCriancasTotal],
      ['5.2 - Juvenis, jovens e adultos não professos (12+)', npJuvenisHomens, npJuvenisMulheres, npJuvenisTotal],
      ['TOTAL DE NÃO PROFESSOS', npTotalHomens, npTotalMulheres, npTotalGeral],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 6 - Ofícios Religiosos
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 6 - Ofícios Religiosos', 14, y);
  y += 7;
  
  const of = data.oficios || {};
  autoTable(doc, {
    startY: y,
    head: [['Tipo', 'Homens', 'Mulheres', 'Total']],
    body: [
      [`6.1 - Batismos Infantis em ${ano}`, n(of.batismos?.homens), n(of.batismos?.mulheres), n(of.batismos?.total)],
      [`6.2 - Ofícios Fúnebres em ${ano}`, n(of.funebres?.homens), n(of.funebres?.mulheres), n(of.funebres?.total)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 5;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`6.3 - Ofícios Matrimoniais em ${ano}: ${n(of.matrimoniais)}`, 14, y);
  y += 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 7 - Sociedades e Ministérios
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 7 - Sociedades e Ministérios', 14, y);
  y += 7;
  
  const soc = data.sociedades || {};
  autoTable(doc, {
    startY: y,
    head: [['Sociedade/Ministério', 'Quantidade', 'Participantes']],
    body: [
      ['7.1 - Deptos. Trabalho c/ Crianças', n(soc.criancas?.quantidade), n(soc.criancas?.participantes)],
      ['7.2 - Sociedade de Juvenis', n(soc.juvenis?.quantidade), n(soc.juvenis?.participantes)],
      ['7.2a - Ministério de Juvenis', n(soc.ministerioJuvenis?.quantidade), n(soc.ministerioJuvenis?.participantes)],
      ['7.3 - Sociedade de Jovens', n(soc.jovens?.quantidade), n(soc.jovens?.participantes)],
      ['7.3a - Ministério de Jovens', n(soc.ministerioJovens?.quantidade), n(soc.ministerioJovens?.participantes)],
      ['7.4 - Sociedade de Mulheres', n(soc.mulheres?.quantidade), n(soc.mulheres?.participantes)],
      ['7.4a - Ministério de Mulheres', n(soc.ministerioMulheres?.quantidade), n(soc.ministerioMulheres?.participantes)],
      ['7.5 - Sociedade de Homens', n(soc.homens?.quantidade), n(soc.homens?.participantes)],
      ['7.5a - Ministério de Homens', n(soc.ministerioHomens?.quantidade), n(soc.ministerioHomens?.participantes)],
      ['7.6 - Sociedade Mocidade', n(soc.mocidade?.quantidade), n(soc.mocidade?.participantes)],
      ['7.6a - Ministério Mocidade', n(soc.ministerioMocidade?.quantidade), n(soc.ministerioMocidade?.participantes)],
      ['7.7 - Sociedade Mista', n(soc.mista?.quantidade), n(soc.mista?.participantes)],
      ['7.7a - Ministério Misto', n(soc.ministerioMisto?.quantidade), n(soc.ministerioMisto?.participantes)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 8 - Escola Dominical
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 8 - Escola Dominical', 14, y);
  y += 7;
  
  const ed = data.escolaDominical || {};
  autoTable(doc, {
    startY: y,
    head: [['Categoria', 'Homens', 'Mulheres', 'Total']],
    body: [
      ['8.1 - Crianças matriculadas', n(ed.criancas?.homens), n(ed.criancas?.mulheres), n(ed.criancas?.total)],
      ['8.2 - Juvenis matriculados', n(ed.juvenis?.homens), n(ed.juvenis?.mulheres), n(ed.juvenis?.total)],
      ['8.3 - Jovens matriculados', n(ed.jovens?.homens), n(ed.jovens?.mulheres), n(ed.jovens?.total)],
      ['8.4 - Adultos matriculados', n(ed.adultos?.homens), n(ed.adultos?.mulheres), n(ed.adultos?.total)],
      ['8.5 - Oficiais e Professores', n(ed.oficiaisProfessores?.homens), n(ed.oficiaisProfessores?.mulheres), n(ed.oficiaisProfessores?.total)],
      ['8.6 - Outras Classes', n(ed.outras?.homens), n(ed.outras?.mulheres), n(ed.outras?.total)],
      ['TOTAL GERAL ED', n(ed.total?.homens), n(ed.total?.mulheres), n(ed.total?.total)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 5;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`9.1 - Quantidade de ED: ${n(ed.quantidadeED)}`, 14, y);
  y += 5;
  doc.text(`9.2 - Assistência Média: ${n(ed.assistenciaMedia)}`, 14, y);
  y += 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 10 - Ação Social (AMAS)
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 10 - Ação Social (AMAS)', 14, y);
  y += 7;
  
  const as = data.acaoSocial || {};
  if (as.cnpjAMAS) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`CNPJ AMAS: ${as.cnpjAMAS}`, 14, y);
    y += 7;
  }
  
  autoTable(doc, {
    startY: y,
    head: [['Campo', 'Quantidade', 'Pessoas']],
    body: [
      ['ÁREA 01 – AÇÃO SOCIAL', '', ''],
      ['10.1 - PAIF', n(as.paif?.quantidade), n(as.paif?.pessoas)],
      ['10.2 - PAEFI', n(as.paefi?.quantidade), n(as.paefi?.pessoas)],
      ['10.3 - Pessoas em situação de Rua', n(as.situacaoRua?.quantidade), n(as.situacaoRua?.pessoas)],
      ['10.4 - Integração ao Mercado de Trabalho', n(as.mercadoTrabalho?.quantidade), n(as.mercadoTrabalho?.pessoas)],
      ['10.5 - Apoio à Criança e ao Adolescente', n(as.criancaAdolescente?.quantidade), n(as.criancaAdolescente?.pessoas)],
      ['10.6 - Outros serviços de Ação Social', n(as.outrosAcaoSocial?.quantidade), n(as.outrosAcaoSocial?.pessoas)],
      ['TOTAL ÁREA 01', n(as.totalAcaoSocial?.quantidade), n(as.totalAcaoSocial?.pessoas)],
      ['', '', ''],
      ['ÁREA 02 – EDUCAÇÃO', '', ''],
      ['10.7 - Creche', n(as.creche?.quantidade), n(as.creche?.pessoas)],
      ['10.8 - Reforço Escolar', n(as.reforcoEscolar?.quantidade), n(as.reforcoEscolar?.pessoas)],
      ['10.9 - Alfabetização', n(as.alfabetizacao?.quantidade), n(as.alfabetizacao?.pessoas)],
      ['10.10 - Educação Infantil', n(as.educacaoInfantil?.quantidade), n(as.educacaoInfantil?.pessoas)],
      ['10.11 - Ensino Fundamental', n(as.ensinoFundamental?.quantidade), n(as.ensinoFundamental?.pessoas)],
      ['10.12 - Ensino Profissionalizante', n(as.ensinoProfissionalizante?.quantidade), n(as.ensinoProfissionalizante?.pessoas)],
      ['10.13 - Outros serviços de Educação', n(as.outrosEducacao?.quantidade), n(as.outrosEducacao?.pessoas)],
      ['TOTAL ÁREA 02', n(as.totalEducacao?.quantidade), n(as.totalEducacao?.pessoas)],
      ['', '', ''],
      ['ÁREA 03 – SAÚDE', '', ''],
      ['10.14 - Atendimento Ambulatorial', n(as.atendimentoAmbulatorial?.quantidade), n(as.atendimentoAmbulatorial?.pessoas)],
      ['10.15 - Dependência Química', n(as.dependenciaQuimica?.quantidade), n(as.dependenciaQuimica?.pessoas)],
      ['10.16 - Dep. Química / Suporte Familiares', n(as.dependenciaQuimicaFamilia?.quantidade), n(as.dependenciaQuimicaFamilia?.pessoas)],
      ['10.17 - Outros serviços de Saúde', n(as.outrosSaude?.quantidade), n(as.outrosSaude?.pessoas)],
      ['TOTAL ÁREA 03', n(as.totalSaude?.quantidade), n(as.totalSaude?.pessoas)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 11 - Projetos Sociais
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 11 - Projetos Sociais da Igreja Local', 14, y);
  y += 7;
  
  const ps = data.projetosSociais || {};
  autoTable(doc, {
    startY: y,
    head: [['Projeto', 'Quantidade', 'Pessoas']],
    body: [
      ['ÁREA 01 – ASSISTÊNCIA SOCIAL', '', ''],
      ['11.1 - Acolhimento à Pessoa Idosa', n(ps.acolhimentoIdosa?.quantidade), n(ps.acolhimentoIdosa?.pessoas)],
      ['11.2 - Proteção à Família e Indivíduos', n(ps.protecaoFamilia?.quantidade), n(ps.protecaoFamilia?.pessoas)],
      ['11.3 - Pessoas em situação de Rua', n(ps.situacaoRua?.quantidade), n(ps.situacaoRua?.pessoas)],
      ['11.4 - Cestas Básicas', n(ps.cestasBasicas?.quantidade), n(ps.cestasBasicas?.pessoas)],
      ['11.5 - Apoio à Criança e ao Adolescente', n(ps.apoioCrianca?.quantidade), n(ps.apoioCrianca?.pessoas)],
      ['11.6 - Projeto Sombra e Água Fresca', n(ps.sombraAgua?.quantidade), n(ps.sombraAgua?.pessoas)],
      ['11.7 - Outros serviços', n(ps.outrosAssistencia?.quantidade), n(ps.outrosAssistencia?.pessoas)],
      ['TOTAL ÁREA 01', n(ps.totalAssistencia?.quantidade), n(ps.totalAssistencia?.pessoas)],
      ['', '', ''],
      ['ÁREA 02 – EDUCAÇÃO', '', ''],
      ['11.8 - Reforço Escolar', n(ps.reforcoEscolar?.quantidade), n(ps.reforcoEscolar?.pessoas)],
      ['11.9 - Alfabetização', n(ps.alfabetizacao?.quantidade), n(ps.alfabetizacao?.pessoas)],
      ['11.10 - Artesanato, Pintura, Corte e Costura', n(ps.artesanato?.quantidade), n(ps.artesanato?.pessoas)],
      ['11.11 - Outros serviços de Educação', n(ps.outrosEducacao?.quantidade), n(ps.outrosEducacao?.pessoas)],
      ['TOTAL ÁREA 02', n(ps.totalEducacao?.quantidade), n(ps.totalEducacao?.pessoas)],
      ['', '', ''],
      ['ÁREA 03 – SAÚDE', '', ''],
      ['11.12 - Dependência Química', n(ps.dependenciaQuimica?.quantidade), n(ps.dependenciaQuimica?.pessoas)],
      ['11.13 - Dep. Química / Suporte Familiares', n(ps.dependenciaFamilia?.quantidade), n(ps.dependenciaFamilia?.pessoas)],
      ['11.14 - Outros serviços de Saúde', n(ps.outrosSaude?.quantidade), n(ps.outrosSaude?.pessoas)],
      ['TOTAL ÁREA 03', n(ps.totalSaude?.quantidade), n(ps.totalSaude?.pessoas)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 12 - Projeto Educacional
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 12 - Ensino – Projetos da Igreja Local', 14, y);
  y += 7;
  
  const pe = data.projetoEducacional || {};
  autoTable(doc, {
    startY: y,
    head: [['Projeto', 'Quantidade', 'Pessoas']],
    body: [
      ['12.1 - Palestras Motivacionais ou Educativas', n(pe.palestras?.quantidade), n(pe.palestras?.pessoas)],
      ['12.2 - Cursos de Preparação de Professores para ED', n(pe.cursos?.quantidade), n(pe.cursos?.pessoas)],
      ['12.3 - Curso de Formação de Líderes', n(pe.lideres?.quantidade), n(pe.lideres?.pessoas)],
      ['12.4 - Acampamentos e Retiros', n(pe.acampamentos?.quantidade), n(pe.acampamentos?.pessoas)],
      ['12.5 - Outros Projetos', n(pe.outros?.quantidade), n(pe.outros?.pessoas)],
      ['TOTAL', n(pe.total?.quantidade), n(pe.total?.pessoas)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 13 - Ministérios
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 13 - Ministérios', 14, y);
  y += 7;
  
  const min = data.ministerios || {};
  autoTable(doc, {
    startY: y,
    head: [['Ministério', 'Quantos?', 'Pessoas']],
    body: [
      ['13.1 - Ação Social', n(min.acaoSocial?.quantos), n(min.acaoSocial?.pessoas)],
      ['13.2 - Apoio Administrativo', n(min.apoioAdministrativo?.quantos), n(min.apoioAdministrativo?.pessoas)],
      ['13.3 - Expansão Missionária', n(min.expansaoMissionaria?.quantos), n(min.expansaoMissionaria?.pessoas)],
      ['13.4 - Educação Cristã', n(min.educacaoCrista?.quantos), n(min.educacaoCrista?.pessoas)],
      ['13.5 - Comunicação', n(min.comunicacao?.quantos), n(min.comunicacao?.pessoas)],
      ['13.6 - Música & Arte / Louvor', n(min.musicaArte?.quantos), n(min.musicaArte?.pessoas)],
      ['13.7 - Ornamentação', n(min.ornamentacao?.quantos), n(min.ornamentacao?.pessoas)],
      ['13.8 - Apoio Pastoral', n(min.apoioPastoral?.quantos), n(min.apoioPastoral?.pessoas)],
      ['13.9 - Intercessão', n(min.intercessao?.quantos), n(min.intercessao?.pessoas)],
      ['13.10 - Outros', n(min.outros?.quantos), n(min.outros?.pessoas)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 14 - Expansão Missionária
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 14 - Expansão Missionária', 14, y);
  y += 7;
  
  const exp = data.expansao || {};
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`14.1 - Pontos Missionários ao final de ${ano}: ${n(exp.pontosMissionarios)}`, 14, y);
  y += 5;
  doc.text(`14.2 - Grupos formados em ${ano}: ${n(exp.gruposEstudoBiblico)}`, 14, y);
  y += 5;
  doc.text(`14.2a - Pessoas nos Grupos em ${ano}: ${n(exp.pessoasGrupos)}`, 14, y);
  y += 5;
  doc.text(`14.3 - Congregações ao final de ${ano}: ${n(exp.congregacoes)}`, 14, y);
  y += 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 15 - Publicações
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 15 - Publicações', 14, y);
  y += 7;
  
  const pub = data.publicacoes || {};
  autoTable(doc, {
    startY: y,
    head: [['Publicação', 'Quantidade']],
    body: [
      ['15.1 - Voz Missionária', n(pub.vozMissionaria)],
      ['15.2 - No Cenáculo', n(pub.noCenaculo)],
      ['15.5 - Outras Publicações', n(pub.outras)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 16 - Material de Ensino
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`Seção 16 - Material de Ensino da ED em ${ano}`, 14, y);
  y += 7;
  
  const me = data.materialEnsino || {};
  autoTable(doc, {
    startY: y,
    head: [['Material', 'Quantidade']],
    body: [
      ['16.1 - Kit Crescer Bem-Te-Vi', n(me.kitCrescer)],
      ['16.2 - Bem-Te-Vi Jardim', n(me.bemTeViJardim)],
      ['16.3 - Bem-Te-Vi', n(me.bemTeVi)],
      ['16.4 - Bem-Te-Vi em Vôo', n(me.bemTeViVoo)],
      ['16.5 - Flâmula Juvenil', n(me.flamulaJuvenil)],
      ['16.6 - Cruz de Malta', n(me.cruzMalta)],
      ['16.7 - Em Marcha', n(me.emMarcha)],
      ['16.8 - Outros', n(me.outros)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  y = checkNewPage(doc, y);

  // =============================================
  // Seção 17 - Propriedades
  // =============================================
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Seção 17 - Propriedades', 14, y);
  y += 7;
  
  const prop = data.propriedades || {};
  autoTable(doc, {
    startY: y,
    head: [['Tipo', 'Próprio', 'Alugado', 'Cedido', 'Total']],
    body: [
      ['17.1 - Templos', n(prop.templo?.proprio), n(prop.templo?.alugado), n(prop.templo?.cedido), n(prop.templo?.total)],
      ['17.2 - Casas Pastorais', n(prop.casaPastoral?.proprio), n(prop.casaPastoral?.alugado), n(prop.casaPastoral?.cedido), n(prop.casaPastoral?.total)],
      ['17.3 - Edifícios Educacionais', n(prop.edificiosEducacionais?.proprio), n(prop.edificiosEducacionais?.alugado), n(prop.edificiosEducacionais?.cedido), n(prop.edificiosEducacionais?.total)],
      ['17.4 - Acampamentos', n(prop.acampamentos?.proprio), n(prop.acampamentos?.alugado), n(prop.acampamentos?.cedido), n(prop.acampamentos?.total)],
      ['17.5 - Terrenos', n(prop.terrenos?.proprio), n(prop.terrenos?.alugado), n(prop.terrenos?.cedido), n(prop.terrenos?.total)],
      ['17.6 - Outros Imóveis', n(prop.outrosImoveis?.proprio), n(prop.outrosImoveis?.alugado), n(prop.outrosImoveis?.cedido), n(prop.outrosImoveis?.total)],
      ['TOTAL GERAL', n(prop.totalGeral?.proprio), n(prop.totalGeral?.alugado), n(prop.totalGeral?.cedido), n(prop.totalGeral?.total)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [66, 66, 66] },
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Página ${i} de ${pageCount}`, 105, 285, { align: 'center' });
    doc.text(`Gerado em ${new Date().toLocaleDateString('pt-BR')}`, 105, 290, { align: 'center' });
  }

  // Save
  doc.save(`relatorio-estatisticas-${churchName.replace(/\s+/g, '-')}-${ano}.pdf`);
}
