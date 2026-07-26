import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { NumericFieldGroup } from "./NumericFieldGroup";
import { useEffect } from "react";

interface DesligadosTabProps {
  form: UseFormReturn<any>;
}

export function DesligadosTab({ form }: DesligadosTabProps) {
  // Watch all desligados fields to calculate totals
  const solicitacaoHomens = form.watch("desligados.solicitacao.homens") || 0;
  const solicitacaoMulheres = form.watch("desligados.solicitacao.mulheres") || 0;
  const solicitacaoTotal = form.watch("desligados.solicitacao.total") || 0;
  
  const abdicacaoHomens = form.watch("desligados.abdicacao.homens") || 0;
  const abdicacaoMulheres = form.watch("desligados.abdicacao.mulheres") || 0;
  const abdicacaoTotal = form.watch("desligados.abdicacao.total") || 0;
  
  const decisaoClamHomens = form.watch("desligados.decisaoClam.homens") || 0;
  const decisaoClamMulheres = form.watch("desligados.decisaoClam.mulheres") || 0;
  const decisaoClamTotal = form.watch("desligados.decisaoClam.total") || 0;
  
  const julgamentoHomens = form.watch("desligados.julgamento.homens") || 0;
  const julgamentoMulheres = form.watch("desligados.julgamento.mulheres") || 0;
  const julgamentoTotal = form.watch("desligados.julgamento.total") || 0;
  
  const morteHomens = form.watch("desligados.morte.homens") || 0;
  const morteMulheres = form.watch("desligados.morte.mulheres") || 0;
  const morteTotal = form.watch("desligados.morte.total") || 0;
  
  const transferenciaHomens = form.watch("desligados.transferencia.homens") || 0;
  const transferenciaMulheres = form.watch("desligados.transferencia.mulheres") || 0;
  const transferenciaTotal = form.watch("desligados.transferencia.total") || 0;
  
  const ordemPresbyteralHomens = form.watch("desligados.ordemPresbiteral.homens") || 0;
  const ordemPresbyteralMulheres = form.watch("desligados.ordemPresbiteral.mulheres") || 0;
  const ordemPresbyteralTotal = form.watch("desligados.ordemPresbiteral.total") || 0;

  useEffect(() => {
    const totalHomens = 
      Number(solicitacaoHomens) +
      Number(abdicacaoHomens) +
      Number(decisaoClamHomens) +
      Number(julgamentoHomens) +
      Number(morteHomens) +
      Number(transferenciaHomens) +
      Number(ordemPresbyteralHomens);
    
    const totalMulheres = 
      Number(solicitacaoMulheres) +
      Number(abdicacaoMulheres) +
      Number(decisaoClamMulheres) +
      Number(julgamentoMulheres) +
      Number(morteMulheres) +
      Number(transferenciaMulheres) +
      Number(ordemPresbyteralMulheres);
    
    const total = 
      Number(solicitacaoTotal) +
      Number(abdicacaoTotal) +
      Number(decisaoClamTotal) +
      Number(julgamentoTotal) +
      Number(morteTotal) +
      Number(transferenciaTotal) +
      Number(ordemPresbyteralTotal);
    
    form.setValue("desligados.total.homens", totalHomens);
    form.setValue("desligados.total.mulheres", totalMulheres);
    form.setValue("desligados.total.total", total);
  }, [
    solicitacaoHomens, solicitacaoMulheres, solicitacaoTotal,
    abdicacaoHomens, abdicacaoMulheres, abdicacaoTotal,
    decisaoClamHomens, decisaoClamMulheres, decisaoClamTotal,
    julgamentoHomens, julgamentoMulheres, julgamentoTotal,
    morteHomens, morteMulheres, morteTotal,
    transferenciaHomens, transferenciaMulheres, transferenciaTotal,
    ordemPresbyteralHomens, ordemPresbyteralMulheres, ordemPresbyteralTotal,
    form
  ]);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 2 - Desligados (ou transferidos)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <NumericFieldGroup
          form={form}
          label='2.1 - Quantos/as foram desligados por "Solicitação"?'
          namePrefix="desligados.solicitacao"
        />

        <NumericFieldGroup
          form={form}
          label='2.2 - Quantos/as foram desligados por "Abdicação de Votos"?'
          namePrefix="desligados.abdicacao"
        />

        <NumericFieldGroup
          form={form}
          label='2.3 - Quantos/as foram desligados por "Decisão da CLAM"?'
          namePrefix="desligados.decisaoClam"
        />

        <NumericFieldGroup
          form={form}
          label='2.4 - Quantos/as foram desligados por "Julgamento"?'
          namePrefix="desligados.julgamento"
        />

        <NumericFieldGroup
          form={form}
          label='2.5 - Quantos/as foram desligados por "Morte"?'
          namePrefix="desligados.morte"
        />

        <NumericFieldGroup
          form={form}
          label='2.6 - Quantos/as foram desligados por "Transferência p/ outra Igreja Metodista"?'
          namePrefix="desligados.transferencia"
        />

        <NumericFieldGroup
          form={form}
          label='2.7 - Quantos/as foram transferidos à "Ordem Presbiteral ou Ministério Pastoral"?'
          namePrefix="desligados.ordemPresbiteral"
        />

        <div className="bg-primary/10 p-4 rounded-lg mt-6">
          <NumericFieldGroup
            form={form}
            label="Total de desligados em 2025"
            namePrefix="desligados.total"
          />
        </div>
      </CardContent>
    </Card>
  );
}
