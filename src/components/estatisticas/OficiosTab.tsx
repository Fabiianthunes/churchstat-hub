import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { NumericFieldGroup } from "./NumericFieldGroup";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface OficiosTabProps {
  form: UseFormReturn<any>;
}

export function OficiosTab({ form }: OficiosTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 6 - Ofícios Religiosos</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <NumericFieldGroup form={form} label="6.1- Quantos Batismos Infantis foram realizados durante 2025?" namePrefix="oficios.batismos" />

        <NumericFieldGroup
          form={form}
          label="6.2 - Quantos Ofícios Fúnebres foram realizados em 2025?"
          namePrefix="oficios.funebres"
        />

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label className="text-base font-medium">6.3 - Quantos Ofícios Matrimoniais foram realizados em 2025?</Label>
          <Input
            type="number"
            min="0"
            {...form.register("oficios.matrimoniais", { valueAsNumber: true })}
            className="max-w-xs"
          />
        </div>
      </CardContent>
    </Card>
  );
}
