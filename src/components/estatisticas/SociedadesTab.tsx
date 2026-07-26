import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";

interface SociedadesTabProps {
  form: UseFormReturn<any>;
}

interface SociedadeFieldProps {
  label: string;
  namePrefix: string;
  form: UseFormReturn<any>;
}

function SociedadeField({ label, namePrefix, form }: SociedadeFieldProps) {
  const [isActive, setIsActive] = useState(false);

  return (
    <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
      <div className="flex items-center space-x-2">
        <Checkbox
          id={`${namePrefix}-check`}
          checked={isActive}
          onCheckedChange={(checked) => setIsActive(checked as boolean)}
        />
        <Label htmlFor={`${namePrefix}-check`} className="text-base font-medium cursor-pointer">
          {label}
        </Label>
      </div>

      {isActive && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <Label htmlFor={`${namePrefix}-quantidade`}>Quantidade</Label>
            <Input
              id={`${namePrefix}-quantidade`}
              type="number"
              min="0"
              {...form.register(`${namePrefix}.quantidade`, { valueAsNumber: true })}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor={`${namePrefix}-participantes`}>Participantes</Label>
            <Input
              id={`${namePrefix}-participantes`}
              type="number"
              min="0"
              {...form.register(`${namePrefix}.participantes`, { valueAsNumber: true })}
              className="mt-1"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function SociedadesTab({ form }: SociedadesTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 7 - Sociedades e Ministérios</CardTitle>
        <p className="text-sm text-muted-foreground mt-2">
          Marque as sociedades/ministérios existentes para preencher os campos
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <SociedadeField
          label="7.1 - Há Deptos. do Trabalho c/ Crianças? Quantos são?"
          namePrefix="sociedades.criancas"
          form={form}
        />

        <SociedadeField
          label="7.2 - Há Sociedade de Juvenis? Quantas são?"
          namePrefix="sociedades.juvenis"
          form={form}
        />

        <SociedadeField
          label="7.2a - Há Ministérios de Juvenis? Quantos são?"
          namePrefix="sociedades.ministerioJuvenis"
          form={form}
        />

        <SociedadeField
          label="7.3 - Há Sociedade de Jovens? Quantas são?"
          namePrefix="sociedades.jovens"
          form={form}
        />

        <SociedadeField
          label="7.3a - Há  Ministério de Jovens? Quantos são?"
          namePrefix="sociedades.ministerioJovens"
          form={form}
        />

        <SociedadeField
          label="7.4 - Há Sociedade de Mulheres? Quantas são?"
          namePrefix="sociedades.mulheres"
          form={form}
        />

        <SociedadeField
          label="7.4a - Há Ministério de Mulheres? Quantos são?"
          namePrefix="sociedades.ministerioMulheres"
          form={form}
        />

        <SociedadeField
          label="7.5 - Há Sociedade de Homens? Quatas são?"
          namePrefix="sociedades.homens"
          form={form}
        />

        <SociedadeField
          label="7.5a - Há Ministério de Homens? Quantos são?"
          namePrefix="sociedades.ministerioHomens"
          form={form}
        />

        <SociedadeField
          label="7.6 - Há Sociedade de Jovens/Juvenis (Mocidade)? Quantas são?"
          namePrefix="sociedades.mocidade"
          form={form}
        />

        <SociedadeField
          label="7.6a - Há Ministério de Jovens/Juvenis (Mocidade)? Quantos são?"
          namePrefix="sociedades.ministerioMocidade"
          form={form}
        />

        <SociedadeField
          label="7.7 - Há Sociedade Mista -Homens/Mulheres? Quantas são?"
          namePrefix="sociedades.mista"
          form={form}
        />

        <SociedadeField
          label="7.7a - Há Ministério Misto -Homens/Mulheres? Quantos são?"
          namePrefix="sociedades.ministerioMisto"
          form={form}
        />
      </CardContent>
    </Card>
  );
}
