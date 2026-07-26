import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { NumericFieldGroup } from "./NumericFieldGroup";
import { Separator } from "@/components/ui/separator";
import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface IdentificacaoTabProps {
  form: UseFormReturn<any>;
}

export function IdentificacaoTab({ form }: IdentificacaoTabProps) {
  // Watch all homens and mulheres values
  const profissaoFeHomens = form.watch("identificacao.recebidos.profissaoFe.homens") || 0;
  const profissaoFeMulheres = form.watch("identificacao.recebidos.profissaoFe.mulheres") || 0;
  const confirmacaoPactoHomens = form.watch("identificacao.recebidos.confirmacaoPacto.homens") || 0;
  const confirmacaoPactoMulheres = form.watch("identificacao.recebidos.confirmacaoPacto.mulheres") || 0;
  const assuncaoVotosHomens = form.watch("identificacao.recebidos.assuncaoVotos.homens") || 0;
  const assuncaoVotosMulheres = form.watch("identificacao.recebidos.assuncaoVotos.mulheres") || 0;
  const readmissaoConcilioHomens = form.watch("identificacao.recebidos.readmissaoConcilio.homens") || 0;
  const readmissaoConcilioMulheres = form.watch("identificacao.recebidos.readmissaoConcilio.mulheres") || 0;
  const readmissaoSuperiorHomens = form.watch("identificacao.recebidos.readmissaoSuperior.homens") || 0;
  const readmissaoSuperiorMulheres = form.watch("identificacao.recebidos.readmissaoSuperior.mulheres") || 0;
  const transferenciaHomens = form.watch("identificacao.recebidos.transferencia.homens") || 0;
  const transferenciaMulheres = form.watch("identificacao.recebidos.transferencia.mulheres") || 0;

  // Calculate totals automatically
  useEffect(() => {
    const totalHomens = 
      Number(profissaoFeHomens) + 
      Number(confirmacaoPactoHomens) + 
      Number(assuncaoVotosHomens) + 
      Number(readmissaoConcilioHomens) + 
      Number(readmissaoSuperiorHomens) + 
      Number(transferenciaHomens);
    
    const totalMulheres = 
      Number(profissaoFeMulheres) + 
      Number(confirmacaoPactoMulheres) + 
      Number(assuncaoVotosMulheres) + 
      Number(readmissaoConcilioMulheres) + 
      Number(readmissaoSuperiorMulheres) + 
      Number(transferenciaMulheres);
    
    const totalGeral = totalHomens + totalMulheres;
    
    form.setValue("identificacao.recebidos.total.homens", totalHomens);
    form.setValue("identificacao.recebidos.total.mulheres", totalMulheres);
    form.setValue("identificacao.recebidos.total.total", totalGeral);
  }, [
    profissaoFeHomens, profissaoFeMulheres,
    confirmacaoPactoHomens, confirmacaoPactoMulheres,
    assuncaoVotosHomens, assuncaoVotosMulheres,
    readmissaoConcilioHomens, readmissaoConcilioMulheres,
    readmissaoSuperiorHomens, readmissaoSuperiorMulheres,
    transferenciaHomens, transferenciaMulheres,
    form
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 1 - Identificação e Rol de Membros</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">Rol de Membros (Informações Gerais)</h3>
          <NumericFieldGroup
            form={form}
            label="Total de Membros arrolados no ano anterior"
            namePrefix="identificacao.totalAnoAnterior"
          />
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-4">1 - Recebidos durante o ano informado no lançamento</h3>
          
          <div className="space-y-4">
            <NumericFieldGroup
              form={form}
              label='1.1 - Quantos recebidos por "Profissão de Fé e batismo"?'
              namePrefix="identificacao.recebidos.profissaoFe"
            />

            <NumericFieldGroup
              form={form}
              label='1.2 - Quantos recebidos por "Confirmação de Pacto Batismal"?'
              namePrefix="identificacao.recebidos.confirmacaoPacto"
            />

            <NumericFieldGroup
              form={form}
              label='1.3 - Quantos recebidos por "Assunção de Votos"?'
              namePrefix="identificacao.recebidos.assuncaoVotos"
            />

            <NumericFieldGroup
              form={form}
              label='1.4 - Quantos recebidos por "Readmissão no Concílio Local"?'
              namePrefix="identificacao.recebidos.readmissaoConcilio"
            />

            <NumericFieldGroup
              form={form}
              label='1.5 - Quantos/as foram recebidos por "Readmissão - Decisão Instância Superior"?'
              namePrefix="identificacao.recebidos.readmissaoSuperior"
            />

            <NumericFieldGroup
              form={form}
              label='1.6 - Quantos/as foram recebidos por "Transferência de outra Igreja Metodista"?'
              namePrefix="identificacao.recebidos.transferencia"
            />

            <div className="bg-primary/10 p-4 rounded-lg mt-4">
              <Label className="text-base font-medium mb-3 block">Total de recebidos em 2025</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Homens</Label>
                  <Input
                    type="number"
                    value={form.watch("identificacao.recebidos.total.homens") || 0}
                    readOnly
                    className="mt-1 bg-muted font-semibold"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Mulheres</Label>
                  <Input
                    type="number"
                    value={form.watch("identificacao.recebidos.total.mulheres") || 0}
                    readOnly
                    className="mt-1 bg-muted font-semibold"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Total</Label>
                  <Input
                    type="number"
                    value={form.watch("identificacao.recebidos.total.total") || 0}
                    readOnly
                    className="mt-1 bg-muted font-semibold text-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
