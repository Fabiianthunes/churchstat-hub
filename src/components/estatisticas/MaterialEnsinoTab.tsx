import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MaterialEnsinoTabProps {
  form: UseFormReturn<any>;
}

export function MaterialEnsinoTab({ form }: MaterialEnsinoTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 16 - Dados referentes ao Material de Ensino da Escola Dominical em 2025</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="mat-crescer">16.1 - Quantos exemplares do "Kit Crescer Bem-Te-Vi" a Igreja possui?</Label>
          <Input
            id="mat-crescer"
            type="number"
            min="0"
            {...form.register("materialEnsino.kitCrescer", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="mat-jardim">16.2 - Quantos exemplares da "Bem-Te-Vi Jardim" a Igreja possui?</Label>
          <Input
            id="mat-jardim"
            type="number"
            min="0"
            {...form.register("materialEnsino.bemTeViJardim", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="mat-bemtevi">16.3 - Quantos exemplares da "Bem-Te-Vi" a Igreja possui?</Label>
          <Input
            id="mat-bemtevi"
            type="number"
            min="0"
            {...form.register("materialEnsino.bemTeVi", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="mat-voo">16.4 - Quantos exemplares da "Bem-Te-Vi em Vôo" a Igreja possui?</Label>
          <Input
            id="mat-voo"
            type="number"
            min="0"
            {...form.register("materialEnsino.bemTeViVoo", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="mat-flamula">16.5 - Quantos exemplares da "Flâmula Juvenil" a Igreja possui?</Label>
          <Input
            id="mat-flamula"
            type="number"
            min="0"
            {...form.register("materialEnsino.flamulaJuvenil", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="mat-cruz">16.6 - Quantos exemplares da "Cruz de Malta" a Igreja possui?</Label>
          <Input
            id="mat-cruz"
            type="number"
            min="0"
            {...form.register("materialEnsino.cruzMalta", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="mat-marcha">16.7 - Quantos exemplares de "Em Marcha" a Igreja possui?</Label>
          <Input
            id="mat-marcha"
            type="number"
            min="0"
            {...form.register("materialEnsino.emMarcha", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="mat-outros">16.8 - Quantos exemplares de "Outros" a Igreja possui?</Label>
          <Input
            id="mat-outros"
            type="number"
            min="0"
            {...form.register("materialEnsino.outros", { valueAsNumber: true })}
          />
        </div>
      </CardContent>
    </Card>
  );
}
