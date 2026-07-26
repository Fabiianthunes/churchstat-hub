import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useEffect } from "react";

interface ProjetosSociaisTabProps {
  form: UseFormReturn<any>;
}

interface ServicoFieldProps {
  label: string;
  namePrefix: string;
  form: UseFormReturn<any>;
  itemNumber: string;
}

function ServicoField({ label, namePrefix, form, itemNumber }: ServicoFieldProps) {
  return (
    <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
      <Label className="text-base font-medium">{itemNumber} - {label}</Label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor={`${namePrefix}-quantidade`} className="text-sm text-muted-foreground">
            Quantos serviços/projetos?
          </Label>
          <Input
            id={`${namePrefix}-quantidade`}
            type="number"
            min="0"
            {...form.register(`${namePrefix}.quantidade`, { valueAsNumber: true })}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor={`${namePrefix}-pessoas`} className="text-sm text-muted-foreground">
            Quantas pessoas atendidas?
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

export function ProjetosSociaisTab({ form }: ProjetosSociaisTabProps) {
  // Calcular totais da Área 01 - Assistência Social
  const acolhimentoIdosa_qtd = form.watch("projetosSociais.acolhimentoIdosa.quantidade") || 0;
  const acolhimentoIdosa_pessoas = form.watch("projetosSociais.acolhimentoIdosa.pessoas") || 0;
  const protecaoFamilia_qtd = form.watch("projetosSociais.protecaoFamilia.quantidade") || 0;
  const protecaoFamilia_pessoas = form.watch("projetosSociais.protecaoFamilia.pessoas") || 0;
  const situacaoRua_qtd = form.watch("projetosSociais.situacaoRua.quantidade") || 0;
  const situacaoRua_pessoas = form.watch("projetosSociais.situacaoRua.pessoas") || 0;
  const cestasBasicas_qtd = form.watch("projetosSociais.cestasBasicas.quantidade") || 0;
  const cestasBasicas_pessoas = form.watch("projetosSociais.cestasBasicas.pessoas") || 0;
  const apoioCrianca_qtd = form.watch("projetosSociais.apoioCrianca.quantidade") || 0;
  const apoioCrianca_pessoas = form.watch("projetosSociais.apoioCrianca.pessoas") || 0;
  const sombraAgua_qtd = form.watch("projetosSociais.sombraAgua.quantidade") || 0;
  const sombraAgua_pessoas = form.watch("projetosSociais.sombraAgua.pessoas") || 0;
  const outrosAssistencia_qtd = form.watch("projetosSociais.outrosAssistencia.quantidade") || 0;
  const outrosAssistencia_pessoas = form.watch("projetosSociais.outrosAssistencia.pessoas") || 0;

  // Calcular totais da Área 02 - Educação
  const reforcoEscolar_qtd = form.watch("projetosSociais.reforcoEscolar.quantidade") || 0;
  const reforcoEscolar_pessoas = form.watch("projetosSociais.reforcoEscolar.pessoas") || 0;
  const alfabetizacao_qtd = form.watch("projetosSociais.alfabetizacao.quantidade") || 0;
  const alfabetizacao_pessoas = form.watch("projetosSociais.alfabetizacao.pessoas") || 0;
  const artesanato_qtd = form.watch("projetosSociais.artesanato.quantidade") || 0;
  const artesanato_pessoas = form.watch("projetosSociais.artesanato.pessoas") || 0;
  const outrosEducacao_qtd = form.watch("projetosSociais.outrosEducacao.quantidade") || 0;
  const outrosEducacao_pessoas = form.watch("projetosSociais.outrosEducacao.pessoas") || 0;

  // Calcular totais da Área 03 - Saúde
  const dependenciaQuimica_qtd = form.watch("projetosSociais.dependenciaQuimica.quantidade") || 0;
  const dependenciaQuimica_pessoas = form.watch("projetosSociais.dependenciaQuimica.pessoas") || 0;
  const dependenciaFamilia_qtd = form.watch("projetosSociais.dependenciaFamilia.quantidade") || 0;
  const dependenciaFamilia_pessoas = form.watch("projetosSociais.dependenciaFamilia.pessoas") || 0;
  const outrosSaude_qtd = form.watch("projetosSociais.outrosSaude.quantidade") || 0;
  const outrosSaude_pessoas = form.watch("projetosSociais.outrosSaude.pessoas") || 0;

  useEffect(() => {
    // Total Área 01
    const totalAssistencia_qtd = acolhimentoIdosa_qtd + protecaoFamilia_qtd + situacaoRua_qtd + cestasBasicas_qtd + apoioCrianca_qtd + sombraAgua_qtd + outrosAssistencia_qtd;
    const totalAssistencia_pessoas = acolhimentoIdosa_pessoas + protecaoFamilia_pessoas + situacaoRua_pessoas + cestasBasicas_pessoas + apoioCrianca_pessoas + sombraAgua_pessoas + outrosAssistencia_pessoas;
    
    form.setValue("projetosSociais.totalAssistencia.quantidade", totalAssistencia_qtd);
    form.setValue("projetosSociais.totalAssistencia.pessoas", totalAssistencia_pessoas);
  }, [acolhimentoIdosa_qtd, acolhimentoIdosa_pessoas, protecaoFamilia_qtd, protecaoFamilia_pessoas, situacaoRua_qtd, situacaoRua_pessoas, cestasBasicas_qtd, cestasBasicas_pessoas, apoioCrianca_qtd, apoioCrianca_pessoas, sombraAgua_qtd, sombraAgua_pessoas, outrosAssistencia_qtd, outrosAssistencia_pessoas, form]);

  useEffect(() => {
    // Total Área 02
    const totalEducacao_qtd = reforcoEscolar_qtd + alfabetizacao_qtd + artesanato_qtd + outrosEducacao_qtd;
    const totalEducacao_pessoas = reforcoEscolar_pessoas + alfabetizacao_pessoas + artesanato_pessoas + outrosEducacao_pessoas;
    
    form.setValue("projetosSociais.totalEducacao.quantidade", totalEducacao_qtd);
    form.setValue("projetosSociais.totalEducacao.pessoas", totalEducacao_pessoas);
  }, [reforcoEscolar_qtd, reforcoEscolar_pessoas, alfabetizacao_qtd, alfabetizacao_pessoas, artesanato_qtd, artesanato_pessoas, outrosEducacao_qtd, outrosEducacao_pessoas, form]);

  useEffect(() => {
    // Total Área 03
    const totalSaude_qtd = dependenciaQuimica_qtd + dependenciaFamilia_qtd + outrosSaude_qtd;
    const totalSaude_pessoas = dependenciaQuimica_pessoas + dependenciaFamilia_pessoas + outrosSaude_pessoas;
    
    form.setValue("projetosSociais.totalSaude.quantidade", totalSaude_qtd);
    form.setValue("projetosSociais.totalSaude.pessoas", totalSaude_pessoas);
  }, [dependenciaQuimica_qtd, dependenciaQuimica_pessoas, dependenciaFamilia_qtd, dependenciaFamilia_pessoas, outrosSaude_qtd, outrosSaude_pessoas, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 11 - Ação Social – Projetos Sociais da Igreja Local em 2025</CardTitle>
        <p className="text-sm text-muted-foreground">Projeto Social representado pelo Ministério Local de Ação Social</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Área de Atuação nº 01 – Assistência Social */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Área de Atuação nº 01 – Assistência Social</h3>
          <div className="space-y-4">
            <ServicoField
              label='Tem serviços de "Acolhimento à Pessoa Idosa"? Quantos?'
              namePrefix="projetosSociais.acolhimentoIdosa"
              form={form}
              itemNumber="11.1"
            />
            <ServicoField
              label='Tem serviço de "Proteção e Atendimento Especializado à Família e Indivíduos"? Quantos?'
              namePrefix="projetosSociais.protecaoFamilia"
              form={form}
              itemNumber="11.2"
            />
            <ServicoField
              label='Tem serviço de "Pessoas em situação de Rua"? Quantos?'
              namePrefix="projetosSociais.situacaoRua"
              form={form}
              itemNumber="11.3"
            />
            <ServicoField
              label='Tem serviços de "Cestas Básicas"? Quantas foram distribuídas?'
              namePrefix="projetosSociais.cestasBasicas"
              form={form}
              itemNumber="11.4"
            />
            <ServicoField
              label='Tem serviço de "Apoio à Criança e ao Adolescente"? Quantos?'
              namePrefix="projetosSociais.apoioCrianca"
              form={form}
              itemNumber="11.5"
            />
            <ServicoField
              label='Tem "Projeto Sombra e Água Fresca"? Quantos?'
              namePrefix="projetosSociais.sombraAgua"
              form={form}
              itemNumber="11.6"
            />
            <ServicoField
              label='Tem "Outros" serviços ligados a Ação Social? Quantos?'
              namePrefix="projetosSociais.outrosAssistencia"
              form={form}
              itemNumber="11.7"
            />
            
            {/* Total Área 01 */}
            <div className="space-y-3 p-4 border rounded-lg bg-primary/10">
              <Label className="text-base font-semibold">Total Área de Atuação nº 01 – Assistência Social</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Total Quantidade</Label>
                  <Input
                    type="number"
                    {...form.register("projetosSociais.totalAssistencia.quantidade", { valueAsNumber: true })}
                    readOnly
                    className="bg-muted"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Total Pessoas</Label>
                  <Input
                    type="number"
                    {...form.register("projetosSociais.totalAssistencia.pessoas", { valueAsNumber: true })}
                    readOnly
                    className="bg-muted"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Área de Atuação nº 02 – Educação */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Área de Atuação nº 02 – Educação</h3>
          <div className="space-y-4">
            <ServicoField
              label='Tem serviço de "Reforço escolar"? Quantos?'
              namePrefix="projetosSociais.reforcoEscolar"
              form={form}
              itemNumber="11.8"
            />
            <ServicoField
              label='Tem serviço de "Alfabetização"? Quantos?'
              namePrefix="projetosSociais.alfabetizacao"
              form={form}
              itemNumber="11.9"
            />
            <ServicoField
              label='Tem cursos de "Artesanato, Pintura, Corte e Costura"? Quantos?'
              namePrefix="projetosSociais.artesanato"
              form={form}
              itemNumber="11.10"
            />
            <ServicoField
              label='Tem "Outros" serviços ligados a Educação? Quantos?'
              namePrefix="projetosSociais.outrosEducacao"
              form={form}
              itemNumber="11.11"
            />
            
            {/* Total Área 02 */}
            <div className="space-y-3 p-4 border rounded-lg bg-primary/10">
              <Label className="text-base font-semibold">Total Área de Atuação nº 02 – Educação</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Total Quantidade</Label>
                  <Input
                    type="number"
                    {...form.register("projetosSociais.totalEducacao.quantidade", { valueAsNumber: true })}
                    readOnly
                    className="bg-muted"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Total Pessoas</Label>
                  <Input
                    type="number"
                    {...form.register("projetosSociais.totalEducacao.pessoas", { valueAsNumber: true })}
                    readOnly
                    className="bg-muted"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Área de Atuação nº 03 – Saúde */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Área de Atuação nº 03 – Saúde</h3>
          <div className="space-y-4">
            <ServicoField
              label='Tem serviço de "Dependência Química"? Quantos?'
              namePrefix="projetosSociais.dependenciaQuimica"
              form={form}
              itemNumber="11.12"
            />
            <ServicoField
              label='Tem serviço de "Dependência Química / Suporte para Familiares"? Quantos?'
              namePrefix="projetosSociais.dependenciaFamilia"
              form={form}
              itemNumber="11.13"
            />
            <ServicoField
              label='Tem "Outros" serviços ligados a Saúde? Quantos?'
              namePrefix="projetosSociais.outrosSaude"
              form={form}
              itemNumber="11.14"
            />
            
            {/* Total Área 03 */}
            <div className="space-y-3 p-4 border rounded-lg bg-primary/10">
              <Label className="text-base font-semibold">Total Área de Atuação nº 03 – Saúde</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Total Quantidade</Label>
                  <Input
                    type="number"
                    {...form.register("projetosSociais.totalSaude.quantidade", { valueAsNumber: true })}
                    readOnly
                    className="bg-muted"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Total Pessoas</Label>
                  <Input
                    type="number"
                    {...form.register("projetosSociais.totalSaude.pessoas", { valueAsNumber: true })}
                    readOnly
                    className="bg-muted"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
