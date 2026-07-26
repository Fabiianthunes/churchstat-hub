import * as XLSX from "xlsx";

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
  sedesData: Array<{
    nome: string;
    igrejas: number;
    membros: number;
    entradas: number;
    saidas: number;
  }>;
  distritosData: Array<{
    nome: string;
    sedeId: string;
    sede: string;
    igrejas: number;
    igrejasTotal: number;
    membros: number;
    entradas: number;
    saidas: number;
    igrejasLista: Array<{
      nome: string;
      membros: number;
      entradas: number;
      saidas: number;
      status: string;
    }>;
  }>;
  topIgrejas: Array<{
    nome: string;
    distrito: string;
    membros: number;
  }>;
}

const getValue = (obj: any, path: string, defaultValue: any = 0): any => {
  try {
    const value = path.split('.').reduce((acc, key) => acc?.[key], obj);
    return value ?? defaultValue;
  } catch {
    return defaultValue;
  }
};

const calcularTotaisConsolidados = (estatisticas: EstatisticaCompleta[]) => {
  const totais: any = {
    // Identificação
    totalAnoAnteriorHomens: 0,
    totalAnoAnteriorMulheres: 0,
    totalAnoAnteriorTotal: 0,
    // Recebidos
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
    recebidosTotalHomens: 0,
    recebidosTotalMulheres: 0,
    recebidosTotalTotal: 0,
    // Desligados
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
    transferenciaDesHomens: 0,
    transferenciaDesMulheres: 0,
    transferenciaDesTotal: 0,
    ordemPresbiteralHomens: 0,
    ordemPresbiteralMulheres: 0,
    ordemPresbiteralTotal: 0,
    desligadosTotalHomens: 0,
    desligadosTotalMulheres: 0,
    desligadosTotalTotal: 0,
    // Resumo
    totalMembrosAtuaisHomens: 0,
    totalMembrosAtuaisMulheres: 0,
    totalMembrosAtuaisTotal: 0,
    ajusteHomens: 0,
    ajusteMulheres: 0,
    totalFinalHomens: 0,
    totalFinalMulheres: 0,
    totalFinal: 0,
    // Ministério Leigo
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
    // Não Professos
    criancasNPHomens: 0,
    criancasNPMulheres: 0,
    criancasNPTotal: 0,
    juvenisAdultosHomens: 0,
    juvenisAdultosMulheres: 0,
    juvenisAdultosTotal: 0,
    naoProfessosTotalHomens: 0,
    naoProfessosTotalMulheres: 0,
    naoProfessosTotal: 0,
    // Oficios
    batismosHomens: 0,
    batismosMulheres: 0,
    batismosTotal: 0,
    funebresHomens: 0,
    funebresMulheres: 0,
    funebresTotal: 0,
    matrimoniais: 0,
    // Sociedades
    criancasQtd: 0,
    criancasParticipantes: 0,
    juvenisQtd: 0,
    juvenisParticipantes: 0,
    ministerioJuvenisQtd: 0,
    ministerioJuvenisParticipantes: 0,
    jovensQtd: 0,
    jovensParticipantes: 0,
    ministerioJovensQtd: 0,
    ministerioJovensParticipantes: 0,
    mulheresQtd: 0,
    mulheresParticipantes: 0,
    ministerioMulheresQtd: 0,
    ministerioMulheresParticipantes: 0,
    homensQtd: 0,
    homensParticipantes: 0,
    ministerioHomensQtd: 0,
    ministerioHomensParticipantes: 0,
    mocidadeQtd: 0,
    mocidadeParticipantes: 0,
    ministerioMocidadeQtd: 0,
    ministerioMocidadeParticipantes: 0,
    mistaQtd: 0,
    mistaParticipantes: 0,
    ministerioMistoQtd: 0,
    ministerioMistoParticipantes: 0,
    // Escola Dominical
    edCriancasHomens: 0,
    edCriancasMulheres: 0,
    edCriancasTotal: 0,
    edJuvenisHomens: 0,
    edJuvenisMulheres: 0,
    edJuvenisTotal: 0,
    edJovensHomens: 0,
    edJovensMulheres: 0,
    edJovensTotal: 0,
    edAdultosHomens: 0,
    edAdultosMulheres: 0,
    edAdultosTotal: 0,
    edOficiaisHomens: 0,
    edOficiaisMulheres: 0,
    edOficiaisTotal: 0,
    edOutrasHomens: 0,
    edOutrasMulheres: 0,
    edOutrasTotal: 0,
    edTotalHomens: 0,
    edTotalMulheres: 0,
    edTotalTotal: 0,
    quantidadeED: 0,
    assistenciaMedia: 0,
    // Ação Social
    paifQtd: 0,
    paifPessoas: 0,
    paefiQtd: 0,
    paefiPessoas: 0,
    situacaoRuaQtd: 0,
    situacaoRuaPessoas: 0,
    mercadoTrabalhoQtd: 0,
    mercadoTrabalhoPessoas: 0,
    criancaAdolescenteQtd: 0,
    criancaAdolescentePessoas: 0,
    outrosAcaoSocialQtd: 0,
    outrosAcaoSocialPessoas: 0,
    totalAcaoSocialQtd: 0,
    totalAcaoSocialPessoas: 0,
    crecheQtd: 0,
    crechePessoas: 0,
    reforcoEscolarQtd: 0,
    reforcoEscolarPessoas: 0,
    alfabetizacaoQtd: 0,
    alfabetizacaoPessoas: 0,
    educacaoInfantilQtd: 0,
    educacaoInfantilPessoas: 0,
    ensinoFundamentalQtd: 0,
    ensinoFundamentalPessoas: 0,
    ensinoProfissionalizanteQtd: 0,
    ensinoProfissionalizantePessoas: 0,
    outrosEducacaoQtd: 0,
    outrosEducacaoPessoas: 0,
    totalEducacaoQtd: 0,
    totalEducacaoPessoas: 0,
    atendimentoAmbulQtd: 0,
    atendimentoAmbulPessoas: 0,
    dependenciaQuimicaQtd: 0,
    dependenciaQuimicaPessoas: 0,
    dependenciaQuimicaFamQtd: 0,
    dependenciaQuimicaFamPessoas: 0,
    outrosSaudeQtd: 0,
    outrosSaudePessoas: 0,
    totalSaudeQtd: 0,
    totalSaudePessoas: 0,
    // Projetos Sociais
    temProjetosSociais: 0,
    projetosSociaisQtd: 0,
    projetosSociaisBeneficiados: 0,
    // Projeto Educacional (12.1 a 12.5)
    palestrasQtd: 0, palestrasPessoas: 0,
    cursosPreparacaoQtd: 0, cursosPreparacaoPessoas: 0,
    lideresQtd: 0, lideresPessoas: 0,
    acampamentosRetQtd: 0, acampamentosRetPessoas: 0,
    outrosProjetosQtd: 0, outrosProjetosPessoas: 0,
    totalProjetoEdQtd: 0, totalProjetoEdPessoas: 0,
    // Ministérios (13.1 a 13.10)
    ministeriosAcaoSocialQtd: 0,
    ministeriosAcaoSocialPessoas: 0,
    ministeriosApoioAdministrativoQtd: 0,
    ministeriosApoioAdministrativoPessoas: 0,
    ministeriosExpansaoMissionariaQtd: 0,
    ministeriosExpansaoMissionariaPessoas: 0,
    ministeriosEducacaoCristaQtd: 0,
    ministeriosEducacaoCristaPessoas: 0,
    ministeriosComunicacaoQtd: 0,
    ministeriosComunicacaoPessoas: 0,
    ministeriosMusicaArteQtd: 0,
    ministeriosMusicaArtePessoas: 0,
    ministeriosOrnamentacaoQtd: 0,
    ministeriosOrnamentacaoPessoas: 0,
    ministeriosApoioPastoralQtd: 0,
    ministeriosApoioPastoralPessoas: 0,
    ministeriosIntercessaoQtd: 0,
    ministeriosIntercessaoPessoas: 0,
    ministeriosOutrosQtd: 0,
    ministeriosOutrosPessoas: 0,
    // Expansão
    pontosMissionarios: 0,
    gruposEstudoBiblico: 0,
    pessoasGrupos: 0,
    congregacoes: 0,
    novasIgrejas: 0,
    // Publicações
    expositoresCristaos: 0,
    vozMissionaria: 0,
    cruzMalta: 0,
    outrasPublicacoes: 0,
    // Material de Ensino
    criancasMaterial: 0,
    juvenisMaterial: 0,
    jovensMaterial: 0,
    adultosMaterial: 0,
    // Propriedades
    templosProprio: 0,
    templosAlugado: 0,
    templosCedido: 0,
    templosTotal: 0,
    casaPastoralProprio: 0,
    casaPastoralAlugado: 0,
    casaPastoralCedido: 0,
    casaPastoralTotal: 0,
    edificiosEducacionaisProprio: 0,
    edificiosEducacionaisAlugado: 0,
    edificiosEducacionaisCedido: 0,
    edificiosEducacionaisTotal: 0,
    acampamentosProprio: 0,
    acampamentosAlugado: 0,
    acampamentosCedido: 0,
    acampamentosTotal: 0,
    terrenosProprio: 0,
    terrenosAlugado: 0,
    terrenosCedido: 0,
    terrenosTotal: 0,
    outrosImoveisProprio: 0,
    outrosImoveisAlugado: 0,
    outrosImoveisCedido: 0,
    outrosImoveisTotal: 0,
    propriedadesTotalProprio: 0,
    propriedadesTotalAlugado: 0,
    propriedadesTotalCedido: 0,
    propriedadesTotalTotal: 0,
  };

  estatisticas.forEach(stat => {
    // Identificação
    totais.totalAnoAnteriorHomens += Number(getValue(stat.identificacao, 'totalAnoAnterior.homens')) || 0;
    totais.totalAnoAnteriorMulheres += Number(getValue(stat.identificacao, 'totalAnoAnterior.mulheres')) || 0;
    totais.totalAnoAnteriorTotal += Number(getValue(stat.identificacao, 'totalAnoAnterior.total')) || 0;

    // Recebidos
    totais.profissaoFeHomens += Number(getValue(stat.identificacao, 'recebidos.profissaoFe.homens')) || 0;
    totais.profissaoFeMulheres += Number(getValue(stat.identificacao, 'recebidos.profissaoFe.mulheres')) || 0;
    totais.profissaoFeTotal += Number(getValue(stat.identificacao, 'recebidos.profissaoFe.total')) || 0;
    totais.confirmacaoPactoHomens += Number(getValue(stat.identificacao, 'recebidos.confirmacaoPacto.homens')) || 0;
    totais.confirmacaoPactoMulheres += Number(getValue(stat.identificacao, 'recebidos.confirmacaoPacto.mulheres')) || 0;
    totais.confirmacaoPactoTotal += Number(getValue(stat.identificacao, 'recebidos.confirmacaoPacto.total')) || 0;
    totais.assuncaoVotosHomens += Number(getValue(stat.identificacao, 'recebidos.assuncaoVotos.homens')) || 0;
    totais.assuncaoVotosMulheres += Number(getValue(stat.identificacao, 'recebidos.assuncaoVotos.mulheres')) || 0;
    totais.assuncaoVotosTotal += Number(getValue(stat.identificacao, 'recebidos.assuncaoVotos.total')) || 0;
    totais.readmissaoConcilioHomens += Number(getValue(stat.identificacao, 'recebidos.readmissaoConcilio.homens')) || 0;
    totais.readmissaoConcilioMulheres += Number(getValue(stat.identificacao, 'recebidos.readmissaoConcilio.mulheres')) || 0;
    totais.readmissaoConcilioTotal += Number(getValue(stat.identificacao, 'recebidos.readmissaoConcilio.total')) || 0;
    totais.readmissaoSuperiorHomens += Number(getValue(stat.identificacao, 'recebidos.readmissaoSuperior.homens')) || 0;
    totais.readmissaoSuperiorMulheres += Number(getValue(stat.identificacao, 'recebidos.readmissaoSuperior.mulheres')) || 0;
    totais.readmissaoSuperiorTotal += Number(getValue(stat.identificacao, 'recebidos.readmissaoSuperior.total')) || 0;
    totais.transferenciaHomens += Number(getValue(stat.identificacao, 'recebidos.transferencia.homens')) || 0;
    totais.transferenciaMulheres += Number(getValue(stat.identificacao, 'recebidos.transferencia.mulheres')) || 0;
    totais.transferenciaTotal += Number(getValue(stat.identificacao, 'recebidos.transferencia.total')) || 0;
    totais.recebidosTotalHomens += Number(getValue(stat.identificacao, 'recebidos.total.homens')) || 0;
    totais.recebidosTotalMulheres += Number(getValue(stat.identificacao, 'recebidos.total.mulheres')) || 0;
    totais.recebidosTotalTotal += Number(getValue(stat.identificacao, 'recebidos.total.total')) || 0;

    // Desligados
    totais.solicitacaoHomens += Number(getValue(stat.desligados, 'solicitacao.homens')) || 0;
    totais.solicitacaoMulheres += Number(getValue(stat.desligados, 'solicitacao.mulheres')) || 0;
    totais.solicitacaoTotal += Number(getValue(stat.desligados, 'solicitacao.total')) || 0;
    totais.abdicacaoHomens += Number(getValue(stat.desligados, 'abdicacao.homens')) || 0;
    totais.abdicacaoMulheres += Number(getValue(stat.desligados, 'abdicacao.mulheres')) || 0;
    totais.abdicacaoTotal += Number(getValue(stat.desligados, 'abdicacao.total')) || 0;
    totais.decisaoClamHomens += Number(getValue(stat.desligados, 'decisaoClam.homens')) || 0;
    totais.decisaoClamMulheres += Number(getValue(stat.desligados, 'decisaoClam.mulheres')) || 0;
    totais.decisaoClamTotal += Number(getValue(stat.desligados, 'decisaoClam.total')) || 0;
    totais.julgamentoHomens += Number(getValue(stat.desligados, 'julgamento.homens')) || 0;
    totais.julgamentoMulheres += Number(getValue(stat.desligados, 'julgamento.mulheres')) || 0;
    totais.julgamentoTotal += Number(getValue(stat.desligados, 'julgamento.total')) || 0;
    totais.morteHomens += Number(getValue(stat.desligados, 'morte.homens')) || 0;
    totais.morteMulheres += Number(getValue(stat.desligados, 'morte.mulheres')) || 0;
    totais.morteTotal += Number(getValue(stat.desligados, 'morte.total')) || 0;
    totais.transferenciaDesHomens += Number(getValue(stat.desligados, 'transferencia.homens')) || 0;
    totais.transferenciaDesMulheres += Number(getValue(stat.desligados, 'transferencia.mulheres')) || 0;
    totais.transferenciaDesTotal += Number(getValue(stat.desligados, 'transferencia.total')) || 0;
    totais.ordemPresbiteralHomens += Number(getValue(stat.desligados, 'ordemPresbiteral.homens')) || 0;
    totais.ordemPresbiteralMulheres += Number(getValue(stat.desligados, 'ordemPresbiteral.mulheres')) || 0;
    totais.ordemPresbiteralTotal += Number(getValue(stat.desligados, 'ordemPresbiteral.total')) || 0;
    totais.desligadosTotalHomens += Number(getValue(stat.desligados, 'total.homens')) || 0;
    totais.desligadosTotalMulheres += Number(getValue(stat.desligados, 'total.mulheres')) || 0;
    totais.desligadosTotalTotal += Number(getValue(stat.desligados, 'total.total')) || 0;

    // Resumo - Recalcular a partir dos dados fonte para garantir precisão
    const ajH = Number(getValue(stat.resumo, 'ajuste.homens')) || 0;
    const ajM = Number(getValue(stat.resumo, 'ajuste.mulheres')) || 0;
    
    // Calcular totalMembrosAtuais a partir de identificacao e desligados
    const tAnoAntH = Number(getValue(stat.identificacao, 'totalAnoAnterior.homens')) || 0;
    const tAnoAntM = Number(getValue(stat.identificacao, 'totalAnoAnterior.mulheres')) || 0;
    const recTotH = Number(getValue(stat.identificacao, 'recebidos.total.homens')) || 0;
    const recTotM = Number(getValue(stat.identificacao, 'recebidos.total.mulheres')) || 0;
    const desTotH = Number(getValue(stat.desligados, 'total.homens')) || 0;
    const desTotM = Number(getValue(stat.desligados, 'total.mulheres')) || 0;
    
    const maH = tAnoAntH + recTotH - desTotH;
    const maM = tAnoAntM + recTotM - desTotM;
    
    totais.totalMembrosAtuaisHomens += maH;
    totais.totalMembrosAtuaisMulheres += maM;
    totais.totalMembrosAtuaisTotal += maH + maM;
    totais.ajusteHomens += ajH;
    totais.ajusteMulheres += ajM;
    totais.totalFinalHomens += maH + ajH;
    totais.totalFinalMulheres += maM + ajM;
    totais.totalFinal += (maH + ajH) + (maM + ajM);

    // Ministério Leigo
    totais.evangelistas2025Homens += Number(getValue(stat.ministerioLeigo, 'evangelistas2025.homens')) || 0;
    totais.evangelistas2025Mulheres += Number(getValue(stat.ministerioLeigo, 'evangelistas2025.mulheres')) || 0;
    totais.evangelistas2025Total += Number(getValue(stat.ministerioLeigo, 'evangelistas2025.total')) || 0;
    totais.evangelistasAnterioresHomens += Number(getValue(stat.ministerioLeigo, 'evangelistasAnteriores.homens')) || 0;
    totais.evangelistasAnterioresMulheres += Number(getValue(stat.ministerioLeigo, 'evangelistasAnteriores.mulheres')) || 0;
    totais.evangelistasAnterioresTotal += Number(getValue(stat.ministerioLeigo, 'evangelistasAnteriores.total')) || 0;
    totais.pastoresAcademicosHomens += Number(getValue(stat.ministerioLeigo, 'pastoresAcademicos.homens')) || 0;
    totais.pastoresAcademicosMulheres += Number(getValue(stat.ministerioLeigo, 'pastoresAcademicos.mulheres')) || 0;
    totais.pastoresAcademicosTotal += Number(getValue(stat.ministerioLeigo, 'pastoresAcademicos.total')) || 0;
    totais.estudantesTeologiaHomens += Number(getValue(stat.ministerioLeigo, 'estudantesTeologia.homens')) || 0;
    totais.estudantesTeologiaMulheres += Number(getValue(stat.ministerioLeigo, 'estudantesTeologia.mulheres')) || 0;
    totais.estudantesTeologiaTotal += Number(getValue(stat.ministerioLeigo, 'estudantesTeologia.total')) || 0;
    totais.missionariosHomens += Number(getValue(stat.ministerioLeigo, 'missionarios.homens')) || 0;
    totais.missionariosMulheres += Number(getValue(stat.ministerioLeigo, 'missionarios.mulheres')) || 0;
    totais.missionariosTotal += Number(getValue(stat.ministerioLeigo, 'missionarios.total')) || 0;

    // Não Professos
    const npCriancasHomens = Number(getValue(stat.naoProfessos, 'criancas.homens')) || 0;
    const npCriancasMulheres = Number(getValue(stat.naoProfessos, 'criancas.mulheres')) || 0;
    const npCriancasTotal = npCriancasHomens + npCriancasMulheres;
    const npJuvenisAdultosHomens = Number(getValue(stat.naoProfessos, 'juvenisAdultos.homens')) || 0;
    const npJuvenisAdultosMulheres = Number(getValue(stat.naoProfessos, 'juvenisAdultos.mulheres')) || 0;
    const npJuvenisAdultosTotal = npJuvenisAdultosHomens + npJuvenisAdultosMulheres;
    const npTotalHomens = npCriancasHomens + npJuvenisAdultosHomens;
    const npTotalMulheres = npCriancasMulheres + npJuvenisAdultosMulheres;
    const npTotalGeral = npTotalHomens + npTotalMulheres;

    totais.criancasNPHomens += npCriancasHomens;
    totais.criancasNPMulheres += npCriancasMulheres;
    totais.criancasNPTotal += npCriancasTotal;
    totais.juvenisAdultosHomens += npJuvenisAdultosHomens;
    totais.juvenisAdultosMulheres += npJuvenisAdultosMulheres;
    totais.juvenisAdultosTotal += npJuvenisAdultosTotal;
    totais.naoProfessosTotalHomens += npTotalHomens;
    totais.naoProfessosTotalMulheres += npTotalMulheres;
    totais.naoProfessosTotal += npTotalGeral;

    // Oficios
    totais.batismosHomens += Number(getValue(stat.oficios, 'batismos.homens')) || 0;
    totais.batismosMulheres += Number(getValue(stat.oficios, 'batismos.mulheres')) || 0;
    totais.batismosTotal += Number(getValue(stat.oficios, 'batismos.total')) || 0;
    totais.funebresHomens += Number(getValue(stat.oficios, 'funebres.homens')) || 0;
    totais.funebresMulheres += Number(getValue(stat.oficios, 'funebres.mulheres')) || 0;
    totais.funebresTotal += Number(getValue(stat.oficios, 'funebres.total')) || 0;
    totais.matrimoniais += Number(getValue(stat.oficios, 'matrimoniais')) || 0;

    // Sociedades
    totais.criancasQtd += Number(getValue(stat.sociedades, 'criancas.quantidade')) || 0;
    totais.criancasParticipantes += Number(getValue(stat.sociedades, 'criancas.participantes')) || 0;
    totais.juvenisQtd += Number(getValue(stat.sociedades, 'juvenis.quantidade')) || 0;
    totais.juvenisParticipantes += Number(getValue(stat.sociedades, 'juvenis.participantes')) || 0;
    totais.ministerioJuvenisQtd += Number(getValue(stat.sociedades, 'ministerioJuvenis.quantidade')) || 0;
    totais.ministerioJuvenisParticipantes += Number(getValue(stat.sociedades, 'ministerioJuvenis.participantes')) || 0;
    totais.jovensQtd += Number(getValue(stat.sociedades, 'jovens.quantidade')) || 0;
    totais.jovensParticipantes += Number(getValue(stat.sociedades, 'jovens.participantes')) || 0;
    totais.ministerioJovensQtd += Number(getValue(stat.sociedades, 'ministerioJovens.quantidade')) || 0;
    totais.ministerioJovensParticipantes += Number(getValue(stat.sociedades, 'ministerioJovens.participantes')) || 0;
    totais.mulheresQtd += Number(getValue(stat.sociedades, 'mulheres.quantidade')) || 0;
    totais.mulheresParticipantes += Number(getValue(stat.sociedades, 'mulheres.participantes')) || 0;
    totais.ministerioMulheresQtd += Number(getValue(stat.sociedades, 'ministerioMulheres.quantidade')) || 0;
    totais.ministerioMulheresParticipantes += Number(getValue(stat.sociedades, 'ministerioMulheres.participantes')) || 0;
    totais.homensQtd += Number(getValue(stat.sociedades, 'homens.quantidade')) || 0;
    totais.homensParticipantes += Number(getValue(stat.sociedades, 'homens.participantes')) || 0;
    totais.ministerioHomensQtd += Number(getValue(stat.sociedades, 'ministerioHomens.quantidade')) || 0;
    totais.ministerioHomensParticipantes += Number(getValue(stat.sociedades, 'ministerioHomens.participantes')) || 0;
    totais.mocidadeQtd += Number(getValue(stat.sociedades, 'mocidade.quantidade')) || 0;
    totais.mocidadeParticipantes += Number(getValue(stat.sociedades, 'mocidade.participantes')) || 0;
    totais.ministerioMocidadeQtd += Number(getValue(stat.sociedades, 'ministerioMocidade.quantidade')) || 0;
    totais.ministerioMocidadeParticipantes += Number(getValue(stat.sociedades, 'ministerioMocidade.participantes')) || 0;
    totais.mistaQtd += Number(getValue(stat.sociedades, 'mista.quantidade')) || 0;
    totais.mistaParticipantes += Number(getValue(stat.sociedades, 'mista.participantes')) || 0;
    totais.ministerioMistoQtd += Number(getValue(stat.sociedades, 'ministerioMisto.quantidade')) || 0;
    totais.ministerioMistoParticipantes += Number(getValue(stat.sociedades, 'ministerioMisto.participantes')) || 0;

    // Escola Dominical
    totais.edCriancasHomens += Number(getValue(stat.escolaDominical, 'criancas.homens')) || 0;
    totais.edCriancasMulheres += Number(getValue(stat.escolaDominical, 'criancas.mulheres')) || 0;
    totais.edCriancasTotal += Number(getValue(stat.escolaDominical, 'criancas.total')) || 0;
    totais.edJuvenisHomens += Number(getValue(stat.escolaDominical, 'juvenis.homens')) || 0;
    totais.edJuvenisMulheres += Number(getValue(stat.escolaDominical, 'juvenis.mulheres')) || 0;
    totais.edJuvenisTotal += Number(getValue(stat.escolaDominical, 'juvenis.total')) || 0;
    totais.edJovensHomens += Number(getValue(stat.escolaDominical, 'jovens.homens')) || 0;
    totais.edJovensMulheres += Number(getValue(stat.escolaDominical, 'jovens.mulheres')) || 0;
    totais.edJovensTotal += Number(getValue(stat.escolaDominical, 'jovens.total')) || 0;
    totais.edAdultosHomens += Number(getValue(stat.escolaDominical, 'adultos.homens')) || 0;
    totais.edAdultosMulheres += Number(getValue(stat.escolaDominical, 'adultos.mulheres')) || 0;
    totais.edAdultosTotal += Number(getValue(stat.escolaDominical, 'adultos.total')) || 0;
    totais.edOficiaisHomens += Number(getValue(stat.escolaDominical, 'oficiaisProfessores.homens')) || 0;
    totais.edOficiaisMulheres += Number(getValue(stat.escolaDominical, 'oficiaisProfessores.mulheres')) || 0;
    totais.edOficiaisTotal += Number(getValue(stat.escolaDominical, 'oficiaisProfessores.total')) || 0;
    totais.edOutrasHomens += Number(getValue(stat.escolaDominical, 'outras.homens')) || 0;
    totais.edOutrasMulheres += Number(getValue(stat.escolaDominical, 'outras.mulheres')) || 0;
    totais.edOutrasTotal += Number(getValue(stat.escolaDominical, 'outras.total')) || 0;
    totais.edTotalHomens += Number(getValue(stat.escolaDominical, 'total.homens')) || 0;
    totais.edTotalMulheres += Number(getValue(stat.escolaDominical, 'total.mulheres')) || 0;
    totais.edTotalTotal += Number(getValue(stat.escolaDominical, 'total.total')) || 0;
    totais.quantidadeED += Number(getValue(stat.escolaDominical, 'quantidadeED')) || 0;
    totais.assistenciaMedia += Number(getValue(stat.escolaDominical, 'assistenciaMedia')) || 0;

    // Ação Social
    totais.paifQtd += Number(getValue(stat.acaoSocial, 'paif.quantidade')) || 0;
    totais.paifPessoas += Number(getValue(stat.acaoSocial, 'paif.pessoas')) || 0;
    totais.paefiQtd += Number(getValue(stat.acaoSocial, 'paefi.quantidade')) || 0;
    totais.paefiPessoas += Number(getValue(stat.acaoSocial, 'paefi.pessoas')) || 0;
    totais.situacaoRuaQtd += Number(getValue(stat.acaoSocial, 'situacaoRua.quantidade')) || 0;
    totais.situacaoRuaPessoas += Number(getValue(stat.acaoSocial, 'situacaoRua.pessoas')) || 0;
    totais.mercadoTrabalhoQtd += Number(getValue(stat.acaoSocial, 'mercadoTrabalho.quantidade')) || 0;
    totais.mercadoTrabalhoPessoas += Number(getValue(stat.acaoSocial, 'mercadoTrabalho.pessoas')) || 0;
    totais.criancaAdolescenteQtd += Number(getValue(stat.acaoSocial, 'criancaAdolescente.quantidade')) || 0;
    totais.criancaAdolescentePessoas += Number(getValue(stat.acaoSocial, 'criancaAdolescente.pessoas')) || 0;
    totais.outrosAcaoSocialQtd += Number(getValue(stat.acaoSocial, 'outrosAcaoSocial.quantidade')) || 0;
    totais.outrosAcaoSocialPessoas += Number(getValue(stat.acaoSocial, 'outrosAcaoSocial.pessoas')) || 0;
    totais.totalAcaoSocialQtd += Number(getValue(stat.acaoSocial, 'totalAcaoSocial.quantidade')) || 0;
    totais.totalAcaoSocialPessoas += Number(getValue(stat.acaoSocial, 'totalAcaoSocial.pessoas')) || 0;
    totais.crecheQtd += Number(getValue(stat.acaoSocial, 'creche.quantidade')) || 0;
    totais.crechePessoas += Number(getValue(stat.acaoSocial, 'creche.pessoas')) || 0;
    totais.reforcoEscolarQtd += Number(getValue(stat.acaoSocial, 'reforcoEscolar.quantidade')) || 0;
    totais.reforcoEscolarPessoas += Number(getValue(stat.acaoSocial, 'reforcoEscolar.pessoas')) || 0;
    totais.alfabetizacaoQtd += Number(getValue(stat.acaoSocial, 'alfabetizacao.quantidade')) || 0;
    totais.alfabetizacaoPessoas += Number(getValue(stat.acaoSocial, 'alfabetizacao.pessoas')) || 0;
    totais.educacaoInfantilQtd += Number(getValue(stat.acaoSocial, 'educacaoInfantil.quantidade')) || 0;
    totais.educacaoInfantilPessoas += Number(getValue(stat.acaoSocial, 'educacaoInfantil.pessoas')) || 0;
    totais.ensinoFundamentalQtd += Number(getValue(stat.acaoSocial, 'ensinoFundamental.quantidade')) || 0;
    totais.ensinoFundamentalPessoas += Number(getValue(stat.acaoSocial, 'ensinoFundamental.pessoas')) || 0;
    totais.ensinoProfissionalizanteQtd += Number(getValue(stat.acaoSocial, 'ensinoProfissionalizante.quantidade')) || 0;
    totais.ensinoProfissionalizantePessoas += Number(getValue(stat.acaoSocial, 'ensinoProfissionalizante.pessoas')) || 0;
    totais.outrosEducacaoQtd += Number(getValue(stat.acaoSocial, 'outrosEducacao.quantidade')) || 0;
    totais.outrosEducacaoPessoas += Number(getValue(stat.acaoSocial, 'outrosEducacao.pessoas')) || 0;
    totais.totalEducacaoQtd += Number(getValue(stat.acaoSocial, 'totalEducacao.quantidade')) || 0;
    totais.totalEducacaoPessoas += Number(getValue(stat.acaoSocial, 'totalEducacao.pessoas')) || 0;
    totais.atendimentoAmbulQtd += Number(getValue(stat.acaoSocial, 'atendimentoAmbulatorial.quantidade')) || 0;
    totais.atendimentoAmbulPessoas += Number(getValue(stat.acaoSocial, 'atendimentoAmbulatorial.pessoas')) || 0;
    totais.dependenciaQuimicaQtd += Number(getValue(stat.acaoSocial, 'dependenciaQuimica.quantidade')) || 0;
    totais.dependenciaQuimicaPessoas += Number(getValue(stat.acaoSocial, 'dependenciaQuimica.pessoas')) || 0;
    totais.dependenciaQuimicaFamQtd += Number(getValue(stat.acaoSocial, 'dependenciaQuimicaFamilia.quantidade')) || 0;
    totais.dependenciaQuimicaFamPessoas += Number(getValue(stat.acaoSocial, 'dependenciaQuimicaFamilia.pessoas')) || 0;
    totais.outrosSaudeQtd += Number(getValue(stat.acaoSocial, 'outrosSaude.quantidade')) || 0;
    totais.outrosSaudePessoas += Number(getValue(stat.acaoSocial, 'outrosSaude.pessoas')) || 0;
    totais.totalSaudeQtd += Number(getValue(stat.acaoSocial, 'totalSaude.quantidade')) || 0;
    totais.totalSaudePessoas += Number(getValue(stat.acaoSocial, 'totalSaude.pessoas')) || 0;

    // Projetos Sociais
    if (getValue(stat.projetosSociais, 'temProjetos')) totais.temProjetosSociais += 1;
    totais.projetosSociaisQtd += Number(getValue(stat.projetosSociais, 'quantos')) || 0;
    totais.projetosSociaisBeneficiados += Number(getValue(stat.projetosSociais, 'beneficiados')) || 0;

    // Projeto Educacional (12.1 a 12.5)
    totais.palestrasQtd += Number(getValue(stat.projetoEducacional, 'palestras.quantidade')) || 0;
    totais.palestrasPessoas += Number(getValue(stat.projetoEducacional, 'palestras.pessoas')) || 0;
    totais.cursosPreparacaoQtd += Number(getValue(stat.projetoEducacional, 'cursos.quantidade')) || 0;
    totais.cursosPreparacaoPessoas += Number(getValue(stat.projetoEducacional, 'cursos.pessoas')) || 0;
    totais.lideresQtd += Number(getValue(stat.projetoEducacional, 'lideres.quantidade')) || 0;
    totais.lideresPessoas += Number(getValue(stat.projetoEducacional, 'lideres.pessoas')) || 0;
    totais.acampamentosRetQtd += Number(getValue(stat.projetoEducacional, 'acampamentos.quantidade')) || 0;
    totais.acampamentosRetPessoas += Number(getValue(stat.projetoEducacional, 'acampamentos.pessoas')) || 0;
    totais.outrosProjetosQtd += Number(getValue(stat.projetoEducacional, 'outros.quantidade')) || 0;
    totais.outrosProjetosPessoas += Number(getValue(stat.projetoEducacional, 'outros.pessoas')) || 0;
    totais.totalProjetoEdQtd += Number(getValue(stat.projetoEducacional, 'total.quantidade')) || 0;
    totais.totalProjetoEdPessoas += Number(getValue(stat.projetoEducacional, 'total.pessoas')) || 0;

    // Ministérios (13.1 a 13.10)
    totais.ministeriosAcaoSocialQtd += Number(getValue(stat.ministerios, 'acaoSocial.quantos')) || 0;
    totais.ministeriosAcaoSocialPessoas += Number(getValue(stat.ministerios, 'acaoSocial.pessoas')) || 0;
    totais.ministeriosApoioAdministrativoQtd += Number(getValue(stat.ministerios, 'apoioAdministrativo.quantos')) || 0;
    totais.ministeriosApoioAdministrativoPessoas += Number(getValue(stat.ministerios, 'apoioAdministrativo.pessoas')) || 0;
    totais.ministeriosExpansaoMissionariaQtd += Number(getValue(stat.ministerios, 'expansaoMissionaria.quantos')) || 0;
    totais.ministeriosExpansaoMissionariaPessoas += Number(getValue(stat.ministerios, 'expansaoMissionaria.pessoas')) || 0;
    totais.ministeriosEducacaoCristaQtd += Number(getValue(stat.ministerios, 'educacaoCrista.quantos')) || 0;
    totais.ministeriosEducacaoCristaPessoas += Number(getValue(stat.ministerios, 'educacaoCrista.pessoas')) || 0;
    totais.ministeriosComunicacaoQtd += Number(getValue(stat.ministerios, 'comunicacao.quantos')) || 0;
    totais.ministeriosComunicacaoPessoas += Number(getValue(stat.ministerios, 'comunicacao.pessoas')) || 0;
    totais.ministeriosMusicaArteQtd += Number(getValue(stat.ministerios, 'musicaArte.quantos')) || 0;
    totais.ministeriosMusicaArtePessoas += Number(getValue(stat.ministerios, 'musicaArte.pessoas')) || 0;
    totais.ministeriosOrnamentacaoQtd += Number(getValue(stat.ministerios, 'ornamentacao.quantos')) || 0;
    totais.ministeriosOrnamentacaoPessoas += Number(getValue(stat.ministerios, 'ornamentacao.pessoas')) || 0;
    totais.ministeriosApoioPastoralQtd += Number(getValue(stat.ministerios, 'apoioPastoral.quantos')) || 0;
    totais.ministeriosApoioPastoralPessoas += Number(getValue(stat.ministerios, 'apoioPastoral.pessoas')) || 0;
    totais.ministeriosIntercessaoQtd += Number(getValue(stat.ministerios, 'intercessao.quantos')) || 0;
    totais.ministeriosIntercessaoPessoas += Number(getValue(stat.ministerios, 'intercessao.pessoas')) || 0;
    totais.ministeriosOutrosQtd += Number(getValue(stat.ministerios, 'outros.quantos')) || 0;
    totais.ministeriosOutrosPessoas += Number(getValue(stat.ministerios, 'outros.pessoas')) || 0;

    // Expansão
    totais.pontosMissionarios += Number(getValue(stat.expansao, 'pontosMissionarios')) || 0;
    totais.gruposEstudoBiblico += Number(getValue(stat.expansao, 'gruposEstudoBiblico')) || 0;
    totais.pessoasGrupos += Number(getValue(stat.expansao, 'pessoasGrupos')) || 0;
    totais.congregacoes += Number(getValue(stat.expansao, 'congregacoes')) || 0;
    totais.novasIgrejas += Number(getValue(stat.expansao, 'novasIgrejas')) || 0;

    // Publicações
    totais.expositoresCristaos += Number(getValue(stat.publicacoes, 'expositoresCristaos')) || 0;
    totais.vozMissionaria += Number(getValue(stat.publicacoes, 'vozMissionaria')) || 0;
    totais.cruzMalta += Number(getValue(stat.publicacoes, 'cruzMalta')) || 0;
    totais.outrasPublicacoes += Number(getValue(stat.publicacoes, 'outras')) || 0;

    // Material de Ensino
    totais.criancasMaterial += Number(getValue(stat.materialEnsino, 'criancas')) || 0;
    totais.juvenisMaterial += Number(getValue(stat.materialEnsino, 'juvenis')) || 0;
    totais.jovensMaterial += Number(getValue(stat.materialEnsino, 'jovens')) || 0;
    totais.adultosMaterial += Number(getValue(stat.materialEnsino, 'adultos')) || 0;

    // Propriedades
    totais.templosProprio += Number(getValue(stat.propriedades, 'templo.proprio')) || 0;
    totais.templosAlugado += Number(getValue(stat.propriedades, 'templo.alugado')) || 0;
    totais.templosCedido += Number(getValue(stat.propriedades, 'templo.cedido')) || 0;
    totais.templosTotal += Number(getValue(stat.propriedades, 'templo.total')) || 0;
    totais.casaPastoralProprio += Number(getValue(stat.propriedades, 'casaPastoral.proprio')) || 0;
    totais.casaPastoralAlugado += Number(getValue(stat.propriedades, 'casaPastoral.alugado')) || 0;
    totais.casaPastoralCedido += Number(getValue(stat.propriedades, 'casaPastoral.cedido')) || 0;
    totais.casaPastoralTotal += Number(getValue(stat.propriedades, 'casaPastoral.total')) || 0;
    totais.edificiosEducacionaisProprio += Number(getValue(stat.propriedades, 'edificiosEducacionais.proprio')) || 0;
    totais.edificiosEducacionaisAlugado += Number(getValue(stat.propriedades, 'edificiosEducacionais.alugado')) || 0;
    totais.edificiosEducacionaisCedido += Number(getValue(stat.propriedades, 'edificiosEducacionais.cedido')) || 0;
    totais.edificiosEducacionaisTotal += Number(getValue(stat.propriedades, 'edificiosEducacionais.total')) || 0;
    totais.acampamentosProprio += Number(getValue(stat.propriedades, 'acampamentos.proprio')) || 0;
    totais.acampamentosAlugado += Number(getValue(stat.propriedades, 'acampamentos.alugado')) || 0;
    totais.acampamentosCedido += Number(getValue(stat.propriedades, 'acampamentos.cedido')) || 0;
    totais.acampamentosTotal += Number(getValue(stat.propriedades, 'acampamentos.total')) || 0;
    totais.terrenosProprio += Number(getValue(stat.propriedades, 'terrenos.proprio')) || 0;
    totais.terrenosAlugado += Number(getValue(stat.propriedades, 'terrenos.alugado')) || 0;
    totais.terrenosCedido += Number(getValue(stat.propriedades, 'terrenos.cedido')) || 0;
    totais.terrenosTotal += Number(getValue(stat.propriedades, 'terrenos.total')) || 0;
    totais.outrosImoveisProprio += Number(getValue(stat.propriedades, 'outrosImoveis.proprio')) || 0;
    totais.outrosImoveisAlugado += Number(getValue(stat.propriedades, 'outrosImoveis.alugado')) || 0;
    totais.outrosImoveisCedido += Number(getValue(stat.propriedades, 'outrosImoveis.cedido')) || 0;
    totais.outrosImoveisTotal += Number(getValue(stat.propriedades, 'outrosImoveis.total')) || 0;
    totais.propriedadesTotalProprio += Number(getValue(stat.propriedades, 'totalGeral.proprio')) || 0;
    totais.propriedadesTotalAlugado += Number(getValue(stat.propriedades, 'totalGeral.alugado')) || 0;
    totais.propriedadesTotalCedido += Number(getValue(stat.propriedades, 'totalGeral.cedido')) || 0;
    totais.propriedadesTotalTotal += Number(getValue(stat.propriedades, 'totalGeral.total')) || 0;
  });

  return totais;
};

