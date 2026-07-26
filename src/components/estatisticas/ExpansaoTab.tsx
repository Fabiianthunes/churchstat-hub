import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ExpansaoTabProps {
  form: UseFormReturn<any>;
}

export function ExpansaoTab({ form }: ExpansaoTabProps) {
  const ano = form.watch("ano") || new Date().getFullYear();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 14 - Expansão Missionária</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="expansao-pontos">14.1 - Com quantos Pontos Missionários a Igreja Local terminou {ano}?</Label>
          <Input
            id="expansao-pontos"
            type="number"
            min="0"
            {...form.register("expansao.pontosMissionarios", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="expansao-grupos">14.2 - Quantos Grupos (discipulado, células, pequenos grupos, de comunhão etc) foram formados na igreja em {ano}?</Label>
          <Input
            id="expansao-grupos"
            type="number"
            min="0"
            {...form.register("expansao.gruposEstudoBiblico", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="expansao-pessoas-grupos">14.2a - Quantas Pessoas participaram dos Grupos durante {ano}?</Label>
          <Input
            id="expansao-pessoas-grupos"
            type="number"
            min="0"
            {...form.register("expansao.pessoasGrupos", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="expansao-congregacoes">14.3 - Com quantas Congregações a Igreja Local terminou {ano}?</Label>
          <Input
            id="expansao-congregacoes"
            type="number"
            min="0"
            {...form.register("expansao.congregacoes", { valueAsNumber: true })}
          />
        </div>
      </CardContent>
    </Card>
  );
}
