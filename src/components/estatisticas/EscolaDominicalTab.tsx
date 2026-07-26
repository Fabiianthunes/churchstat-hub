import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useEffect } from "react";
import { Separator } from "@/components/ui/separator";
import { NumericFieldGroup } from "./NumericFieldGroup";

interface EscolaDominicalTabProps {
  form: UseFormReturn<any>;
}

export function EscolaDominicalTab({ form }: EscolaDominicalTabProps) {
  const [possuiED, setPossuiED] = useState(false);

  // Watch all escola dominical fields to calculate totals
  const criancasHomens = form.watch("escolaDominical.criancas.homens") || 0;
  const criancasMulheres = form.watch("escolaDominical.criancas.mulheres") || 0;
  const criancasTotal = form.watch("escolaDominical.criancas.total") || 0;
  
  const juvenisHomens = form.watch("escolaDominical.juvenis.homens") || 0;
  const juvenisMulheres = form.watch("escolaDominical.juvenis.mulheres") || 0;
  const juvenisTotal = form.watch("escolaDominical.juvenis.total") || 0;
  
  const jovensHomens = form.watch("escolaDominical.jovens.homens") || 0;
  const jovensMulheres = form.watch("escolaDominical.jovens.mulheres") || 0;
  const jovensTotal = form.watch("escolaDominical.jovens.total") || 0;
  
  const adultosHomens = form.watch("escolaDominical.adultos.homens") || 0;
  const adultosMulheres = form.watch("escolaDominical.adultos.mulheres") || 0;
  const adultosTotal = form.watch("escolaDominical.adultos.total") || 0;
  
  const oficiaisHomens = form.watch("escolaDominical.oficiaisProfessores.homens") || 0;
  const oficiaisMulheres = form.watch("escolaDominical.oficiaisProfessores.mulheres") || 0;
  const oficiaisTotal = form.watch("escolaDominical.oficiaisProfessores.total") || 0;
  
  const outrosHomens = form.watch("escolaDominical.outras.homens") || 0;
  const outrosMulheres = form.watch("escolaDominical.outras.mulheres") || 0;
  const outrosTotal = form.watch("escolaDominical.outras.total") || 0;

  useEffect(() => {
    const totalHomens = 
      Number(criancasHomens) +
      Number(juvenisHomens) +
      Number(jovensHomens) +
      Number(adultosHomens) +
      Number(oficiaisHomens) +
      Number(outrosHomens);
    
    const totalMulheres = 
      Number(criancasMulheres) +
      Number(juvenisMulheres) +
      Number(jovensMulheres) +
      Number(adultosMulheres) +
      Number(oficiaisMulheres) +
      Number(outrosMulheres);
    
    const total = 
      Number(criancasTotal) +
      Number(juvenisTotal) +
      Number(jovensTotal) +
      Number(adultosTotal) +
      Number(oficiaisTotal) +
      Number(outrosTotal);
    
    form.setValue("escolaDominical.total.homens", totalHomens);
    form.setValue("escolaDominical.total.mulheres", totalMulheres);
    form.setValue("escolaDominical.total.total", total);
  }, [
    criancasHomens, criancasMulheres, criancasTotal,
    juvenisHomens, juvenisMulheres, juvenisTotal,
    jovensHomens, jovensMulheres, jovensTotal,
    adultosHomens, adultosMulheres, adultosTotal,
    oficiaisHomens, oficiaisMulheres, oficiaisTotal,
    outrosHomens, outrosMulheres, outrosTotal,
    form
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 8 - Escola Dominical</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="possuiED"
            checked={possuiED}
            onCheckedChange={(checked) => setPossuiED(checked as boolean)}
          />
          <Label htmlFor="possuiED" className="text-base font-medium cursor-pointer">
            Possui Escola Dominical?
          </Label>
        </div>

        {possuiED && (
          <>
            <Separator />
            <div className="space-y-4">
              <NumericFieldGroup
                form={form}
                label="8.1 - Quantas Crianças estão matriculados na ED?"
                namePrefix="escolaDominical.criancas"
              />

              <NumericFieldGroup
                form={form}
                label="8.2 - Quantos Juvenis estão matriculados na ED?"
                namePrefix="escolaDominical.juvenis"
              />

              <NumericFieldGroup
                form={form}
                label="8.3 - Quantos Jovens estão matriculados na ED?"
                namePrefix="escolaDominical.jovens"
              />

              <NumericFieldGroup
                form={form}
                label="8.4 - Quantos Adultos estão matriculados na ED?"
                namePrefix="escolaDominical.adultos"
              />

              <NumericFieldGroup
                form={form}
                label="8.5 - Quantos Oficiais e Professores estão matriculados na ED?"
                namePrefix="escolaDominical.oficiaisProfessores"
              />

              <NumericFieldGroup
                form={form}
                label="8.6 - Quantos estão matriculados em Outras Classes na ED?"
                namePrefix="escolaDominical.outras"
              />

              <div className="bg-primary/10 p-4 rounded-lg">
                <Label className="text-base font-medium">Total geral ED 2025</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  <div>
                    <Label className="text-sm text-muted-foreground">Homens</Label>
                    <Input
                      type="number"
                      {...form.register("escolaDominical.total.homens", { valueAsNumber: true })}
                      className="mt-1 bg-muted"
                      readOnly
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Mulheres</Label>
                    <Input
                      type="number"
                      {...form.register("escolaDominical.total.mulheres", { valueAsNumber: true })}
                      className="mt-1 bg-muted"
                      readOnly
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Total</Label>
                    <Input
                      type="number"
                      {...form.register("escolaDominical.total.total", { valueAsNumber: true })}
                      className="mt-1 bg-muted"
                      readOnly
                    />
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Seção 9 - Quantidade de ED</h3>
              
              <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                <Label htmlFor="ed-quantidade">9.1 - Quantas são as ED existentes ao final do ano de 2025? (somar Igreja+Cong.+Pto.Miss.)</Label>
                <Input
                  id="ed-quantidade"
                  type="number"
                  min="0"
                  {...form.register("escolaDominical.quantidadeED", { valueAsNumber: true })}
                />
              </div>

              <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                <Label htmlFor="ed-assistencia">9.2 - Qual a Assistência média dominical (indicar em números) dessas ED? em 2025</Label>
                <Input
                  id="ed-assistencia"
                  type="number"
                  min="0"
                  {...form.register("escolaDominical.assistenciaMedia", { valueAsNumber: true })}
                />
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
