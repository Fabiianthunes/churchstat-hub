import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MinisteriosTabProps {
  form: UseFormReturn<any>;
}

interface MinisterioFieldProps {
  label: string;
  namePrefix: string;
  form: UseFormReturn<any>;
}

function MinisterioField({ label, namePrefix, form }: MinisterioFieldProps) {
  return (
    <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
      <Label className="text-base font-medium">{label}</Label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor={`${namePrefix}-quantos`} className="text-sm text-muted-foreground">
            Quantos?
          </Label>
          <Input
            id={`${namePrefix}-quantos`}
            type="number"
            min="0"
            {...form.register(`${namePrefix}.quantos`, { valueAsNumber: true })}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor={`${namePrefix}-pessoas`} className="text-sm text-muted-foreground">
            Quantas pessoas?
          </Label>
          <Input
            id={`${namePrefix}-pessoas`}
            type="number"
            min="0"
            {...form.register(`${namePrefix}.pessoas`, { valueAsNumber: true })}
            className="mt-1"
          />
        </div>
      </div>
    </div>
  );
}

export function MinisteriosTab({ form }: MinisteriosTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 13 - Ministérios 2025</CardTitle>
        <p className="text-sm text-blue-600 font-medium mt-2">
          Observação - incluir nos ministérios os dados de ponto Missionário e Congregação
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <MinisterioField
          label='13.1 - Possui Ministério de "Ação Social"? Quantos?'
          namePrefix="ministerios.acaoSocial"
          form={form}
        />
        <MinisterioField
          label='13.2 - Possui Ministério de "Apoio Admininstrativo"? Quantos?'
          namePrefix="ministerios.apoioAdministrativo"
          form={form}
        />
        <MinisterioField
          label='13.3 - Possui Ministério de "Expansão Missionária"? Quantos'
          namePrefix="ministerios.expansaoMissionaria"
          form={form}
        />
        <MinisterioField
          label='13.4 - Possui Ministério de "Educação Cristã"? Quantos?'
          namePrefix="ministerios.educacaoCrista"
          form={form}
        />
        <MinisterioField
          label='13.5 - Possui Ministério de "Comunicação"? Quantos?'
          namePrefix="ministerios.comunicacao"
          form={form}
        />
        <MinisterioField
          label='13.6 - Possui Ministério de "Música & Arte / Louvor"? Quantos?'
          namePrefix="ministerios.musicaArte"
          form={form}
        />
        <MinisterioField
          label='13.7 - Possui Ministério de "Ornamentação"? Quantos?'
          namePrefix="ministerios.ornamentacao"
          form={form}
        />
        <MinisterioField
          label='13.8 - Possui Ministério de "Apoio Pastoral"? Quantos?'
          namePrefix="ministerios.apoioPastoral"
          form={form}
        />
        <MinisterioField
          label='13.9 - Possui Ministério de "Intercessão"? Quantos?'
          namePrefix="ministerios.intercessao"
          form={form}
        />
        <MinisterioField
          label='13.10 - Possui "Outros" Ministérios? Quantos?'
          namePrefix="ministerios.outros"
          form={form}
        />
      </CardContent>
    </Card>
  );
}
