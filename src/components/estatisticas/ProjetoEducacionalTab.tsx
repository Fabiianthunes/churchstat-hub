import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect } from "react";

interface ProjetoEducacionalTabProps {
  form: UseFormReturn<any>;
}

interface ProjetoFieldProps {
  label: string;
  form: UseFormReturn<any>;
  namePrefix: string;
}

function ProjetoField({ label, form, namePrefix }: ProjetoFieldProps) {
  return (
    <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
      <Label className="text-base font-medium">{label}</Label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Quantos?</Label>
          <Input
            type="number"
            min="0"
            {...form.register(`${namePrefix}.quantidade`, { valueAsNumber: true })}
          />
        </div>
        <div>
          <Label>Quantas Pessoas?</Label>
          <Input
            type="number"
            min="0"
            {...form.register(`${namePrefix}.pessoas`, { valueAsNumber: true })}
          />
        </div>
      </div>
    </div>
  );
}

export function ProjetoEducacionalTab({ form }: ProjetoEducacionalTabProps) {
  // Watch all fields for calculation
  const palestrasQtd = form.watch("projetoEducacional.palestras.quantidade") || 0;
  const palestrasPessoas = form.watch("projetoEducacional.palestras.pessoas") || 0;
  
  const cursosQtd = form.watch("projetoEducacional.cursos.quantidade") || 0;
  const cursosPessoas = form.watch("projetoEducacional.cursos.pessoas") || 0;
  
  const lideresQtd = form.watch("projetoEducacional.lideres.quantidade") || 0;
  const lideresPessoas = form.watch("projetoEducacional.lideres.pessoas") || 0;
  
  const acampamentosQtd = form.watch("projetoEducacional.acampamentos.quantidade") || 0;
  const acampamentosPessoas = form.watch("projetoEducacional.acampamentos.pessoas") || 0;
  
  const outrosQtd = form.watch("projetoEducacional.outros.quantidade") || 0;
  const outrosPessoas = form.watch("projetoEducacional.outros.pessoas") || 0;

  // Calculate totals
  useEffect(() => {
    const totalQtd = palestrasQtd + cursosQtd + lideresQtd + acampamentosQtd + outrosQtd;
    const totalPessoas = palestrasPessoas + cursosPessoas + lideresPessoas + acampamentosPessoas + outrosPessoas;

    form.setValue("projetoEducacional.total.quantidade", totalQtd);
    form.setValue("projetoEducacional.total.pessoas", totalPessoas);
  }, [palestrasQtd, palestrasPessoas, cursosQtd, cursosPessoas, lideresQtd, lideresPessoas, acampamentosQtd, acampamentosPessoas, outrosQtd, outrosPessoas, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 12 - Ensino – Projetos da Igreja Local em 2025</CardTitle>
        <p className="text-sm text-muted-foreground">
          Projeto Social representado pelo Ministério Local de Ensino / Educação Cristã
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ProjetoField
          label='12.1 - Foram feitas "Palestras Motivacionais ou Educativas"? Quantas?'
          namePrefix="projetoEducacional.palestras"
          form={form}
        />

        <ProjetoField
          label='12.2 - Foram feitos "Cursos de Preparação de Professores para Escola Dominical"? Quantos?'
          namePrefix="projetoEducacional.cursos"
          form={form}
        />

        <ProjetoField
          label='12.3 - Foi feito "Curso de Formação de Líderes"? Quantos?'
          namePrefix="projetoEducacional.lideres"
          form={form}
        />

        <ProjetoField
          label='12.4 - Foram feitos "Acampamentos e Retiros" durante o ano? Quantos?'
          namePrefix="projetoEducacional.acampamentos"
          form={form}
        />

        <ProjetoField
          label='12.5 - Foram formados "Outros Projetos" durante o ano? Quantos?'
          namePrefix="projetoEducacional.outros"
          form={form}
        />

        <div className="space-y-3 p-4 border-2 border-primary rounded-lg bg-primary/5">
          <Label className="text-base font-semibold">Total Área de Atuação nº 12 – Projeto Educacional</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Total Quantidade</Label>
              <Input
                type="number"
                {...form.register("projetoEducacional.total.quantidade", { valueAsNumber: true })}
                readOnly
                className="bg-muted font-semibold"
              />
            </div>
            <div>
              <Label>Total Pessoas</Label>
              <Input
                type="number"
                {...form.register("projetoEducacional.total.pessoas", { valueAsNumber: true })}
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
