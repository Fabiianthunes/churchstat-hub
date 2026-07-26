import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface YearlyData {
  ano: number;
  totalMembros: number;
  entradas: number;
  saidas: number;
  saldo: number;
  igrejasReportadas: number;
}

interface ExportOptions {
  selectedSede?: string;
  selectedDistrito?: string;
}

export function exportYearlyComparisonPDF(
  data: YearlyData[],
  options: ExportOptions = {}
) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Relatório Comparativo Anual de Membros', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  
  let yPosition = 30;
  
  // Filtros aplicados
  if (options.selectedSede && options.selectedSede !== 'todas') {
    doc.text(`Sede Regional: ${options.selectedSede}`, 105, yPosition, { align: 'center' });
    yPosition += 7;
  }
  
  if (options.selectedDistrito && options.selectedDistrito !== 'todos') {
    doc.text(`Distrito: ${options.selectedDistrito}`, 105, yPosition, { align: 'center' });
    yPosition += 7;
  }
  
  doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 105, yPosition, { align: 'center' });
  yPosition += 15;

  // Resumo Geral
  if (data.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Resumo Geral', 14, yPosition);
    yPosition += 10;
    
    const firstYear = data[0];
    const lastYear = data[data.length - 1];
    const totalEntradas = data.reduce((sum, d) => sum + d.entradas, 0);
    const totalSaidas = data.reduce((sum, d) => sum + d.saidas, 0);
    const crescimentoTotal = lastYear.totalMembros - firstYear.totalMembros;
    const crescimentoPercentual = firstYear.totalMembros > 0 
      ? ((crescimentoTotal / firstYear.totalMembros) * 100).toFixed(1)
      : '0';
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Período Analisado: ${firstYear.ano} - ${lastYear.ano} (${data.length} anos)`, 14, yPosition);
    yPosition += 6;
    doc.text(`Membros no primeiro ano (${firstYear.ano}): ${firstYear.totalMembros.toLocaleString('pt-BR')}`, 14, yPosition);
    yPosition += 6;
    doc.text(`Membros no último ano (${lastYear.ano}): ${lastYear.totalMembros.toLocaleString('pt-BR')}`, 14, yPosition);
    yPosition += 6;
    doc.text(`Crescimento/Decréscimo Total: ${crescimentoTotal >= 0 ? '+' : ''}${crescimentoTotal.toLocaleString('pt-BR')} (${crescimentoTotal >= 0 ? '+' : ''}${crescimentoPercentual}%)`, 14, yPosition);
    yPosition += 6;
    doc.text(`Total de Entradas no Período: ${totalEntradas.toLocaleString('pt-BR')}`, 14, yPosition);
    yPosition += 6;
    doc.text(`Total de Saídas no Período: ${totalSaidas.toLocaleString('pt-BR')}`, 14, yPosition);
    yPosition += 15;
  }

  // Tabela de Dados Anuais
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Dados Consolidados por Ano', 14, yPosition);
  yPosition += 7;

  // Preparar dados com variação
  const tableData = data.map((item, index) => {
    const previousYear = data[index - 1];
    let variacao = '-';
    
    if (previousYear && previousYear.totalMembros > 0) {
      const var_percent = ((item.totalMembros - previousYear.totalMembros) / previousYear.totalMembros) * 100;
      variacao = `${var_percent >= 0 ? '+' : ''}${var_percent.toFixed(1)}%`;
    }
    
    return [
      item.ano.toString(),
      item.totalMembros.toLocaleString('pt-BR'),
      `+${item.entradas.toLocaleString('pt-BR')}`,
      `-${item.saidas.toLocaleString('pt-BR')}`,
      `${item.saldo >= 0 ? '+' : ''}${item.saldo.toLocaleString('pt-BR')}`,
      variacao,
      item.igrejasReportadas.toString()
    ];
  });

  autoTable(doc, {
    startY: yPosition,
    head: [['Ano', 'Total Membros', 'Entradas', 'Saídas', 'Saldo', 'Variação %', 'Igrejas']],
    body: tableData,
    theme: 'striped',
    headStyles: { 
      fillColor: [66, 66, 66],
      halign: 'center'
    },
    columnStyles: {
      0: { halign: 'center' },
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'center' },
      6: { halign: 'center' }
    },
    styles: {
      fontSize: 9
    }
  });

  yPosition = (doc as any).lastAutoTable.finalY + 15;

  // Análise de Tendência
  if (data.length >= 2) {
    if (yPosition > 240) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Análise de Tendência', 14, yPosition);
    yPosition += 10;

    // Calcular tendência média
    const variacoes: number[] = [];
    for (let i = 1; i < data.length; i++) {
      if (data[i - 1].totalMembros > 0) {
        const var_percent = ((data[i].totalMembros - data[i - 1].totalMembros) / data[i - 1].totalMembros) * 100;
        variacoes.push(var_percent);
      }
    }
    
    const mediaVariacao = variacoes.length > 0 
      ? variacoes.reduce((a, b) => a + b, 0) / variacoes.length 
      : 0;
    
    const maiorCrescimento = data.reduce((max, item, index) => {
      if (index === 0) return max;
      const prev = data[index - 1];
      if (prev.totalMembros === 0) return max;
      const var_percent = ((item.totalMembros - prev.totalMembros) / prev.totalMembros) * 100;
      if (var_percent > max.valor) {
        return { ano: item.ano, valor: var_percent };
      }
      return max;
    }, { ano: 0, valor: -Infinity });

    const maiorQueda = data.reduce((min, item, index) => {
      if (index === 0) return min;
      const prev = data[index - 1];
      if (prev.totalMembros === 0) return min;
      const var_percent = ((item.totalMembros - prev.totalMembros) / prev.totalMembros) * 100;
      if (var_percent < min.valor) {
        return { ano: item.ano, valor: var_percent };
      }
      return min;
    }, { ano: 0, valor: Infinity });

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    doc.text(`Variação Média Anual: ${mediaVariacao >= 0 ? '+' : ''}${mediaVariacao.toFixed(2)}%`, 14, yPosition);
    yPosition += 6;
    
    if (maiorCrescimento.ano > 0) {
      doc.text(`Maior Crescimento: ${maiorCrescimento.ano} (+${maiorCrescimento.valor.toFixed(1)}%)`, 14, yPosition);
      yPosition += 6;
    }
    
    if (maiorQueda.ano > 0 && maiorQueda.valor < 0) {
      doc.text(`Maior Queda: ${maiorQueda.ano} (${maiorQueda.valor.toFixed(1)}%)`, 14, yPosition);
      yPosition += 6;
    }

    // Tendência
    yPosition += 4;
    doc.setFont('helvetica', 'bold');
    const tendencia = mediaVariacao > 0.5 
      ? 'CRESCIMENTO' 
      : mediaVariacao < -0.5 
        ? 'DECRÉSCIMO' 
        : 'ESTÁVEL';
    doc.text(`Tendência Geral: ${tendencia}`, 14, yPosition);
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Página ${i} de ${pageCount}`, 105, 285, { align: 'center' });
    doc.text('Relatório Comparativo Anual - Sistema de Estatísticas Eclesiásticas', 105, 290, { align: 'center' });
  }

  // Gerar nome do arquivo
  let filename = 'comparativo-anual';
  if (options.selectedSede && options.selectedSede !== 'todas') {
    filename += `-${options.selectedSede.replace(/\s+/g, '-')}`;
  }
  if (options.selectedDistrito && options.selectedDistrito !== 'todos') {
    filename += `-${options.selectedDistrito.replace(/\s+/g, '-')}`;
  }
  filename += `.pdf`;

  doc.save(filename);
}
