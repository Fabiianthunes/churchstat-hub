import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect } from "react";

interface ResumoTabProps {
  form: UseFormReturn<any>;
}

export function ResumoTab({ form }: ResumoTabProps) {
  // Observar todos os campos necessários
  const identificacao = form.watch("identificacao");
  const desligados = form.watch("desligados");

  // Calcular automaticamente o total de membros atuais
  useEffect(() => {
    const totalAnoAnterior = identificacao?.totalAnoAnterior || { homens: 0, mulheres: 0, total: 0 };
    const recebidosTotal = identificacao?.recebidos?.total || { homens: 0, mulheres: 0, total: 0 };
    const desligadosTotal = desligados?.total || { homens: 0, mulheres: 0, total: 0 };

    const homens = totalAnoAnterior.homens + recebidosTotal.homens - desligadosTotal.homens;
    const mulheres = totalAnoAnterior.mulheres + recebidosTotal.mulheres - desligadosTotal.mulheres;
    const total = homens + mulheres;

    form.setValue("resumo.totalMembrosAtuais.homens", homens);
    form.setValue("resumo.totalMembrosAtuais.mulheres", mulheres);
    form.setValue("resumo.totalMembrosAtuais.total", total);
  }, [identificacao, desligados, form]);

  const totalAnoAnterior = identificacao?.totalAnoAnterior || { homens: 0, mulheres: 0, total: 0 };
  const recebidosTotal = identificacao?.recebidos?.total || { homens: 0, mulheres: 0, total: 0 };
  const desligadosTotal = desligados?.total || { homens: 0, mulheres: 0, total: 0 };
  const totalMembrosAtuais = form.watch("resumo.totalMembrosAtuais") || { homens: 0, mulheres: 0, total: 0 };

  // Observar campos de ajuste
  const ajusteHomens = form.watch("resumo.ajuste.homens") || 0;
  const ajusteMulheres = form.watch("resumo.ajuste.mulheres") || 0;
  const ajusteTotal = form.watch("resumo.ajuste.total") || 0;

  // Calcular totais finais com ajuste
  const totalFinalHomens = totalMembrosAtuais.homens + ajusteHomens;
  const totalFinalMulheres = totalMembrosAtuais.mulheres + ajusteMulheres;
  const totalFinal = totalFinalHomens + totalFinalMulheres;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 3 - Resumo</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Campos de ajuste manual */}
        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label className="text-base font-semibold">
            Ocorreu algum erro estatístico no ano anterior? (use o sinal de menos – caso seja negativo)
          </Label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-sm text-muted-foreground">Homens</Label>
              <Input
                type="number"
                {...form.register("resumo.ajuste.homens", { valueAsNumber: true })}
                placeholder="0"
              />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Mulheres</Label>
              <Input
                type="number"
                {...form.register("resumo.ajuste.mulheres", { valueAsNumber: true })}
                placeholder="0"
              />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Total</Label>
              <Input
                type="number"
                value={ajusteHomens + ajusteMulheres}
                readOnly
                className="bg-muted"
              />
            </div>
          </div>
        </div>

        {/* Total de membros atuais */}
        <div className="space-y-3 p-4 border rounded-lg bg-primary/10">
          <p className="text-sm text-muted-foreground">
            Cálculo: Membros ano anterior + Recebidos - Desligados
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-sm text-muted-foreground">Homens</Label>
              <Input
                type="number"
                value={totalFinalHomens}
                readOnly
                className="bg-primary/20 font-bold text-lg"
              />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Mulheres</Label>
              <Input
                type="number"
                value={totalFinalMulheres}
                readOnly
                className="bg-primary/20 font-bold text-lg"
              />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Total</Label>
              <Input
                type="number"
                value={totalFinal}
                readOnly
                className="bg-primary/20 font-bold text-lg"
              />
            </div>
          </div>
        </div>

        {/* Campo automático - Total Final (somente leitura) */}
        <div className="space-y-3 p-4 border rounded-lg bg-accent/20">
          <Label className="text-base font-semibold">
            3.5 - Total de Membros (Campo Automático)
          </Label>
          <div className="flex items-center justify-center">
            <Input
              type="number"
              value={totalFinal}
              readOnly
              className="bg-accent/30 font-bold text-2xl text-center max-w-xs"
            />
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Este campo é preenchido automaticamente com o total final de membros
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
