import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { NumericFieldGroup } from "./NumericFieldGroup";

interface MinisterioLeigoTabProps {
  form: UseFormReturn<any>;
}

export function MinisterioLeigoTab({ form }: MinisterioLeigoTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 4 - Ministério Leigo</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <NumericFieldGroup
          form={form}
          label="4.1 - Quantos/as Evangelistas consagrados/as em 2025?"
          namePrefix="ministerioLeigo.evangelistas2025"
        />

        <NumericFieldGroup
          form={form}
          label="4.2 - Quantos/as Evangelistas consagrados/as nos anos anteriores?"
          namePrefix="ministerioLeigo.evangelistasAnteriores"
        />

        <NumericFieldGroup
          form={form}
          label="4.3 - Quantos/as Pastores/as Acadêmicos/as Nomeados/as participaram do trabalho local em 2025?"
          namePrefix="ministerioLeigo.pastoresAcademicos"
        />

        <NumericFieldGroup
          form={form}
          label="4.4 - Quantos/as Estudantes de Teologia do 1º ao 3º Ano participaram do trabalho local em 2025?"
          namePrefix="ministerioLeigo.estudantesTeologia"
        />

        <NumericFieldGroup
          form={form}
          label="4.5 - Quantos/as Missionários/as Designados/as nomeados/as em 2025 atuaram na igreja local?"
          namePrefix="ministerioLeigo.missionarios"
        />
      </CardContent>
    </Card>
  );
}
