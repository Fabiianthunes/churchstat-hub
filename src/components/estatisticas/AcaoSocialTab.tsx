import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect, useState } from "react";

interface AcaoSocialTabProps {
  form: UseFormReturn<any>;
}

interface ServicoFieldProps {
  label: string;
  namePrefix: string;
  form: UseFormReturn<any>;
  itemNumber: string;
  disabled?: boolean;
}

function ServicoField({ label, namePrefix, form, itemNumber, disabled = false }: ServicoFieldProps) {
  return (
    <div className={`space-y-3 p-4 border rounded-lg ${disabled ? 'bg-muted/50 opacity-60' : 'bg-muted/30'}`}>
      <Label className="text-base font-medium">{itemNumber} - {label}</Label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor={`${namePrefix}-quantidade`} className="text-sm text-muted-foreground">
            Quantos projetos/serviços?
          </Label>
          <Input
            id={`${namePrefix}-quantidade`}
            type="number"
            min="0"
            disabled={disabled}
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
            disabled={disabled}
            {...form.register(`${namePrefix}.pessoas`, { valueAsNumber: true })}
            className="mt-1"
          />
        </div>
      </div>
    </div>
  );
}

export function AcaoSocialTab({ form }: AcaoSocialTabProps) {
  const [possuiAMAS, setPossuiAMAS] = useState(false);

  // Calcular totais da Área 01 - Ação Social
  const paif_qtd = form.watch("acaoSocial.paif.quantidade") || 0;
  const paif_pessoas = form.watch("acaoSocial.paif.pessoas") || 0;
  const paefi_qtd = form.watch("acaoSocial.paefi.quantidade") || 0;
  const paefi_pessoas = form.watch("acaoSocial.paefi.pessoas") || 0;
  const situacaoRua_qtd = form.watch("acaoSocial.situacaoRua.quantidade") || 0;
  const situacaoRua_pessoas = form.watch("acaoSocial.situacaoRua.pessoas") || 0;
  const mercadoTrabalho_qtd = form.watch("acaoSocial.mercadoTrabalho.quantidade") || 0;
  const mercadoTrabalho_pessoas = form.watch("acaoSocial.mercadoTrabalho.pessoas") || 0;
  const criancaAdolescente_qtd = form.watch("acaoSocial.criancaAdolescente.quantidade") || 0;
  const criancaAdolescente_pessoas = form.watch("acaoSocial.criancaAdolescente.pessoas") || 0;
  const outrosAcaoSocial_qtd = form.watch("acaoSocial.outrosAcaoSocial.quantidade") || 0;
  const outrosAcaoSocial_pessoas = form.watch("acaoSocial.outrosAcaoSocial.pessoas") || 0;

  // Calcular totais da Área 02 - Educação
  const creche_qtd = form.watch("acaoSocial.creche.quantidade") || 0;
  const creche_pessoas = form.watch("acaoSocial.creche.pessoas") || 0;
  const reforcoEscolar_qtd = form.watch("acaoSocial.reforcoEscolar.quantidade") || 0;
  const reforcoEscolar_pessoas = form.watch("acaoSocial.reforcoEscolar.pessoas") || 0;
  const alfabetizacao_qtd = form.watch("acaoSocial.alfabetizacao.quantidade") || 0;
  const alfabetizacao_pessoas = form.watch("acaoSocial.alfabetizacao.pessoas") || 0;
  const educacaoInfantil_qtd = form.watch("acaoSocial.educacaoInfantil.quantidade") || 0;
  const educacaoInfantil_pessoas = form.watch("acaoSocial.educacaoInfantil.pessoas") || 0;
  const ensinoFundamental_qtd = form.watch("acaoSocial.ensinoFundamental.quantidade") || 0;
  const ensinoFundamental_pessoas = form.watch("acaoSocial.ensinoFundamental.pessoas") || 0;
  const ensinoProfissionalizante_qtd = form.watch("acaoSocial.ensinoProfissionalizante.quantidade") || 0;
  const ensinoProfissionalizante_pessoas = form.watch("acaoSocial.ensinoProfissionalizante.pessoas") || 0;
  const outrosEducacao_qtd = form.watch("acaoSocial.outrosEducacao.quantidade") || 0;
  const outrosEducacao_pessoas = form.watch("acaoSocial.outrosEducacao.pessoas") || 0;

  // Calcular totais da Área 03 - Saúde
  const atendimentoAmbulatorial_qtd = form.watch("acaoSocial.atendimentoAmbulatorial.quantidade") || 0;
  const atendimentoAmbulatorial_pessoas = form.watch("acaoSocial.atendimentoAmbulatorial.pessoas") || 0;
  const dependenciaQuimica_qtd = form.watch("acaoSocial.dependenciaQuimica.quantidade") || 0;
  const dependenciaQuimica_pessoas = form.watch("acaoSocial.dependenciaQuimica.pessoas") || 0;
  const dependenciaQuimicaFamilia_qtd = form.watch("acaoSocial.dependenciaQuimicaFamilia.quantidade") || 0;
  const dependenciaQuimicaFamilia_pessoas = form.watch("acaoSocial.dependenciaQuimicaFamilia.pessoas") || 0;
  const outrosSaude_qtd = form.watch("acaoSocial.outrosSaude.quantidade") || 0;
  const outrosSaude_pessoas = form.watch("acaoSocial.outrosSaude.pessoas") || 0;

  useEffect(() => {
    // Total Área 01
    const totalAcaoSocial_qtd = paif_qtd + paefi_qtd + situacaoRua_qtd + mercadoTrabalho_qtd + criancaAdolescente_qtd + outrosAcaoSocial_qtd;
    const totalAcaoSocial_pessoas = paif_pessoas + paefi_pessoas + situacaoRua_pessoas + mercadoTrabalho_pessoas + criancaAdolescente_pessoas + outrosAcaoSocial_pessoas;
    
    form.setValue("acaoSocial.totalAcaoSocial.quantidade", totalAcaoSocial_qtd);
    form.setValue("acaoSocial.totalAcaoSocial.pessoas", totalAcaoSocial_pessoas);
  }, [paif_qtd, paif_pessoas, paefi_qtd, paefi_pessoas, situacaoRua_qtd, situacaoRua_pessoas, mercadoTrabalho_qtd, mercadoTrabalho_pessoas, criancaAdolescente_qtd, criancaAdolescente_pessoas, outrosAcaoSocial_qtd, outrosAcaoSocial_pessoas, form]);

  useEffect(() => {
    // Total Área 02
    const totalEducacao_qtd = creche_qtd + reforcoEscolar_qtd + alfabetizacao_qtd + educacaoInfantil_qtd + ensinoFundamental_qtd + ensinoProfissionalizante_qtd + outrosEducacao_qtd;
    const totalEducacao_pessoas = creche_pessoas + reforcoEscolar_pessoas + alfabetizacao_pessoas + educacaoInfantil_pessoas + ensinoFundamental_pessoas + ensinoProfissionalizante_pessoas + outrosEducacao_pessoas;
    
    form.setValue("acaoSocial.totalEducacao.quantidade", totalEducacao_qtd);
    form.setValue("acaoSocial.totalEducacao.pessoas", totalEducacao_pessoas);
  }, [creche_qtd, creche_pessoas, reforcoEscolar_qtd, reforcoEscolar_pessoas, alfabetizacao_qtd, alfabetizacao_pessoas, educacaoInfantil_qtd, educacaoInfantil_pessoas, ensinoFundamental_qtd, ensinoFundamental_pessoas, ensinoProfissionalizante_qtd, ensinoProfissionalizante_pessoas, outrosEducacao_qtd, outrosEducacao_pessoas, form]);

  useEffect(() => {
    // Total Área 03
    const totalSaude_qtd = atendimentoAmbulatorial_qtd + dependenciaQuimica_qtd + dependenciaQuimicaFamilia_qtd + outrosSaude_qtd;
    const totalSaude_pessoas = atendimentoAmbulatorial_pessoas + dependenciaQuimica_pessoas + dependenciaQuimicaFamilia_pessoas + outrosSaude_pessoas;
    
    form.setValue("acaoSocial.totalSaude.quantidade", totalSaude_qtd);
    form.setValue("acaoSocial.totalSaude.pessoas", totalSaude_pessoas);
  }, [atendimentoAmbulatorial_qtd, atendimentoAmbulatorial_pessoas, dependenciaQuimica_qtd, dependenciaQuimica_pessoas, dependenciaQuimicaFamilia_qtd, dependenciaQuimicaFamilia_pessoas, outrosSaude_qtd, outrosSaude_pessoas, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Seção 10 - Ação Social (AMAS)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* AMAS Checkbox e CNPJ */}
        <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="possuiAMAS"
              checked={possuiAMAS}
              onCheckedChange={(checked) => setPossuiAMAS(checked as boolean)}
            />
            <Label htmlFor="possuiAMAS" className="text-base font-medium">
              A Igreja Local possui AMAS - Assoc.Met.Ação Social
            </Label>
          </div>
          {possuiAMAS && (
            <div>
              <Label htmlFor="cnpjAMAS">Digite o nº do CNPJ:</Label>
              <Input
                id="cnpjAMAS"
                type="text"
                placeholder="00.000.000/0000-00"
                {...form.register("acaoSocial.cnpjAMAS")}
                className="mt-1"
              />
            </div>
          )}
          {!possuiAMAS && (
            <p className="text-sm text-muted-foreground italic">
              Marque a opção acima para habilitar o preenchimento dos campos desta seção.
            </p>
          )}
        </div>

        <Separator />

        {/* Área de Atuação nº 01 – Ação Social */}
        <div className={!possuiAMAS ? 'opacity-60' : ''}>
          <h3 className="text-lg font-semibold mb-4">Área de Atuação nº 01 – Ação Social</h3>
          <div className="space-y-4">
            <ServicoField
              label='Quantos são os Projetos de serviço "Proteção e Atendimento Integral à Família (PAIF)"?'
              namePrefix="acaoSocial.paif"
              form={form}
              itemNumber="10.1"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Quantos são os Projetos de serviço "Proteção e Atendimento Especializado à Família e Indivíduos"?'
              namePrefix="acaoSocial.paefi"
              form={form}
              itemNumber="10.2"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Quantos são os Projetos de serviço de "Pessoas em situação de Rua"?'
              namePrefix="acaoSocial.situacaoRua"
              form={form}
              itemNumber="10.3"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Quantos são os Projetos de serviço "Promoção da Integração ao Mercado de Trabalho"?'
              namePrefix="acaoSocial.mercadoTrabalho"
              form={form}
              itemNumber="10.4"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Quantos são os Projetos de serviço "Apoio à Criança e ao Adolescente"?'
              namePrefix="acaoSocial.criancaAdolescente"
              form={form}
              itemNumber="10.5"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Quantos são os Projetos de serviço "Outros" serviços ligados a Ação Social?'
              namePrefix="acaoSocial.outrosAcaoSocial"
              form={form}
              itemNumber="10.6"
              disabled={!possuiAMAS}
            />
            
            {/* Total Área 01 */}
            <div className={`space-y-3 p-4 border rounded-lg ${!possuiAMAS ? 'bg-muted/50' : 'bg-primary/10'}`}>
              <Label className="text-base font-semibold">Total Área de Atuação nº 01 – Ação Social</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Total Quantidade</Label>
                  <Input
                    type="number"
                    {...form.register("acaoSocial.totalAcaoSocial.quantidade", { valueAsNumber: true })}
                    readOnly
                    disabled={!possuiAMAS}
                    className="bg-muted"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Total Pessoas</Label>
                  <Input
                    type="number"
                    {...form.register("acaoSocial.totalAcaoSocial.pessoas", { valueAsNumber: true })}
                    readOnly
                    disabled={!possuiAMAS}
                    className="bg-muted"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Área de Atuação nº 02 – Educação */}
        <div className={!possuiAMAS ? 'opacity-60' : ''}>
          <h3 className="text-lg font-semibold mb-4">Área de Atuação nº 02 – Educação</h3>
          <div className="space-y-4">
            <ServicoField
              label='Tem serviço de "Creche"? Quantos?'
              namePrefix="acaoSocial.creche"
              form={form}
              itemNumber="10.7"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Tem Projeto de serviço "Reforço Escolar"? Quantos?'
              namePrefix="acaoSocial.reforcoEscolar"
              form={form}
              itemNumber="10.8"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Tem Projeto de serviço de "Alfabetização"? Quantos?'
              namePrefix="acaoSocial.alfabetizacao"
              form={form}
              itemNumber="10.9"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Tem Projeto de serviço "Educação Infantil"? Quantos?'
              namePrefix="acaoSocial.educacaoInfantil"
              form={form}
              itemNumber="10.10"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Tem Projeto de serviço "Ensino Fundamental"? Quantos?'
              namePrefix="acaoSocial.ensinoFundamental"
              form={form}
              itemNumber="10.11"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Tem Projeto de serviço "Ensino Ensino Profissionalizante, Informática e Idiomas"? Quantos?'
              namePrefix="acaoSocial.ensinoProfissionalizante"
              form={form}
              itemNumber="10.12"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Tem Projeto de serviço "Outros" serviços ligados a Educação? Quantos?'
              namePrefix="acaoSocial.outrosEducacao"
              form={form}
              itemNumber="10.13"
              disabled={!possuiAMAS}
            />
            
            {/* Total Área 02 */}
            <div className={`space-y-3 p-4 border rounded-lg ${!possuiAMAS ? 'bg-muted/50' : 'bg-primary/10'}`}>
              <Label className="text-base font-semibold">Total Área de Atuação nº 02 – Educação</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Total Quantidade</Label>
                  <Input
                    type="number"
                    {...form.register("acaoSocial.totalEducacao.quantidade", { valueAsNumber: true })}
                    readOnly
                    disabled={!possuiAMAS}
                    className="bg-muted"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Total Pessoas</Label>
                  <Input
                    type="number"
                    {...form.register("acaoSocial.totalEducacao.pessoas", { valueAsNumber: true })}
                    readOnly
                    disabled={!possuiAMAS}
                    className="bg-muted"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Área de Atuação nº 03 – Saúde */}
        <div className={!possuiAMAS ? 'opacity-60' : ''}>
          <h3 className="text-lg font-semibold mb-4">Área de Atuação nº 03 – Saúde</h3>
          <div className="space-y-4">
            <ServicoField
              label='Tem serviço de "Atendimento Ambulatorial"? Quantos?'
              namePrefix="acaoSocial.atendimentoAmbulatorial"
              form={form}
              itemNumber="10.14"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Tem de serviço "Dependência Química"? Quantos?'
              namePrefix="acaoSocial.dependenciaQuimica"
              form={form}
              itemNumber="10.15"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Tem serviço de "Dependência Química / Suporte para Familiares"? Quantos?'
              namePrefix="acaoSocial.dependenciaQuimicaFamilia"
              form={form}
              itemNumber="10.16"
              disabled={!possuiAMAS}
            />
            <ServicoField
              label='Tem Projeto de serviço "Outros" serviços ligados a Saúde? Quantos?'
              namePrefix="acaoSocial.outrosSaude"
              form={form}
              itemNumber="10.17"
              disabled={!possuiAMAS}
            />
            
            {/* Total Área 03 */}
            <div className={`space-y-3 p-4 border rounded-lg ${!possuiAMAS ? 'bg-muted/50' : 'bg-primary/10'}`}>
              <Label className="text-base font-semibold">Total Área de Atuação nº 03 – Saúde</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Total Quantidade</Label>
                  <Input
                    type="number"
                    {...form.register("acaoSocial.totalSaude.quantidade", { valueAsNumber: true })}
                    readOnly
                    disabled={!possuiAMAS}
                    className="bg-muted"
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Total Pessoas</Label>
                  <Input
                    type="number"
                    {...form.register("acaoSocial.totalSaude.pessoas", { valueAsNumber: true })}
                    readOnly
                    disabled={!possuiAMAS}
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