export function exportAdminDashboardToExcel(
  consolidatedStats: ConsolidatedStats,
  estatisticas: EstatisticaCompleta[],
  ano: number,
  sedeFilter?: string,
  distritoFilter?: string
) {
  const wb = XLSX.utils.book_new();
  const totais = calcularTotaisConsolidados(estatisticas);
  const taxaSubmissao = consolidatedStats.estatisticasEsperadas > 0 
    ? ((consolidatedStats.estatisticasEnviadas / consolidatedStats.estatisticasEsperadas) * 100).toFixed(1)
    : "0";

  // ========== ABA 1: RESUMO EXECUTIVO ==========
  const resumoData = [
    ["RELATÓRIO GERAL CONSOLIDADO - 5ª REGIÃO ECLESIÁSTICA"],
    [`Ano: ${ano}${sedeFilter ? ` | Sede: ${sedeFilter}` : ""}${distritoFilter ? ` | Distrito: ${distritoFilter}` : ""}`],
    [""],
    ["RESUMO EXECUTIVO"],
    ["Indicador", "Valor"],
    ["Total de Sedes Regionais", consolidatedStats.totalSedes],
    ["Total de Distritos", consolidatedStats.totalDistritos],
    ["Total de Igrejas", consolidatedStats.totalIgrejas],
    ["Total de Membros (3.5 - Total Final)", totais.totalFinal],
    ["Total de Entradas", consolidatedStats.totalEntradas],
    ["Total de Saídas", consolidatedStats.totalSaidas],
    ["Saldo (Entradas - Saídas)", consolidatedStats.saldoTotal],
    [""],
    ["ESTATÍSTICAS DE ENVIO"],
    ["Estatísticas Esperadas", consolidatedStats.estatisticasEsperadas],
    ["Estatísticas Enviadas", consolidatedStats.estatisticasEnviadas],
    ["Estatísticas em Rascunho", consolidatedStats.estatisticasPendentes],
    [`Porcentagem de estatísticas enviadas: ${taxaSubmissao}%`],
  ];
  const wsResumo = XLSX.utils.aoa_to_sheet(resumoData);
  wsResumo['!cols'] = [{ wch: 50 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsResumo, "Resumo Executivo");

  // ========== ABA 2: DADOS POR SEDE ==========
  const sedesData = [
    ["DADOS POR SEDE REGIONAL"],
    ["Sede", "Igrejas c/ Estatística", "Membros", "Entradas", "Saídas", "Saldo"],
    ...consolidatedStats.sedesData.map(s => [
      s.nome,
      s.igrejas,
      s.membros,
      s.entradas,
      s.saidas,
      s.entradas - s.saidas
    ])
  ];
  const wsSedes = XLSX.utils.aoa_to_sheet(sedesData);
  wsSedes['!cols'] = [{ wch: 30 }, { wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsSedes, "Por Sede");

  // ========== ABA 3: DADOS POR DISTRITO ==========
  const distritosData = [
    ["DADOS POR DISTRITO"],
    ["Distrito", "Sede", "Igrejas c/ Estatística", "Total Igrejas", "Membros", "Entradas", "Saídas", "Saldo"],
    ...consolidatedStats.distritosData.map(d => [
      d.nome,
      d.sede,
      d.igrejas,
      d.igrejasTotal,
      d.membros,
      d.entradas,
      d.saidas,
      d.entradas - d.saidas
    ])
  ];
  const wsDistritos = XLSX.utils.aoa_to_sheet(distritosData);
  wsDistritos['!cols'] = [{ wch: 30 }, { wch: 25 }, { wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsDistritos, "Por Distrito");

  // ========== ABA 4: TOP 10 IGREJAS ==========
  const topIgrejasData = [
    ["TOP 10 IGREJAS POR MEMBROS"],
    ["Posição", "Igreja", "Distrito", "Membros"],
    ...consolidatedStats.topIgrejas.map((i, idx) => [
      idx + 1,
      i.nome,
      i.distrito,
      i.membros
    ])
  ];
  const wsTopIgrejas = XLSX.utils.aoa_to_sheet(topIgrejasData);
  wsTopIgrejas['!cols'] = [{ wch: 10 }, { wch: 40 }, { wch: 30 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsTopIgrejas, "Top 10 Igrejas");

  // ========== ABA 5: LISTA DE IGREJAS ==========
  const igrejasListData = [
    ["LISTA COMPLETA DE IGREJAS"],
    ["Igreja", "Distrito", "Sede", "Status", "Membros (3.5)", "Entradas", "Saídas"],
    ...estatisticas.map(e => {
      const ajH = Number(getValue(e.resumo, 'ajuste.homens')) || 0;
      const ajM = Number(getValue(e.resumo, 'ajuste.mulheres')) || 0;
      // Recalcular totalMembrosAtuais a partir dos dados fonte
      const tAnoAntH = Number(getValue(e.identificacao, 'totalAnoAnterior.homens')) || 0;
      const tAnoAntM = Number(getValue(e.identificacao, 'totalAnoAnterior.mulheres')) || 0;
      const recTotH = Number(getValue(e.identificacao, 'recebidos.total.homens')) || 0;
      const recTotM = Number(getValue(e.identificacao, 'recebidos.total.mulheres')) || 0;
      const desTotH = Number(getValue(e.desligados, 'total.homens')) || 0;
      const desTotM = Number(getValue(e.desligados, 'total.mulheres')) || 0;
      const maH = tAnoAntH + recTotH - desTotH;
      const maM = tAnoAntM + recTotM - desTotM;
      const membros = (maH + ajH) + (maM + ajM);
      const entradas = Number(getValue(e.identificacao, 'recebidos.total.total')) || 0;
      const saidas = Number(getValue(e.desligados, 'total.total')) || 0;
      return [e.igreja, e.distrito, e.sede, e.status === 'enviada' ? 'Enviada' : 'Rascunho', membros, entradas, saidas];
    })
  ];
  const wsIgrejas = XLSX.utils.aoa_to_sheet(igrejasListData);
  wsIgrejas['!cols'] = [{ wch: 40 }, { wch: 30 }, { wch: 25 }, { wch: 12 }, { wch: 15 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsIgrejas, "Lista Igrejas");

  // ========== ABA 6: SEÇÃO 1 - IDENTIFICAÇÃO ==========
  const identificacaoData = [
    ["SEÇÃO 1 - IDENTIFICAÇÃO E ROL DE MEMBROS (CONSOLIDADO)"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["Total de Membros arrolados no ano anterior", totais.totalAnoAnteriorHomens, totais.totalAnoAnteriorMulheres, totais.totalAnoAnteriorTotal],
    [""],
    ["RECEBIDOS DURANTE O ANO"],
    ['1.1 - Por "Profissão de Fé e batismo"', totais.profissaoFeHomens, totais.profissaoFeMulheres, totais.profissaoFeTotal],
    ['1.2 - Por "Confirmação de Pacto Batismal"', totais.confirmacaoPactoHomens, totais.confirmacaoPactoMulheres, totais.confirmacaoPactoTotal],
    ['1.3 - Por "Assunção de Votos"', totais.assuncaoVotosHomens, totais.assuncaoVotosMulheres, totais.assuncaoVotosTotal],
    ['1.4 - Por "Readmissão no Concílio Local"', totais.readmissaoConcilioHomens, totais.readmissaoConcilioMulheres, totais.readmissaoConcilioTotal],
    ['1.5 - Por "Readmissão - Decisão Instância Superior"', totais.readmissaoSuperiorHomens, totais.readmissaoSuperiorMulheres, totais.readmissaoSuperiorTotal],
    ['1.6 - Por "Transferência de outra Igreja Metodista"', totais.transferenciaHomens, totais.transferenciaMulheres, totais.transferenciaTotal],
    [""],
    ["TOTAL DE RECEBIDOS", totais.recebidosTotalHomens, totais.recebidosTotalMulheres, totais.recebidosTotalTotal],
  ];
  const wsIdentificacao = XLSX.utils.aoa_to_sheet(identificacaoData);
  wsIdentificacao['!cols'] = [{ wch: 55 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsIdentificacao, "1-Identificação");

  // ========== ABA 7: SEÇÃO 2 - DESLIGADOS ==========
  const desligadosData = [
    ["SEÇÃO 2 - DESLIGADOS (CONSOLIDADO)"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ['2.1 - Desligados por "Solicitação"', totais.solicitacaoHomens, totais.solicitacaoMulheres, totais.solicitacaoTotal],
    ['2.2 - Desligados por "Abdicação de Votos"', totais.abdicacaoHomens, totais.abdicacaoMulheres, totais.abdicacaoTotal],
    ['2.3 - Desligados por "Decisão da CLAM"', totais.decisaoClamHomens, totais.decisaoClamMulheres, totais.decisaoClamTotal],
    ['2.4 - Desligados por "Julgamento"', totais.julgamentoHomens, totais.julgamentoMulheres, totais.julgamentoTotal],
    ['2.5 - Desligados por "Morte"', totais.morteHomens, totais.morteMulheres, totais.morteTotal],
    ['2.6 - Desligados por "Transferência p/ outra Igreja Metodista"', totais.transferenciaDesHomens, totais.transferenciaDesMulheres, totais.transferenciaDesTotal],
    ['2.7 - Transferidos à "Ordem Presbiteral ou Ministério Pastoral"', totais.ordemPresbiteralHomens, totais.ordemPresbiteralMulheres, totais.ordemPresbiteralTotal],
    [""],
    ["TOTAL DE DESLIGADOS", totais.desligadosTotalHomens, totais.desligadosTotalMulheres, totais.desligadosTotalTotal],
  ];
  const wsDesligados = XLSX.utils.aoa_to_sheet(desligadosData);
  wsDesligados['!cols'] = [{ wch: 55 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsDesligados, "2-Desligados");

  // ========== ABA 8: SEÇÃO 3 - RESUMO ==========
  const resumoSecaoData = [
    ["SEÇÃO 3 - RESUMO (CONSOLIDADO)"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["3.1 - Total de Membros arrolados no ano anterior", totais.totalAnoAnteriorHomens, totais.totalAnoAnteriorMulheres, totais.totalAnoAnteriorTotal],
    ["3.2 - Total de recebidos", totais.recebidosTotalHomens, totais.recebidosTotalMulheres, totais.recebidosTotalTotal],
    ["3.3 - Total de desligados", totais.desligadosTotalHomens, totais.desligadosTotalMulheres, totais.desligadosTotalTotal],
    ["3.4 - Total de membros atuais (calculado)", totais.totalMembrosAtuaisHomens, totais.totalMembrosAtuaisMulheres, totais.totalMembrosAtuaisTotal],
    [""],
    ["Ajuste de erro estatístico", totais.ajusteHomens, totais.ajusteMulheres, totais.ajusteHomens + totais.ajusteMulheres],
    [""],
    ["3.5 - TOTAL FINAL DE MEMBROS", totais.totalFinalHomens, totais.totalFinalMulheres, totais.totalFinal],
  ];
  const wsResumoSecao = XLSX.utils.aoa_to_sheet(resumoSecaoData);
  wsResumoSecao['!cols'] = [{ wch: 55 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsResumoSecao, "3-Resumo");

  // ========== ABA 9: SEÇÃO 4 - MINISTÉRIO LEIGO ==========
  const ministerioLeigoData = [
    ["SEÇÃO 4 - MINISTÉRIO LEIGO (CONSOLIDADO)"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["4.1 - Evangelistas consagrados/as no ano", totais.evangelistas2025Homens, totais.evangelistas2025Mulheres, totais.evangelistas2025Total],
    ["4.2 - Evangelistas consagrados/as anos anteriores", totais.evangelistasAnterioresHomens, totais.evangelistasAnterioresMulheres, totais.evangelistasAnterioresTotal],
    ["4.3 - Pastores/as Acadêmicos/as Nomeados/as", totais.pastoresAcademicosHomens, totais.pastoresAcademicosMulheres, totais.pastoresAcademicosTotal],
    ["4.4 - Estudantes de Teologia do 1º ao 3º Ano", totais.estudantesTeologiaHomens, totais.estudantesTeologiaMulheres, totais.estudantesTeologiaTotal],
    ["4.5 - Missionários/as Designados/as", totais.missionariosHomens, totais.missionariosMulheres, totais.missionariosTotal],
  ];
  const wsMinisterioLeigo = XLSX.utils.aoa_to_sheet(ministerioLeigoData);
  wsMinisterioLeigo['!cols'] = [{ wch: 55 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsMinisterioLeigo, "4-MinistérioLeigo");

  // ========== ABA 10: SEÇÃO 5 - NÃO PROFESSOS ==========
  const naoProfessosData = [
    ["SEÇÃO 5 - METODISTAS NÃO PROFESSOS (CONSOLIDADO)"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["5.1 - Crianças não professas até 11 anos", totais.criancasNPHomens, totais.criancasNPMulheres, totais.criancasNPTotal],
    ["5.2 - Juvenis, jovens e adultos não professos", totais.juvenisAdultosHomens, totais.juvenisAdultosMulheres, totais.juvenisAdultosTotal],
    [""],
    ["TOTAL DE NÃO PROFESSOS", totais.naoProfessosTotalHomens, totais.naoProfessosTotalMulheres, totais.naoProfessosTotal],
  ];
  const wsNaoProfessos = XLSX.utils.aoa_to_sheet(naoProfessosData);
  wsNaoProfessos['!cols'] = [{ wch: 55 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsNaoProfessos, "5-NãoProfessos");

  // ========== ABA 11: SEÇÃO 6 - OFÍCIOS ==========
  const oficiosData = [
    ["SEÇÃO 6 - OFÍCIOS RELIGIOSOS (CONSOLIDADO)"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["6.1 - Batismos Infantis", totais.batismosHomens, totais.batismosMulheres, totais.batismosTotal],
    ["6.2 - Ofícios Fúnebres", totais.funebresHomens, totais.funebresMulheres, totais.funebresTotal],
    [""],
    ["6.3 - Ofícios Matrimoniais", "", "", totais.matrimoniais],
  ];
  const wsOficios = XLSX.utils.aoa_to_sheet(oficiosData);
  wsOficios['!cols'] = [{ wch: 55 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsOficios, "6-Ofícios");

  // ========== ABA 12: SEÇÃO 7 - SOCIEDADES ==========
  const sociedadesData = [
    ["SEÇÃO 7 - SOCIEDADES E MINISTÉRIOS (CONSOLIDADO)"],
    ["Sociedade/Ministério", "Quantidade", "Participantes"],
    ["7.1 - Sociedade de Crianças", totais.criancasQtd, totais.criancasParticipantes],
    ["7.2 - Sociedade de Juvenis", totais.juvenisQtd, totais.juvenisParticipantes],
    ["7.2a - Ministério de Juvenis", totais.ministerioJuvenisQtd, totais.ministerioJuvenisParticipantes],
    ["7.3 - Sociedade de Jovens", totais.jovensQtd, totais.jovensParticipantes],
    ["7.3a - Ministério de Jovens", totais.ministerioJovensQtd, totais.ministerioJovensParticipantes],
    ["7.4 - Sociedade de Mulheres", totais.mulheresQtd, totais.mulheresParticipantes],
    ["7.4a - Ministério de Mulheres", totais.ministerioMulheresQtd, totais.ministerioMulheresParticipantes],
    ["7.5 - Sociedade de Homens", totais.homensQtd, totais.homensParticipantes],
    ["7.5a - Ministério de Homens", totais.ministerioHomensQtd, totais.ministerioHomensParticipantes],
    ["7.6 - Sociedade de Jovens/Juvenis (Mocidade)", totais.mocidadeQtd, totais.mocidadeParticipantes],
    ["7.6a - Ministério de Jovens/Juvenis (Mocidade)", totais.ministerioMocidadeQtd, totais.ministerioMocidadeParticipantes],
    ["7.7 - Sociedade Mista - Homens/Mulheres", totais.mistaQtd, totais.mistaParticipantes],
    ["7.7a - Ministério Misto - Homens/Mulheres", totais.ministerioMistoQtd, totais.ministerioMistoParticipantes],
  ];
  const wsSociedades = XLSX.utils.aoa_to_sheet(sociedadesData);
  wsSociedades['!cols'] = [{ wch: 45 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsSociedades, "7-Sociedades");

  // ========== ABA 13: SEÇÕES 8-9 - ESCOLA DOMINICAL ==========
  const escolaDominicalData = [
    ["SEÇÃO 8 E 9 - ESCOLA DOMINICAL (CONSOLIDADO)"],
    ["Campo", "Homens", "Mulheres", "Total"],
    ["8.1 - Crianças matriculadas", totais.edCriancasHomens, totais.edCriancasMulheres, totais.edCriancasTotal],
    ["8.2 - Juvenis matriculados", totais.edJuvenisHomens, totais.edJuvenisMulheres, totais.edJuvenisTotal],
    ["8.3 - Jovens matriculados", totais.edJovensHomens, totais.edJovensMulheres, totais.edJovensTotal],
    ["8.4 - Adultos matriculados", totais.edAdultosHomens, totais.edAdultosMulheres, totais.edAdultosTotal],
    ["8.5 - Oficiais e Professores", totais.edOficiaisHomens, totais.edOficiaisMulheres, totais.edOficiaisTotal],
    ["8.6 - Outras Classes", totais.edOutrasHomens, totais.edOutrasMulheres, totais.edOutrasTotal],
    [""],
    ["TOTAL GERAL ED", totais.edTotalHomens, totais.edTotalMulheres, totais.edTotalTotal],
    [""],
    ["9.1 - Quantidade de ED", "", "", totais.quantidadeED],
    ["9.2 - Assistência média dominical", "", "", totais.assistenciaMedia],
  ];
  const wsED = XLSX.utils.aoa_to_sheet(escolaDominicalData);
  wsED['!cols'] = [{ wch: 45 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsED, "8-9 EscolaDominical");

  // ========== ABA 14: SEÇÃO 10 - AÇÃO SOCIAL ==========
  const acaoSocialData = [
    ["SEÇÃO 10 - AÇÃO SOCIAL (CONSOLIDADO)"],
    ["ÁREA 01 - AÇÃO SOCIAL", "Quantidade", "Pessoas"],
    ["10.1 - PAIF", totais.paifQtd, totais.paifPessoas],
    ["10.2 - PAEFI", totais.paefiQtd, totais.paefiPessoas],
    ["10.3 - Pessoas em situação de Rua", totais.situacaoRuaQtd, totais.situacaoRuaPessoas],
    ["10.4 - Integração ao Mercado de Trabalho", totais.mercadoTrabalhoQtd, totais.mercadoTrabalhoPessoas],
    ["10.5 - Apoio à Criança e ao Adolescente", totais.criancaAdolescenteQtd, totais.criancaAdolescentePessoas],
    ["10.6 - Outros serviços de Ação Social", totais.outrosAcaoSocialQtd, totais.outrosAcaoSocialPessoas],
    ["TOTAL ÁREA 01", totais.totalAcaoSocialQtd, totais.totalAcaoSocialPessoas],
    [""],
    ["ÁREA 02 - EDUCAÇÃO", "Quantidade", "Pessoas"],
    ["10.7 - Creche", totais.crecheQtd, totais.crechePessoas],
    ["10.8 - Reforço Escolar", totais.reforcoEscolarQtd, totais.reforcoEscolarPessoas],
    ["10.9 - Alfabetização", totais.alfabetizacaoQtd, totais.alfabetizacaoPessoas],
    ["10.10 - Educação Infantil", totais.educacaoInfantilQtd, totais.educacaoInfantilPessoas],
    ["10.11 - Ensino Fundamental", totais.ensinoFundamentalQtd, totais.ensinoFundamentalPessoas],
    ["10.12 - Ensino Profissionalizante", totais.ensinoProfissionalizanteQtd, totais.ensinoProfissionalizantePessoas],
    ["10.13 - Outros serviços de Educação", totais.outrosEducacaoQtd, totais.outrosEducacaoPessoas],
    ["TOTAL ÁREA 02", totais.totalEducacaoQtd, totais.totalEducacaoPessoas],
    [""],
    ["ÁREA 03 - SAÚDE", "Quantidade", "Pessoas"],
    ["10.14 - Atendimento Ambulatorial", totais.atendimentoAmbulQtd, totais.atendimentoAmbulPessoas],
    ["10.15 - Dependência Química", totais.dependenciaQuimicaQtd, totais.dependenciaQuimicaPessoas],
    ["10.16 - Dependência Química / Família", totais.dependenciaQuimicaFamQtd, totais.dependenciaQuimicaFamPessoas],
    ["10.17 - Outros serviços de Saúde", totais.outrosSaudeQtd, totais.outrosSaudePessoas],
    ["TOTAL ÁREA 03", totais.totalSaudeQtd, totais.totalSaudePessoas],
  ];
  const wsAcaoSocial = XLSX.utils.aoa_to_sheet(acaoSocialData);
  wsAcaoSocial['!cols'] = [{ wch: 45 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsAcaoSocial, "10-AçãoSocial");

  // ========== ABA 15: SEÇÃO 11-12 - PROJETOS ==========
  const projetosData = [
    ["SEÇÕES 11 E 12 - PROJETOS SOCIAIS E EDUCACIONAIS (CONSOLIDADO)"],
    [""],
    ["SEÇÃO 11 - PROJETOS SOCIAIS"],
    ["Igrejas com projetos sociais", totais.temProjetosSociais],
    ["Quantidade de projetos", totais.projetosSociaisQtd],
    ["Total de beneficiados", totais.projetosSociaisBeneficiados],
    [""],
    ["SEÇÃO 12 - ENSINO – PROJETOS DA IGREJA LOCAL", "Quantidade", "Pessoas"],
    ['12.1 - Foram feitas "Palestras Motivacionais ou Educativas"?', totais.palestrasQtd, totais.palestrasPessoas],
    ['12.2 - Foram feitos "Cursos de Preparação de Professores para Escola Dominical"?', totais.cursosPreparacaoQtd, totais.cursosPreparacaoPessoas],
    ['12.3 - Foi feito "Curso de Formação de Líderes"?', totais.lideresQtd, totais.lideresPessoas],
    ['12.4 - Foram feitos "Acampamentos e Retiros" durante o ano?', totais.acampamentosRetQtd, totais.acampamentosRetPessoas],
    ['12.5 - Foram formados "Outros Projetos" durante o ano?', totais.outrosProjetosQtd, totais.outrosProjetosPessoas],
    ["Total Seção 12", totais.totalProjetoEdQtd, totais.totalProjetoEdPessoas],
  ];
  const wsProjetos = XLSX.utils.aoa_to_sheet(projetosData);
  wsProjetos['!cols'] = [{ wch: 45 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsProjetos, "11-12 Projetos");

  // ========== ABA 16: SEÇÃO 13 - MINISTÉRIOS ==========
  const ministeriosData = [
    ["SEÇÃO 13 - MINISTÉRIOS (CONSOLIDADO)"],
    ["Ministério", "Quantidade", "Pessoas"],
    ['13.1 - Ministério de "Ação Social"', totais.ministeriosAcaoSocialQtd, totais.ministeriosAcaoSocialPessoas],
    ['13.2 - Ministério de "Apoio Administrativo"', totais.ministeriosApoioAdministrativoQtd, totais.ministeriosApoioAdministrativoPessoas],
    ['13.3 - Ministério de "Expansão Missionária"', totais.ministeriosExpansaoMissionariaQtd, totais.ministeriosExpansaoMissionariaPessoas],
    ['13.4 - Ministério de "Educação Cristã"', totais.ministeriosEducacaoCristaQtd, totais.ministeriosEducacaoCristaPessoas],
    ['13.5 - Ministério de "Comunicação"', totais.ministeriosComunicacaoQtd, totais.ministeriosComunicacaoPessoas],
    ['13.6 - Ministério de "Música & Arte / Louvor"', totais.ministeriosMusicaArteQtd, totais.ministeriosMusicaArtePessoas],
    ['13.7 - Ministério de "Ornamentação"', totais.ministeriosOrnamentacaoQtd, totais.ministeriosOrnamentacaoPessoas],
    ['13.8 - Ministério de "Apoio Pastoral"', totais.ministeriosApoioPastoralQtd, totais.ministeriosApoioPastoralPessoas],
    ['13.9 - Ministério de "Intercessão"', totais.ministeriosIntercessaoQtd, totais.ministeriosIntercessaoPessoas],
    ['13.10 - Outros Ministérios', totais.ministeriosOutrosQtd, totais.ministeriosOutrosPessoas],
  ];
  const wsMinisterios = XLSX.utils.aoa_to_sheet(ministeriosData);
  wsMinisterios['!cols'] = [{ wch: 35 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsMinisterios, "13-Ministérios");

  // ========== ABA 17: SEÇÃO 14 - EXPANSÃO ==========
  const expansaoData = [
    ["SEÇÃO 14 - EXPANSÃO (CONSOLIDADO)"],
    ["Campo", "Quantidade"],
    [`14.1 - Com quantos Pontos Missionários a Igreja Local terminou ${ano}?`, totais.pontosMissionarios],
    [`14.2 - Quantos Grupos (discipulado, células, pequenos grupos, de comunhão etc) foram formados na igreja em ${ano}?`, totais.gruposEstudoBiblico || 0],
    [`14.2a - Quantas Pessoas participaram dos Grupos durante ${ano}?`, totais.pessoasGrupos || 0],
    [`14.3 - Com quantas Congregações a Igreja Local terminou ${ano}?`, totais.congregacoes],
  ];
  const wsExpansao = XLSX.utils.aoa_to_sheet(expansaoData);
  wsExpansao['!cols'] = [{ wch: 35 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsExpansao, "14-Expansão");

  // ========== ABA 18: SEÇÃO 15 - PUBLICAÇÕES ==========
  const publicacoesData = [
    ["SEÇÃO 15 - PUBLICAÇÕES (CONSOLIDADO)"],
    ["Campo", "Quantidade"],
    ["15.1 - Expositores Cristãos", totais.expositoresCristaos],
    ["15.2 - Voz Missionária", totais.vozMissionaria],
    ["15.3 - Cruz de Malta", totais.cruzMalta],
    ["15.4 - Outras Publicações", totais.outrasPublicacoes],
  ];
  const wsPublicacoes = XLSX.utils.aoa_to_sheet(publicacoesData);
  wsPublicacoes['!cols'] = [{ wch: 35 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsPublicacoes, "15-Publicações");

  // ========== ABA 19: SEÇÃO 16 - MATERIAL DE ENSINO ==========
  const materialEnsinoData = [
    ["SEÇÃO 16 - MATERIAL DE ENSINO (CONSOLIDADO)"],
    ["Campo", "Quantidade"],
    ["16.1 - Material para Crianças", totais.criancasMaterial],
    ["16.2 - Material para Juvenis", totais.juvenisMaterial],
    ["16.3 - Material para Jovens", totais.jovensMaterial],
    ["16.4 - Material para Adultos", totais.adultosMaterial],
  ];
  const wsMaterial = XLSX.utils.aoa_to_sheet(materialEnsinoData);
  wsMaterial['!cols'] = [{ wch: 35 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsMaterial, "16-MaterialEnsino");

  // ========== ABA 20: SEÇÃO 17 - PROPRIEDADES ==========
  const propriedadesData = [
    ["SEÇÃO 17 - PROPRIEDADES (CONSOLIDADO)"],
    ["Campo", "Próprio", "Alugado", "Cedido", "Total"],
    ["17.1 - Templos", totais.templosProprio, totais.templosAlugado, totais.templosCedido, totais.templosTotal],
    ["17.2 - Casas Pastorais", totais.casaPastoralProprio, totais.casaPastoralAlugado, totais.casaPastoralCedido, totais.casaPastoralTotal],
    ["17.3 - Edifícios Educacionais", totais.edificiosEducacionaisProprio, totais.edificiosEducacionaisAlugado, totais.edificiosEducacionaisCedido, totais.edificiosEducacionaisTotal],
    ["17.4 - Acampamentos", totais.acampamentosProprio, totais.acampamentosAlugado, totais.acampamentosCedido, totais.acampamentosTotal],
    ["17.5 - Terrenos", totais.terrenosProprio, totais.terrenosAlugado, totais.terrenosCedido, totais.terrenosTotal],
    ["17.6 - Outros Imóveis", totais.outrosImoveisProprio, totais.outrosImoveisAlugado, totais.outrosImoveisCedido, totais.outrosImoveisTotal],
    [""],
    ["TOTAL GERAL", totais.propriedadesTotalProprio, totais.propriedadesTotalAlugado, totais.propriedadesTotalCedido, totais.propriedadesTotalTotal],
  ];
  const wsPropriedades = XLSX.utils.aoa_to_sheet(propriedadesData);
  wsPropriedades['!cols'] = [{ wch: 35 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsPropriedades, "17-Propriedades");

  // Gerar nome do arquivo
  let filename = `Relatorio_Completo_${ano}`;
  if (sedeFilter) filename += `_${sedeFilter.replace(/\s+/g, "_")}`;
  if (distritoFilter) filename += `_${distritoFilter.replace(/\s+/g, "_")}`;
  filename += ".xlsx";

  XLSX.writeFile(wb, filename);
}
