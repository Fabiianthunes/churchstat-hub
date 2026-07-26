import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useEffect } from "react";

interface PropriedadesTabProps {
  form: UseFormReturn<any>;
}

interface PropriedadeFieldProps {
  label: string;
  namePrefix: string;
  form: UseFormReturn<any>;
}

function PropriedadeField({ label, namePrefix, form }: PropriedadeFieldProps) {
  return (
    <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
      <Label className="text-base font-medium">{label}</Label>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <Label>Próprio</Label>
          <Input
            type="number"
            min="0"
            {...form.register(`${namePrefix}.proprio`, { valueAsNumber: true })}
          />
        </div>
        <div>
          <Label>Alugado</Label>
          <Input
            type="number"
            min="0"
            {...form.register(`${namePrefix}.alugado`, { valueAsNumber: true })}
          />
        </div>
        <div>
          <Label>Cedido</Label>
          <Input
            type="number"
            min="0"
            {...form.register(`${namePrefix}.cedido`, { valueAsNumber: true })}
          />
        </div>
        <div>
          <Label>Total</Label>
          <Input
            type="number"
            {...form.register(`${namePrefix}.total`, { valueAsNumber: true })}
            readOnly
            className="bg-muted font-semibold"
          />
        </div>
      </div>
    </div>
  );
}

