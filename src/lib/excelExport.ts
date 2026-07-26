import * as XLSX from "xlsx";

// Função auxiliar para extrair valores numéricos
const num = (val: any): number => Number(val) || 0;

export function exportStatisticsToExcel(
  data: any, 
  churchName: string,
  clerigoName?: string,
  distritoName?: string
) {
  const wb = XLSX.utils.book_new();
  const ano = data.ano || new Date().getFullYear();
  
  // =============================================
  // Sheet 1: Identificação
  // =============================================
  const identificacao = data.identificacao || {};
  const identificacaoData = [
    ["SEÇÃO 1 - IDENTIFICAÇÃO E ROL DE MEMBROS"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["Igreja", churchName, "", ""],
    ["Clérigo Responsável", clerigoName || "N/A", "", ""],
    ["Distrito", distritoName || "N/A", "", ""],
    ["Ano", ano, "", ""],
    [""],
    ["Total de Membros arrolados no ano anterior", 
      num(identificacao.totalAnoAnterior?.homens),
      num(identificacao.totalAnoAnterior?.mulheres),
      num(identificacao.totalAnoAnterior?.total)],
    [""],
    ["RECEBIDOS DURANTE O ANO"],
    [`1.1 - Quantos recebidos por "Profissão de Fé e batismo"?`, 
      num(identificacao.recebidos?.profissaoFe?.homens),
      num(identificacao.recebidos?.profissaoFe?.mulheres),
      num(identificacao.recebidos?.profissaoFe?.total)],
    [`1.2 - Quantos recebidos por "Confirmação de Pacto Batismal"?`, 
      num(identificacao.recebidos?.confirmacaoPacto?.homens),
      num(identificacao.recebidos?.confirmacaoPacto?.mulheres),
      num(identificacao.recebidos?.confirmacaoPacto?.total)],
    [`1.3 - Quantos recebidos por "Assunção de Votos"?`, 
      num(identificacao.recebidos?.assuncaoVotos?.homens),
      num(identificacao.recebidos?.assuncaoVotos?.mulheres),
      num(identificacao.recebidos?.assuncaoVotos?.total)],
    [`1.4 - Quantos recebidos por "Readmissão no Concílio Local"?`, 
      num(identificacao.recebidos?.readmissaoConcilio?.homens),
      num(identificacao.recebidos?.readmissaoConcilio?.mulheres),
      num(identificacao.recebidos?.readmissaoConcilio?.total)],
    [`1.5 - Quantos recebidos por "Readmissão - Decisão Instância Superior"?`, 
      num(identificacao.recebidos?.readmissaoSuperior?.homens),
      num(identificacao.recebidos?.readmissaoSuperior?.mulheres),
      num(identificacao.recebidos?.readmissaoSuperior?.total)],
    [`1.6 - Quantos recebidos por "Transferência de outra Igreja Metodista"?`, 
      num(identificacao.recebidos?.transferencia?.homens),
      num(identificacao.recebidos?.transferencia?.mulheres),
      num(identificacao.recebidos?.transferencia?.total)],
    [""],
    ["TOTAL DE RECEBIDOS", 
      num(identificacao.recebidos?.total?.homens),
      num(identificacao.recebidos?.total?.mulheres),
      num(identificacao.recebidos?.total?.total)],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(identificacaoData);
  XLSX.utils.book_append_sheet(wb, ws1, "Identificação");
  
  // =============================================
  // Sheet 2: Desligados
  // =============================================
  const desligados = data.desligados || {};
  const desligadosData = [
    ["SEÇÃO 2 - DESLIGADOS (OU TRANSFERIDOS)"],
    ["Campo", "Homens", "Mulheres", "Total"],
    [`2.1 - Quantos desligados por "Solicitação"?`, 
      num(desligados.solicitacao?.homens), num(desligados.solicitacao?.mulheres), num(desligados.solicitacao?.total)],
    [`2.2 - Quantos desligados por "Abdicação de Votos"?`, 
      num(desligados.abdicacao?.homens), num(desligados.abdicacao?.mulheres), num(desligados.abdicacao?.total)],
    [`2.3 - Quantos desligados por "Decisão da CLAM"?`, 
      num(desligados.decisaoClam?.homens), num(desligados.decisaoClam?.mulheres), num(desligados.decisaoClam?.total)],
    [`2.4 - Quantos desligados por "Julgamento"?`, 
      num(desligados.julgamento?.homens), num(desligados.julgamento?.mulheres), num(desligados.julgamento?.total)],
    [`2.5 - Quantos desligados por "Morte"?`, 
      num(desligados.morte?.homens), num(desligados.morte?.mulheres), num(desligados.morte?.total)],
    [`2.6 - Quantos desligados por "Transferência p/ outra Igreja Metodista"?`, 
      num(desligados.transferencia?.homens), num(desligados.transferencia?.mulheres), num(desligados.transferencia?.total)],
    [`2.7 - Quantos transferidos à "Ordem Presbiteral ou Ministério Pastoral"?`, 
      num(desligados.ordemPresbiteral?.homens), num(desligados.ordemPresbiteral?.mulheres), num(desligados.ordemPresbiteral?.total)],
    [""],
    ["TOTAL DE DESLIGADOS", 
      num(desligados.total?.homens), num(desligados.total?.mulheres), num(desligados.total?.total)],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(desligadosData);
  XLSX.utils.book_append_sheet(wb, ws2, "Desligados");
  
  // =============================================
  // Sheet 3: Resumo Geral
  // =============================================
  const resumo = data.resumo || {};
  
  const totalAnoAnteriorH = num(identificacao.totalAnoAnterior?.homens);
  const totalAnoAnteriorM = num(identificacao.totalAnoAnterior?.mulheres);
  const recebidosTotalH = num(identificacao.recebidos?.total?.homens);
  const recebidosTotalM = num(identificacao.recebidos?.total?.mulheres);
  const desligadosTotalH = num(desligados.total?.homens);
  const desligadosTotalM = num(desligados.total?.mulheres);
  
  const totalMembrosAtuaisHomens = totalAnoAnteriorH + recebidosTotalH - desligadosTotalH;
  const totalMembrosAtuaisMulheres = totalAnoAnteriorM + recebidosTotalM - desligadosTotalM;
  const totalMembrosAtuaisTotal = totalMembrosAtuaisHomens + totalMembrosAtuaisMulheres;
  
  const ajusteHomens = num(resumo.ajuste?.homens);
  const ajusteMulheres = num(resumo.ajuste?.mulheres);
  const totalFinalHomens = totalMembrosAtuaisHomens + ajusteHomens;
  const totalFinalMulheres = totalMembrosAtuaisMulheres + ajusteMulheres;
  const totalFinal = totalFinalHomens + totalFinalMulheres;
  
  const resumoData = [
    ["SEÇÃO 3 - RESUMO"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["3.1 - Total de Membros arrolados no ano anterior", 
      totalAnoAnteriorH, totalAnoAnteriorM, totalAnoAnteriorH + totalAnoAnteriorM],
    [`3.2 - Total de recebidos em ${ano}`, 
      recebidosTotalH, recebidosTotalM, recebidosTotalH + recebidosTotalM],
    [`3.3 - Total de desligados em ${ano}`, 
      desligadosTotalH, desligadosTotalM, desligadosTotalH + desligadosTotalM],
    ["3.4 - Total de membros atuais (calculado)", 
      totalMembrosAtuaisHomens, totalMembrosAtuaisMulheres, totalMembrosAtuaisTotal],
    [""],
    ["Ajuste de erro estatístico do ano anterior", ajusteHomens, ajusteMulheres, ajusteHomens + ajusteMulheres],
    [""],
    ["3.5 - TOTAL FINAL DE MEMBROS", totalFinalHomens, totalFinalMulheres, totalFinal],
  ];
  const ws3 = XLSX.utils.aoa_to_sheet(resumoData);
  XLSX.utils.book_append_sheet(wb, ws3, "Resumo");
  
  // =============================================
  // Sheet 4: Ministério Leigo
  // =============================================
  const ministerioLeigo = data.ministerioLeigo || {};
  const ministerioData = [
    ["SEÇÃO 4 - MINISTÉRIO LEIGO"],
    ["Campo", "Homens", "Mulheres", "Total"],
    [`4.1 - Evangelistas consagrados/as em ${ano}`, 
      num(ministerioLeigo.evangelistas2025?.homens), num(ministerioLeigo.evangelistas2025?.mulheres), num(ministerioLeigo.evangelistas2025?.total)],
    ["4.2 - Evangelistas consagrados/as nos anos anteriores", 
      num(ministerioLeigo.evangelistasAnteriores?.homens), num(ministerioLeigo.evangelistasAnteriores?.mulheres), num(ministerioLeigo.evangelistasAnteriores?.total)],
    ["4.3 - Pastores/as Acadêmicos/as Nomeados/as", 
      num(ministerioLeigo.pastoresAcademicos?.homens), num(ministerioLeigo.pastoresAcademicos?.mulheres), num(ministerioLeigo.pastoresAcademicos?.total)],
    ["4.4 - Estudantes de Teologia do 1º ao 3º Ano", 
      num(ministerioLeigo.estudantesTeologia?.homens), num(ministerioLeigo.estudantesTeologia?.mulheres), num(ministerioLeigo.estudantesTeologia?.total)],
    [`4.5 - Missionários/as Designados/as nomeados/as em ${ano}`, 
      num(ministerioLeigo.missionarios?.homens), num(ministerioLeigo.missionarios?.mulheres), num(ministerioLeigo.missionarios?.total)],
  ];
  const ws4 = XLSX.utils.aoa_to_sheet(ministerioData);
  XLSX.utils.book_append_sheet(wb, ws4, "Ministério Leigo");
  
  // =============================================
  // Sheet 5: Não Professos
  // =============================================
  const naoProfessos = data.naoProfessos || {};
  const npCriancasHomens = num(naoProfessos.criancas?.homens);
  const npCriancasMulheres = num(naoProfessos.criancas?.mulheres);
  const npCriancasTotal = npCriancasHomens + npCriancasMulheres;
  const npJuvenisHomens = num(naoProfessos.juvenisAdultos?.homens);
  const npJuvenisMulheres = num(naoProfessos.juvenisAdultos?.mulheres);
  const npJuvenisTotal = npJuvenisHomens + npJuvenisMulheres;
  const npTotalHomens = npCriancasHomens + npJuvenisHomens;
  const npTotalMulheres = npCriancasMulheres + npJuvenisMulheres;
  const npTotalGeral = npTotalHomens + npTotalMulheres;

  const naoProfessosData = [
    ["SEÇÃO 5 - METODISTAS NÃO PROFESSOS"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["5.1 - Crianças não professas (até 11 anos)", npCriancasHomens, npCriancasMulheres, npCriancasTotal],
    ["5.2 - Juvenis, jovens e adultos não professos (a partir de 12 anos)", npJuvenisHomens, npJuvenisMulheres, npJuvenisTotal],
    [""],
    ["TOTAL DE NÃO PROFESSOS", npTotalHomens, npTotalMulheres, npTotalGeral],
  ];
  const ws5 = XLSX.utils.aoa_to_sheet(naoProfessosData);
  XLSX.utils.book_append_sheet(wb, ws5, "Não Professos");
  
  // =============================================
  // Sheet 6: Ofícios
  // =============================================
  const oficios = data.oficios || {};
  const oficiosData = [
    ["SEÇÃO 6 - OFÍCIOS RELIGIOSOS"],
    ["Campo", "Homens", "Mulheres", "Total"],
    [`6.1 - Batismos Infantis em ${ano}`, 
      num(oficios.batismos?.homens), num(oficios.batismos?.mulheres), num(oficios.batismos?.total)],
    [`6.2 - Ofícios Fúnebres em ${ano}`, 
      num(oficios.funebres?.homens), num(oficios.funebres?.mulheres), num(oficios.funebres?.total)],
    [""],
    [`6.3 - Ofícios Matrimoniais em ${ano} (Somente Total)`, "", "", num(oficios.matrimoniais)],
  ];
  const ws6 = XLSX.utils.aoa_to_sheet(oficiosData);
  XLSX.utils.book_append_sheet(wb, ws6, "Ofícios");
  
  // =============================================
  // Sheet 7: Sociedades
  // =============================================
  const sociedades = data.sociedades || {};
  const sociedadesData = [
    ["SEÇÃO 7 - SOCIEDADES E MINISTÉRIOS"],
    ["Sociedade/Ministério", "Quantidade", "Participantes"],
    ["7.1 - Deptos. do Trabalho c/ Crianças", num(sociedades.criancas?.quantidade), num(sociedades.criancas?.participantes)],
    ["7.2 - Sociedade de Juvenis", num(sociedades.juvenis?.quantidade), num(sociedades.juvenis?.participantes)],
    ["7.2a - Ministério de Juvenis", num(sociedades.ministerioJuvenis?.quantidade), num(sociedades.ministerioJuvenis?.participantes)],
    ["7.3 - Sociedade de Jovens", num(sociedades.jovens?.quantidade), num(sociedades.jovens?.participantes)],
    ["7.3a - Ministério de Jovens", num(sociedades.ministerioJovens?.quantidade), num(sociedades.ministerioJovens?.participantes)],
    ["7.4 - Sociedade de Mulheres", num(sociedades.mulheres?.quantidade), num(sociedades.mulheres?.participantes)],
    ["7.4a - Ministério de Mulheres", num(sociedades.ministerioMulheres?.quantidade), num(sociedades.ministerioMulheres?.participantes)],
    ["7.5 - Sociedade de Homens", num(sociedades.homens?.quantidade), num(sociedades.homens?.participantes)],
    ["7.5a - Ministério de Homens", num(sociedades.ministerioHomens?.quantidade), num(sociedades.ministerioHomens?.participantes)],
    ["7.6 - Sociedade de Jovens/Juvenis (Mocidade)", num(sociedades.mocidade?.quantidade), num(sociedades.mocidade?.participantes)],
    ["7.6a - Ministério de Jovens/Juvenis (Mocidade)", num(sociedades.ministerioMocidade?.quantidade), num(sociedades.ministerioMocidade?.participantes)],
    ["7.7 - Sociedade Mista - Homens/Mulheres", num(sociedades.mista?.quantidade), num(sociedades.mista?.participantes)],
    ["7.7a - Ministério Misto - Homens/Mulheres", num(sociedades.ministerioMisto?.quantidade), num(sociedades.ministerioMisto?.participantes)],
  ];
  const ws7 = XLSX.utils.aoa_to_sheet(sociedadesData);
  XLSX.utils.book_append_sheet(wb, ws7, "Sociedades");
  
  // =============================================
  // Sheet 8: Escola Dominical
  // =============================================
  const escolaDominical = data.escolaDominical || {};
  const escolaData = [
    ["SEÇÃO 8 - ESCOLA DOMINICAL"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["8.1 - Crianças matriculadas", 
      num(escolaDominical.criancas?.homens), num(escolaDominical.criancas?.mulheres), num(escolaDominical.criancas?.total)],
    ["8.2 - Juvenis matriculados", 
      num(escolaDominical.juvenis?.homens), num(escolaDominical.juvenis?.mulheres), num(escolaDominical.juvenis?.total)],
    ["8.3 - Jovens matriculados", 
      num(escolaDominical.jovens?.homens), num(escolaDominical.jovens?.mulheres), num(escolaDominical.jovens?.total)],
    ["8.4 - Adultos matriculados", 
      num(escolaDominical.adultos?.homens), num(escolaDominical.adultos?.mulheres), num(escolaDominical.adultos?.total)],
    ["8.5 - Oficiais e Professores matriculados", 
      num(escolaDominical.oficiaisProfessores?.homens), num(escolaDominical.oficiaisProfessores?.mulheres), num(escolaDominical.oficiaisProfessores?.total)],
    ["8.6 - Matriculados em Outras Classes", 
      num(escolaDominical.outras?.homens), num(escolaDominical.outras?.mulheres), num(escolaDominical.outras?.total)],
    [""],
    [`TOTAL GERAL ED ${ano}`, 
      num(escolaDominical.total?.homens), num(escolaDominical.total?.mulheres), num(escolaDominical.total?.total)],
    [""],
    ["SEÇÃO 9 - QUANTIDADE DE ED"],
    [`9.1 - Quantas ED ao final de ${ano}?`, "", "", num(escolaDominical.quantidadeED)],
    [`9.2 - Assistência média dominical ${ano}`, "", "", num(escolaDominical.assistenciaMedia)],
  ];
  const ws8 = XLSX.utils.aoa_to_sheet(escolaData);
  XLSX.utils.book_append_sheet(wb, ws8, "Escola Dominical");
  
  // =============================================
  // Sheet 9: Ação Social (AMAS)
  // =============================================
  const acaoSocial = data.acaoSocial || {};
  const acaoSocialData = [
    ["SEÇÃO 10 - AÇÃO SOCIAL (AMAS)"],
    ["CNPJ AMAS:", acaoSocial.cnpjAMAS || ""],
    [""],
    ["ÁREA DE ATUAÇÃO Nº 01 – AÇÃO SOCIAL"],
    ["Campo", "Quantidade", "Pessoas"],
    ["10.1 - PAIF", num(acaoSocial.paif?.quantidade), num(acaoSocial.paif?.pessoas)],
    ["10.2 - PAEFI", num(acaoSocial.paefi?.quantidade), num(acaoSocial.paefi?.pessoas)],
    ["10.3 - Pessoas em situação de Rua", num(acaoSocial.situacaoRua?.quantidade), num(acaoSocial.situacaoRua?.pessoas)],
    ["10.4 - Integração ao Mercado de Trabalho", num(acaoSocial.mercadoTrabalho?.quantidade), num(acaoSocial.mercadoTrabalho?.pessoas)],
    ["10.5 - Apoio à Criança e ao Adolescente", num(acaoSocial.criancaAdolescente?.quantidade), num(acaoSocial.criancaAdolescente?.pessoas)],
    ["10.6 - Outros serviços de Ação Social", num(acaoSocial.outrosAcaoSocial?.quantidade), num(acaoSocial.outrosAcaoSocial?.pessoas)],
    ["TOTAL ÁREA 01", num(acaoSocial.totalAcaoSocial?.quantidade), num(acaoSocial.totalAcaoSocial?.pessoas)],
    [""],
    ["ÁREA DE ATUAÇÃO Nº 02 – EDUCAÇÃO"],
    ["10.7 - Creche", num(acaoSocial.creche?.quantidade), num(acaoSocial.creche?.pessoas)],
    ["10.8 - Reforço Escolar", num(acaoSocial.reforcoEscolar?.quantidade), num(acaoSocial.reforcoEscolar?.pessoas)],
    ["10.9 - Alfabetização", num(acaoSocial.alfabetizacao?.quantidade), num(acaoSocial.alfabetizacao?.pessoas)],
    ["10.10 - Educação Infantil", num(acaoSocial.educacaoInfantil?.quantidade), num(acaoSocial.educacaoInfantil?.pessoas)],
    ["10.11 - Ensino Fundamental", num(acaoSocial.ensinoFundamental?.quantidade), num(acaoSocial.ensinoFundamental?.pessoas)],
    ["10.12 - Ensino Profissionalizante, Informática e Idiomas", num(acaoSocial.ensinoProfissionalizante?.quantidade), num(acaoSocial.ensinoProfissionalizante?.pessoas)],
    ["10.13 - Outros serviços de Educação", num(acaoSocial.outrosEducacao?.quantidade), num(acaoSocial.outrosEducacao?.pessoas)],
    ["TOTAL ÁREA 02", num(acaoSocial.totalEducacao?.quantidade), num(acaoSocial.totalEducacao?.pessoas)],
    [""],
    ["ÁREA DE ATUAÇÃO Nº 03 – SAÚDE"],
    ["10.14 - Atendimento Ambulatorial", num(acaoSocial.atendimentoAmbulatorial?.quantidade), num(acaoSocial.atendimentoAmbulatorial?.pessoas)],
    ["10.15 - Dependência Química", num(acaoSocial.dependenciaQuimica?.quantidade), num(acaoSocial.dependenciaQuimica?.pessoas)],
    ["10.16 - Dependência Química / Suporte para Familiares", num(acaoSocial.dependenciaQuimicaFamilia?.quantidade), num(acaoSocial.dependenciaQuimicaFamilia?.pessoas)],
    ["10.17 - Outros serviços de Saúde", num(acaoSocial.outrosSaude?.quantidade), num(acaoSocial.outrosSaude?.pessoas)],
    ["TOTAL ÁREA 03", num(acaoSocial.totalSaude?.quantidade), num(acaoSocial.totalSaude?.pessoas)],
  ];
  const ws9 = XLSX.utils.aoa_to_sheet(acaoSocialData);
  XLSX.utils.book_append_sheet(wb, ws9, "Ação Social");
  
  // =============================================
  // Sheet 10: Projetos Sociais (Seção 11)
  // =============================================
  const projetosSociais = data.projetosSociais || {};
  const projetosSociaisData = [
    ["SEÇÃO 11 - AÇÃO SOCIAL – PROJETOS SOCIAIS DA IGREJA LOCAL"],
    [""],
    ["ÁREA DE ATUAÇÃO Nº 01 – ASSISTÊNCIA SOCIAL"],
    ["Campo", "Quantidade", "Pessoas"],
    ["11.1 - Acolhimento à Pessoa Idosa", num(projetosSociais.acolhimentoIdosa?.quantidade), num(projetosSociais.acolhimentoIdosa?.pessoas)],
    ["11.2 - Proteção e Atendimento Especializado à Família e Indivíduos", num(projetosSociais.protecaoFamilia?.quantidade), num(projetosSociais.protecaoFamilia?.pessoas)],
    ["11.3 - Pessoas em situação de Rua", num(projetosSociais.situacaoRua?.quantidade), num(projetosSociais.situacaoRua?.pessoas)],
    ["11.4 - Cestas Básicas", num(projetosSociais.cestasBasicas?.quantidade), num(projetosSociais.cestasBasicas?.pessoas)],
    ["11.5 - Apoio à Criança e ao Adolescente", num(projetosSociais.apoioCrianca?.quantidade), num(projetosSociais.apoioCrianca?.pessoas)],
    ["11.6 - Projeto Sombra e Água Fresca", num(projetosSociais.sombraAgua?.quantidade), num(projetosSociais.sombraAgua?.pessoas)],
    ["11.7 - Outros serviços de Ação Social", num(projetosSociais.outrosAssistencia?.quantidade), num(projetosSociais.outrosAssistencia?.pessoas)],
    ["TOTAL ÁREA 01", num(projetosSociais.totalAssistencia?.quantidade), num(projetosSociais.totalAssistencia?.pessoas)],
    [""],
    ["ÁREA DE ATUAÇÃO Nº 02 – EDUCAÇÃO"],
    ["11.8 - Reforço Escolar", num(projetosSociais.reforcoEscolar?.quantidade), num(projetosSociais.reforcoEscolar?.pessoas)],
    ["11.9 - Alfabetização", num(projetosSociais.alfabetizacao?.quantidade), num(projetosSociais.alfabetizacao?.pessoas)],
    ["11.10 - Artesanato, Pintura, Corte e Costura", num(projetosSociais.artesanato?.quantidade), num(projetosSociais.artesanato?.pessoas)],
    ["11.11 - Outros serviços de Educação", num(projetosSociais.outrosEducacao?.quantidade), num(projetosSociais.outrosEducacao?.pessoas)],
    ["TOTAL ÁREA 02", num(projetosSociais.totalEducacao?.quantidade), num(projetosSociais.totalEducacao?.pessoas)],
    [""],
    ["ÁREA DE ATUAÇÃO Nº 03 – SAÚDE"],
    ["11.12 - Dependência Química", num(projetosSociais.dependenciaQuimica?.quantidade), num(projetosSociais.dependenciaQuimica?.pessoas)],
    ["11.13 - Dependência Química / Suporte para Familiares", num(projetosSociais.dependenciaFamilia?.quantidade), num(projetosSociais.dependenciaFamilia?.pessoas)],
    ["11.14 - Outros serviços de Saúde", num(projetosSociais.outrosSaude?.quantidade), num(projetosSociais.outrosSaude?.pessoas)],
    ["TOTAL ÁREA 03", num(projetosSociais.totalSaude?.quantidade), num(projetosSociais.totalSaude?.pessoas)],
  ];
  const ws10 = XLSX.utils.aoa_to_sheet(projetosSociaisData);
  XLSX.utils.book_append_sheet(wb, ws10, "Projetos Sociais");
  
  // =============================================
  // Sheet 11: Projeto Educacional (Seção 12)
  // =============================================
  const projetoEducacional = data.projetoEducacional || {};
  const projetoEducacionalData = [
    ["SEÇÃO 12 - ENSINO – PROJETOS DA IGREJA LOCAL"],
    ["Campo", "Quantidade", "Pessoas"],
    ["12.1 - Palestras Motivacionais ou Educativas", num(projetoEducacional.palestras?.quantidade), num(projetoEducacional.palestras?.pessoas)],
    ["12.2 - Cursos de Preparação de Professores para ED", num(projetoEducacional.cursos?.quantidade), num(projetoEducacional.cursos?.pessoas)],
    ["12.3 - Curso de Formação de Líderes", num(projetoEducacional.lideres?.quantidade), num(projetoEducacional.lideres?.pessoas)],
    ["12.4 - Acampamentos e Retiros", num(projetoEducacional.acampamentos?.quantidade), num(projetoEducacional.acampamentos?.pessoas)],
    ["12.5 - Outros Projetos", num(projetoEducacional.outros?.quantidade), num(projetoEducacional.outros?.pessoas)],
    [""],
    ["TOTAL PROJETO EDUCACIONAL", num(projetoEducacional.total?.quantidade), num(projetoEducacional.total?.pessoas)],
  ];
  const ws11 = XLSX.utils.aoa_to_sheet(projetoEducacionalData);
  XLSX.utils.book_append_sheet(wb, ws11, "Projeto Educacional");
  
  // =============================================
  // Sheet 12: Ministérios (Seção 13)
  // =============================================
  const ministerios = data.ministerios || {};
  const ministeriosData = [
    ["SEÇÃO 13 - MINISTÉRIOS"],
    ["Ministério", "Quantos?", "Quantas Pessoas?"],
    ['13.1 - Ministério de "Ação Social"', num(ministerios.acaoSocial?.quantos), num(ministerios.acaoSocial?.pessoas)],
    ['13.2 - Ministério de "Apoio Administrativo"', num(ministerios.apoioAdministrativo?.quantos), num(ministerios.apoioAdministrativo?.pessoas)],
    ['13.3 - Ministério de "Expansão Missionária"', num(ministerios.expansaoMissionaria?.quantos), num(ministerios.expansaoMissionaria?.pessoas)],
    ['13.4 - Ministério de "Educação Cristã"', num(ministerios.educacaoCrista?.quantos), num(ministerios.educacaoCrista?.pessoas)],
    ['13.5 - Ministério de "Comunicação"', num(ministerios.comunicacao?.quantos), num(ministerios.comunicacao?.pessoas)],
    ['13.6 - Ministério de "Música & Arte / Louvor"', num(ministerios.musicaArte?.quantos), num(ministerios.musicaArte?.pessoas)],
    ['13.7 - Ministério de "Ornamentação"', num(ministerios.ornamentacao?.quantos), num(ministerios.ornamentacao?.pessoas)],
    ['13.8 - Ministério de "Apoio Pastoral"', num(ministerios.apoioPastoral?.quantos), num(ministerios.apoioPastoral?.pessoas)],
    ['13.9 - Ministério de "Intercessão"', num(ministerios.intercessao?.quantos), num(ministerios.intercessao?.pessoas)],
    ['13.10 - Outros Ministérios', num(ministerios.outros?.quantos), num(ministerios.outros?.pessoas)],
  ];
  const ws12 = XLSX.utils.aoa_to_sheet(ministeriosData);
  XLSX.utils.book_append_sheet(wb, ws12, "Ministérios");
  
  // =============================================
  // Sheet 13: Expansão Missionária (Seção 14)
  // =============================================
  const expansao = data.expansao || {};
  const expansaoData = [
    ["SEÇÃO 14 - EXPANSÃO MISSIONÁRIA"],
    ["Campo", "Valor"],
    [`14.1 - Com quantos Pontos Missionários a Igreja Local terminou ${ano}?`, num(expansao.pontosMissionarios)],
    [`14.2 - Quantos Grupos (discipulado, células, pequenos grupos, etc) foram formados em ${ano}?`, num(expansao.gruposEstudoBiblico)],
    [`14.2a - Quantas Pessoas participaram dos Grupos durante ${ano}?`, num(expansao.pessoasGrupos)],
    [`14.3 - Com quantas Congregações a Igreja Local terminou ${ano}?`, num(expansao.congregacoes)],
  ];
  const ws13 = XLSX.utils.aoa_to_sheet(expansaoData);
  XLSX.utils.book_append_sheet(wb, ws13, "Expansão");
  
  // =============================================
  // Sheet 14: Publicações (Seção 15)
  // =============================================
  const publicacoes = data.publicacoes || {};
  const publicacoesData = [
    ["SEÇÃO 15 - PUBLICAÇÕES"],
    ["Publicação", "Quantidade"],
    ['15.1 - Assinaturas da "Voz Missionária"', num(publicacoes.vozMissionaria)],
    ['15.2 - Assinaturas do "No Cenáculo"', num(publicacoes.noCenaculo)],
    ['15.5 - Outras Publicações', num(publicacoes.outras)],
  ];
  const ws14 = XLSX.utils.aoa_to_sheet(publicacoesData);
  XLSX.utils.book_append_sheet(wb, ws14, "Publicações");
  
  // =============================================
  // Sheet 15: Material de Ensino (Seção 16)
  // =============================================
  const materialEnsino = data.materialEnsino || {};
  const materialEnsinoData = [
    [`SEÇÃO 16 - MATERIAL DE ENSINO DA ESCOLA DOMINICAL EM ${ano}`],
    ["Material", "Quantidade"],
    ['16.1 - Kit Crescer Bem-Te-Vi', num(materialEnsino.kitCrescer)],
    ['16.2 - Bem-Te-Vi Jardim', num(materialEnsino.bemTeViJardim)],
    ['16.3 - Bem-Te-Vi', num(materialEnsino.bemTeVi)],
    ['16.4 - Bem-Te-Vi em Vôo', num(materialEnsino.bemTeViVoo)],
    ['16.5 - Flâmula Juvenil', num(materialEnsino.flamulaJuvenil)],
    ['16.6 - Cruz de Malta', num(materialEnsino.cruzMalta)],
    ['16.7 - Em Marcha', num(materialEnsino.emMarcha)],
    ['16.8 - Outros', num(materialEnsino.outros)],
  ];
  const ws15 = XLSX.utils.aoa_to_sheet(materialEnsinoData);
  XLSX.utils.book_append_sheet(wb, ws15, "Material de Ensino");
  
  // =============================================
  // Sheet 16: Propriedades (Seção 17)
  // =============================================
  const propriedades = data.propriedades || {};
  const propriedadesData = [
    ["SEÇÃO 17 - PROPRIEDADES"],
    ["Campo", "Próprio", "Alugado", "Cedido", "Total"],
    ['17.1 - Templos', num(propriedades.templo?.proprio), num(propriedades.templo?.alugado), num(propriedades.templo?.cedido), num(propriedades.templo?.total)],
    ['17.2 - Casas Pastorais', num(propriedades.casaPastoral?.proprio), num(propriedades.casaPastoral?.alugado), num(propriedades.casaPastoral?.cedido), num(propriedades.casaPastoral?.total)],
    ['17.3 - Edifícios Educacionais', num(propriedades.edificiosEducacionais?.proprio), num(propriedades.edificiosEducacionais?.alugado), num(propriedades.edificiosEducacionais?.cedido), num(propriedades.edificiosEducacionais?.total)],
    ['17.4 - Acampamentos', num(propriedades.acampamentos?.proprio), num(propriedades.acampamentos?.alugado), num(propriedades.acampamentos?.cedido), num(propriedades.acampamentos?.total)],
    ['17.5 - Terrenos', num(propriedades.terrenos?.proprio), num(propriedades.terrenos?.alugado), num(propriedades.terrenos?.cedido), num(propriedades.terrenos?.total)],
    ['17.6 - Outros Imóveis', num(propriedades.outrosImoveis?.proprio), num(propriedades.outrosImoveis?.alugado), num(propriedades.outrosImoveis?.cedido), num(propriedades.outrosImoveis?.total)],
    [""],
    ["TOTAL GERAL", num(propriedades.totalGeral?.proprio), num(propriedades.totalGeral?.alugado), num(propriedades.totalGeral?.cedido), num(propriedades.totalGeral?.total)],
  ];
  const ws16 = XLSX.utils.aoa_to_sheet(propriedadesData);
  XLSX.utils.book_append_sheet(wb, ws16, "Propriedades");
  
  // Aplicar larguras de coluna em todas as sheets
  [ws1, ws2, ws3, ws4, ws5, ws6, ws7, ws8, ws9, ws10, ws11, ws12, ws13, ws14, ws15, ws16].forEach(ws => {
    ws['!cols'] = [{ wch: 60 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  });
  
  // Exportar arquivo
  const filename = `Estatistica_${churchName.replace(/\s+/g, "_")}_${ano}.xlsx`;
  XLSX.writeFile(wb, filename);
}
