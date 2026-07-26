import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UseFormReturn } from "react-hook-form";
import { NumericFieldGroup } from "./NumericFieldGroup";
import { useEffect } from "react";

interface NaoProfessosTabProps {
  form: UseFormReturn<any>;
}

export function NaoProfessosTab({ form }: NaoProfessosTabProps) {
  const criancasHomens = form.watch("naoProfessos.criancas.homens") || 0;
  const criancasMulheres = form.watch("naoProfessos.criancas.mulheres") || 0;
  const criancasTotal = form.watch("naoProfessos.criancas.total") || 0;
  
  const juvenisAdultosHomens = form.watch("naoProfessos.juvenisAdultos.homens") || 0;
  const juvenisAdultosMulheres = form.watch("naoProfessos.juvenisAdultos.mulheres") || 0;
  const juvenisAdultosTotal = form.watch("naoProfessos.juvenisAdultos.total") || 0;

  useEffect(() => {
    const totalHomens = (Number(criancasHomens) || 0) + (Number(juvenisAdultosHomens) || 0);
    const totalMulheres = (Number(criancasMulheres) || 0) + (Number(juvenisAdultosMulheres) || 0);
    const totalGeral = (Number(criancasTotal) || 0) + (Number(juvenisAdultosTotal) || 0);
    
    form.setValue("naoProfessos.total.homens", totalHomens);
    form.setValue("naoProfessos.total.mulheres", totalMulheres);
    form.setValue("naoProfessos.total.total", totalGeral);
  }, [criancasHomens, criancasMulheres, criancasTotal, juvenisAdultosHomens, juvenisAdultosMulheres, juvenisAdultosTotal, form]);

  const totalHomens = form.watch("naoProfessos.total.homens") || 0;
  const totalMulheres = form.watch("naoProfessos.total.mulheres") || 0;
  const totalTotal = form.watch("naoProfessos.total.total") || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 5 - Metodistas não professos</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <NumericFieldGroup
          form={form}
          label="5.1- Quantas são as Crianças não professas em 2025 (até 11 anos)"
          namePrefix="naoProfessos.criancas"
        />

        <NumericFieldGroup
          form={form}
          label="5.2 - Quantos Juvenis, jovens e adultos (HOMENS) não professos em 2025 ( a partir de 12 anos)"
          namePrefix="naoProfessos.juvenisAdultos"
        />

        <div className="bg-primary/10 p-4 rounded-lg mt-6">
          <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
            <Label className="text-base font-medium">TOTAL de Metodistas não Professos em 2025</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground">Homens</Label>
                <Input type="number" value={totalHomens} className="mt-1 bg-muted" readOnly />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Mulheres</Label>
                <Input type="number" value={totalMulheres} className="mt-1 bg-muted" readOnly />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Total</Label>
                <Input type="number" value={totalTotal} className="mt-1 bg-muted" readOnly />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