export function PropriedadesTab({ form }: PropriedadesTabProps) {
  // Watch fields for Templo (17.1)
  const temploProrio = form.watch("propriedades.templo.proprio") || 0;
  const temploAlugado = form.watch("propriedades.templo.alugado") || 0;
  const temploCedido = form.watch("propriedades.templo.cedido") || 0;

  // Watch fields for Casa Pastoral (17.2)
  const casaPastoralProprio = form.watch("propriedades.casaPastoral.proprio") || 0;
  const casaPastoralAlugado = form.watch("propriedades.casaPastoral.alugado") || 0;
  const casaPastoralCedido = form.watch("propriedades.casaPastoral.cedido") || 0;

  // Watch fields for Edifícios Educacionais (17.3)
  const edificiosEducacionaisProprio = form.watch("propriedades.edificiosEducacionais.proprio") || 0;
  const edificiosEducacionaisAlugado = form.watch("propriedades.edificiosEducacionais.alugado") || 0;
  const edificiosEducacionaisCedido = form.watch("propriedades.edificiosEducacionais.cedido") || 0;

  // Watch fields for Acampamentos (17.4)
  const acampamentosProprio = form.watch("propriedades.acampamentos.proprio") || 0;
  const acampamentosAlugado = form.watch("propriedades.acampamentos.alugado") || 0;
  const acampamentosCedido = form.watch("propriedades.acampamentos.cedido") || 0;

  // Watch fields for Terrenos (17.5)
  const terrenosProprio = form.watch("propriedades.terrenos.proprio") || 0;
  const terrenosAlugado = form.watch("propriedades.terrenos.alugado") || 0;
  const terrenosCedido = form.watch("propriedades.terrenos.cedido") || 0;

  // Watch fields for Outros Imóveis (17.6)
  const outrosImoveisProprio = form.watch("propriedades.outrosImoveis.proprio") || 0;
  const outrosImoveisAlugado = form.watch("propriedades.outrosImoveis.alugado") || 0;
  const outrosImoveisCedido = form.watch("propriedades.outrosImoveis.cedido") || 0;

  // Calculate totals
  useEffect(() => {
    form.setValue("propriedades.templo.total", temploProrio + temploAlugado + temploCedido);
    form.setValue("propriedades.casaPastoral.total", casaPastoralProprio + casaPastoralAlugado + casaPastoralCedido);
    form.setValue("propriedades.edificiosEducacionais.total", edificiosEducacionaisProprio + edificiosEducacionaisAlugado + edificiosEducacionaisCedido);
    form.setValue("propriedades.acampamentos.total", acampamentosProprio + acampamentosAlugado + acampamentosCedido);
    form.setValue("propriedades.terrenos.total", terrenosProprio + terrenosAlugado + terrenosCedido);
    form.setValue("propriedades.outrosImoveis.total", outrosImoveisProprio + outrosImoveisAlugado + outrosImoveisCedido);
  }, [
    temploProrio, temploAlugado, temploCedido,
    casaPastoralProprio, casaPastoralAlugado, casaPastoralCedido,
    edificiosEducacionaisProprio, edificiosEducacionaisAlugado, edificiosEducacionaisCedido,
    acampamentosProprio, acampamentosAlugado, acampamentosCedido,
    terrenosProprio, terrenosAlugado, terrenosCedido,
    outrosImoveisProprio, outrosImoveisAlugado, outrosImoveisCedido,
    form
  ]);

  // Calculate grand total
  useEffect(() => {
    const temploTotal = form.watch("propriedades.templo.total") || 0;
    const casaPastoralTotal = form.watch("propriedades.casaPastoral.total") || 0;
    const edificiosEducacionaisTotal = form.watch("propriedades.edificiosEducacionais.total") || 0;
    const acampamentosTotal = form.watch("propriedades.acampamentos.total") || 0;
    const terrenosTotal = form.watch("propriedades.terrenos.total") || 0;
    const outrosImoveisTotal = form.watch("propriedades.outrosImoveis.total") || 0;

    const totalProprio = temploProrio + casaPastoralProprio + edificiosEducacionaisProprio + acampamentosProprio + terrenosProprio + outrosImoveisProprio;
    const totalAlugado = temploAlugado + casaPastoralAlugado + edificiosEducacionaisAlugado + acampamentosAlugado + terrenosAlugado + outrosImoveisAlugado;
    const totalCedido = temploCedido + casaPastoralCedido + edificiosEducacionaisCedido + acampamentosCedido + terrenosCedido + outrosImoveisCedido;
    const grandTotal = temploTotal + casaPastoralTotal + edificiosEducacionaisTotal + acampamentosTotal + terrenosTotal + outrosImoveisTotal;

    form.setValue("propriedades.totalGeral.proprio", totalProprio);
    form.setValue("propriedades.totalGeral.alugado", totalAlugado);
    form.setValue("propriedades.totalGeral.cedido", totalCedido);
    form.setValue("propriedades.totalGeral.total", grandTotal);
  }, [
    temploProrio, temploAlugado, temploCedido,
    casaPastoralProprio, casaPastoralAlugado, casaPastoralCedido,
    edificiosEducacionaisProprio, edificiosEducacionaisAlugado, edificiosEducacionaisCedido,
    acampamentosProprio, acampamentosAlugado, acampamentosCedido,
    terrenosProprio, terrenosAlugado, terrenosCedido,
    outrosImoveisProprio, outrosImoveisAlugado, outrosImoveisCedido,
    form
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 17 - Propriedades</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <PropriedadeField
          label='17.1 - Quantos "Templos" a igreja possui?'
          namePrefix="propriedades.templo"
          form={form}
        />
        <PropriedadeField
          label='17.2 - Quantas "Casas Pastorais" a igreja possui?'
          namePrefix="propriedades.casaPastoral"
          form={form}
        />
        <PropriedadeField
          label='17.3 - Quantos "Edifícios Educacionais" a igreja possui?'
          namePrefix="propriedades.edificiosEducacionais"
          form={form}
        />
        <PropriedadeField
          label='17.4 - Quantos "Acampamentos" a igreja possui?'
          namePrefix="propriedades.acampamentos"
          form={form}
        />
        <PropriedadeField
          label='17.5 - Quantos "Terrenos" a igreja possui?'
          namePrefix="propriedades.terrenos"
          form={form}
        />
        <PropriedadeField
          label='17.6 - Quantos "Outros Imóveis" a igreja possui?'
          namePrefix="propriedades.outrosImoveis"
          form={form}
        />

        <div className="space-y-3 p-4 border-2 border-primary rounded-lg bg-primary/5">
          <Label className="text-base font-semibold">Total Geral</Label>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Total Próprio</Label>
              <Input
                type="number"
                {...form.register("propriedades.totalGeral.proprio", { valueAsNumber: true })}
                readOnly
                className="bg-muted font-semibold"
              />
            </div>
            <div>
              <Label>Total Alugado</Label>
              <Input
                type="number"
                {...form.register("propriedades.totalGeral.alugado", { valueAsNumber: true })}
                readOnly
                className="bg-muted font-semibold"
              />
            </div>
            <div>
              <Label>Total Cedido</Label>
              <Input
                type="number"
                {...form.register("propriedades.totalGeral.cedido", { valueAsNumber: true })}
                readOnly
                className="bg-muted font-semibold"
              />
            </div>
            <div>
              <Label>Total Geral</Label>
              <Input
                type="number"
                {...form.register("propriedades.totalGeral.total", { valueAsNumber: true })}
                readOnly
                className="bg-muted font-semibold"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
