import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PublicacoesTabProps {
  form: UseFormReturn<any>;
}

export function PublicacoesTab({ form }: PublicacoesTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 15 - Publicações</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="pub-voz">15.1 - Quantas assinaturas a Igreja possui da "Voz Missionária"?</Label>
          <Input
            id="pub-voz"
            type="number"
            min="0"
            {...form.register("publicacoes.vozMissionaria", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="pub-cenaculo">15.2 - Quantas assinaturas a Igreja possui do "No Cenáculo"?</Label>
          <Input
            id="pub-cenaculo"
            type="number"
            min="0"
            {...form.register("publicacoes.noCenaculo", { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <Label htmlFor="pub-outras">15.5 - Quantos exemplares a igreja possui de "outras Publicações"?</Label>
          <Input
            id="pub-outras"
            type="number"
            min="0"
            {...form.register("publicacoes.outras", { valueAsNumber: true })}
          />
        </div>
      </CardContent>
    </Card>
  );
}
