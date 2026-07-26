import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { AdminNav } from "@/components/AdminNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Download, Upload, CheckCircle, AlertCircle, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

interface IgrejaRow {
  id: string;
  nome: string;
  distrito: string;
  sede: string;
}

interface ImportRow {
  igreja: string;
  igrejaId: string;
  membrosHomens: number;
  membrosMulheres: number;
  membrosTotal: number;
  recebidosHomens: number;
  recebidosMulheres: number;
  desligadosHomens: number;
  desligadosMulheres: number;
  escolaDominicalMatriculados: number;
  congregacoes: number;
  status: "ok" | "erro";
  erro?: string;
}

export default function ImportarPlanilha() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [igrejas, setIgrejas] = useState<IgrejaRow[]>([]);
  const [importData, setImportData] = useState<ImportRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(false);
  const [ano, setAno] = useState(2024);
  const [step, setStep] = useState<"download" | "preview" | "done">("download");

  const loadIgrejas = async () => {
    const { data, error } = await supabase
      .from("igrejas")
      .select(`
        id, nome,
        distritos!igrejas_distrito_id_fkey(nome, sede_regional:sede_regional_id(nome))
      `)
      .order("nome");

    if (error) {
      toast.error("Erro ao carregar igrejas");
      return [];
    }

    return (data || []).map((i: any) => ({
      id: i.id,
      nome: i.nome,
      distrito: i.distritos?.nome || "",
      sede: i.distritos?.sede_regional?.nome || "",
    }));
  };

  const handleDownloadTemplate = async () => {
    const igrejasData = await loadIgrejas();
    if (igrejasData.length === 0) return;

    const wb = XLSX.utils.book_new();

    const headers = [
      "Igreja (NÃO ALTERAR)",
      "ID Igreja (NÃO ALTERAR)",
      "Distrito",
      "Sede Regional",
      "Membros Professos Homens",
      "Membros Professos Mulheres",
      "Recebidos Homens",
      "Recebidas Mulheres",
      "Desligados Homens",
      "Desligadas Mulheres",
      "ED - Total Matriculados",
      "Congregações",
    ];

    const rows = igrejasData.map((i) => [
      i.nome,
      i.id,
      i.distrito,
      i.sede,
      0, 0, 0, 0, 0, 0, 0, 0,
    ]);

    const wsData = [headers, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Column widths
    ws["!cols"] = [
      { wch: 35 }, { wch: 38 }, { wch: 20 }, { wch: 25 },
      { wch: 22 }, { wch: 22 }, { wch: 18 }, { wch: 18 },
      { wch: 18 }, { wch: 18 }, { wch: 22 }, { wch: 15 },
    ];

    XLSX.utils.book_append_sheet(wb, ws, "Estatísticas 2024");

    // Instructions sheet
    const instrucoes = [
      ["INSTRUÇÕES DE PREENCHIMENTO"],
      [""],
      ["1. NÃO altere as colunas 'Igreja' e 'ID Igreja' - elas são usadas para identificação."],
      ["2. Preencha os valores numéricos nas colunas de E a L."],
      ["3. Membros Professos: total de membros professos no final do ano."],
      ["4. Recebidos: membros que entraram durante o ano."],
      ["5. Desligados: membros que saíram durante o ano."],
      ["6. ED - Total Matriculados: total de matriculados na Escola Dominical."],
      ["7. Congregações: número de congregações da igreja."],
      ["8. Salve o arquivo e faça o upload no sistema."],
      [""],
      ["Os campos não preenchidos serão considerados como 0."],
    ];
    const wsInst = XLSX.utils.aoa_to_sheet(instrucoes);
    wsInst["!cols"] = [{ wch: 80 }];
    XLSX.utils.book_append_sheet(wb, wsInst, "Instruções");

    XLSX.writeFile(wb, `modelo_estatisticas_${ano}.xlsx`);
    toast.success("Modelo baixado com sucesso!");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });

      if (rows.length < 2) {
        toast.error("Planilha vazia ou formato inválido");
        return;
      }

      // Load igrejas for validation
      const igrejasData = await loadIgrejas();
      const igrejasMap = new Map(igrejasData.map((i) => [i.id, i]));

      const parsed: ImportRow[] = [];

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || !row[1]) continue; // skip empty rows

        const igrejaId = String(row[1]).trim();
        const found = igrejasMap.get(igrejaId);

        const membrosH = Number(row[4]) || 0;
        const membrosM = Number(row[5]) || 0;

        parsed.push({
          igreja: String(row[0] || ""),
          igrejaId,
          membrosHomens: membrosH,
          membrosMulheres: membrosM,
          membrosTotal: membrosH + membrosM,
          recebidosHomens: Number(row[6]) || 0,
          recebidosMulheres: Number(row[7]) || 0,
          desligadosHomens: Number(row[8]) || 0,
          desligadosMulheres: Number(row[9]) || 0,
          escolaDominicalMatriculados: Number(row[10]) || 0,
          congregacoes: Number(row[11]) || 0,
          status: found ? "ok" : "erro",
          erro: found ? undefined : "Igreja não encontrada no sistema",
        });
      }

      setImportData(parsed);
      setStep("preview");
      toast.success(`${parsed.length} registros lidos da planilha`);
    } catch (err: any) {
      toast.error("Erro ao ler planilha: " + err.message);
    }

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImport = async () => {
    const validRows = importData.filter((r) => r.status === "ok");
    if (validRows.length === 0) {
      toast.error("Nenhum registro válido para importar");
      return;
    }

    setImporting(true);
    let successCount = 0;
    let errorCount = 0;

    for (const row of validRows) {
      try {
        // Check if already exists
        const { data: existing } = await supabase
          .from("estatisticas")
          .select("id")
          .eq("igreja_id", row.igrejaId)
          .eq("ano", ano)
          .maybeSingle();

        const estatisticaData = {
          ano,
          igreja_id: row.igrejaId,
          criado_por: user?.id,
          status: "enviada",
          identificacao: {
            membrosAnoAnterior: { homens: row.membrosHomens, mulheres: row.membrosMulheres, total: row.membrosTotal },
            recebidosProfissaoFe: { homens: row.recebidosHomens, mulheres: row.recebidosMulheres, total: row.recebidosHomens + row.recebidosMulheres },
            recebidosTransferencia: { homens: 0, mulheres: 0, total: 0 },
            recebidosRestaurados: { homens: 0, mulheres: 0, total: 0 },
            recebidosJurisdicao: { homens: 0, mulheres: 0, total: 0 },
            totalRecebidos: { homens: row.recebidosHomens, mulheres: row.recebidosMulheres, total: row.recebidosHomens + row.recebidosMulheres },
          },
          desligados: {
            transferencia: { homens: 0, mulheres: 0, total: 0 },
            exclusao: { homens: 0, mulheres: 0, total: 0 },
            falecimento: { homens: 0, mulheres: 0, total: 0 },
            jurisdicao: { homens: 0, mulheres: 0, total: 0 },
            totalDesligados: { homens: row.desligadosHomens, mulheres: row.desligadosMulheres, total: row.desligadosHomens + row.desligadosMulheres },
          },
          resumo: {
            totalMembrosAtuais: {
              homens: row.membrosHomens + row.recebidosHomens - row.desligadosHomens,
              mulheres: row.membrosMulheres + row.recebidosMulheres - row.desligadosMulheres,
              total: row.membrosTotal + (row.recebidosHomens + row.recebidosMulheres) - (row.desligadosHomens + row.desligadosMulheres),
            },
          },
          escola_dominical: {
            totalGeralMatriculados: row.escolaDominicalMatriculados,
          },
          expansao: {
            congregacoes: row.congregacoes,
          },
          ministerio_leigo: {},
          nao_professos: {},
          oficios: {},
          sociedades: {},
          acao_social: {},
          projetos_sociais: {},
          projeto_educacional: {},
          ministerios: {},
          publicacoes: {},
          material_ensino: {},
          propriedades: {},
        };

        if (existing) {
          const { error } = await supabase
            .from("estatisticas")
            .update(estatisticaData)
            .eq("id", existing.id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("estatisticas")
            .insert(estatisticaData);
          if (error) throw error;
        }
        successCount++;
      } catch (err: any) {
        console.error(`Erro ao importar ${row.igreja}:`, err);
        errorCount++;
      }
    }

    setImporting(false);
    setImported(true);
    setStep("done");
    toast.success(`Importação concluída: ${successCount} sucesso, ${errorCount} erros`);
  };

  const validCount = importData.filter((r) => r.status === "ok").length;
  const errorCount = importData.filter((r) => r.status === "erro").length;

  return (
    <div className="min-h-screen bg-muted/30">
      <AdminNav />
      <div className="container mx-auto px-4 py-8" style={{ marginTop: "3.5rem" }}>
        <Button variant="ghost" onClick={() => navigate("/")} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6" />
              Importar Estatísticas via Planilha
            </CardTitle>
            <CardDescription>
              Importe dados de {ano} de forma rápida usando uma planilha Excel
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Ano */}
            <div className="flex items-center gap-4">
              <Label htmlFor="ano-import">Ano:</Label>
              <Input
                id="ano-import"
                type="number"
                value={ano}
                onChange={(e) => setAno(Number(e.target.value))}
                className="w-24"
                min={2020}
                max={2030}
              />
            </div>

            {/* Step 1: Download */}
            <div className="space-y-3 p-4 border rounded-lg">
              <h3 className="font-semibold text-lg">1. Baixar modelo</h3>
              <p className="text-sm text-muted-foreground">
                Baixe a planilha com todas as igrejas cadastradas. Preencha os dados e salve.
              </p>
              <Button onClick={handleDownloadTemplate}>
                <Download className="w-4 h-4 mr-2" /> Baixar Modelo Excel
              </Button>
            </div>

            {/* Step 2: Upload */}
            <div className="space-y-3 p-4 border rounded-lg">
              <h3 className="font-semibold text-lg">2. Enviar planilha preenchida</h3>
              <p className="text-sm text-muted-foreground">
                Selecione o arquivo Excel preenchido para validação.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={step === "done"}
              >
                <Upload className="w-4 h-4 mr-2" /> Selecionar Arquivo
              </Button>
            </div>

            {/* Preview */}
            {step === "preview" && importData.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Alert className="border-primary/50 bg-primary/5 flex-1">
                    <CheckCircle className="h-4 w-4" />
                    <AlertTitle>{validCount} registros válidos</AlertTitle>
                  </Alert>
                  {errorCount > 0 && (
                    <Alert variant="destructive" className="flex-1">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>{errorCount} com erro</AlertTitle>
                    </Alert>
                  )}
                </div>

                <div className="max-h-96 overflow-auto border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Status</TableHead>
                        <TableHead>Igreja</TableHead>
                        <TableHead className="text-right">Membros H</TableHead>
                        <TableHead className="text-right">Membros M</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Recebidos</TableHead>
                        <TableHead className="text-right">Desligados</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importData.map((row, idx) => (
                        <TableRow key={idx} className={row.status === "erro" ? "bg-destructive/10" : ""}>
                          <TableCell>
                            {row.status === "ok" ? (
                              <CheckCircle className="w-4 h-4 text-primary" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-destructive" />
                            )}
                          </TableCell>
                          <TableCell className="font-medium">
                            {row.igreja}
                            {row.erro && <p className="text-xs text-destructive">{row.erro}</p>}
                          </TableCell>
                          <TableCell className="text-right">{row.membrosHomens}</TableCell>
                          <TableCell className="text-right">{row.membrosMulheres}</TableCell>
                          <TableCell className="text-right font-semibold">{row.membrosTotal}</TableCell>
                          <TableCell className="text-right">{row.recebidosHomens + row.recebidosMulheres}</TableCell>
                          <TableCell className="text-right">{row.desligadosHomens + row.desligadosMulheres}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <Button
                  onClick={handleImport}
                  disabled={importing || validCount === 0}
                  className="w-full"
                  size="lg"
                >
                  {importing ? "Importando..." : `Importar ${validCount} registros para ${ano}`}
                </Button>
              </div>
            )}

            {/* Done */}
            {step === "done" && (
              <Alert className="border-primary/50 bg-primary/5">
                <CheckCircle className="h-4 w-4 text-primary" />
                <AlertTitle>Importação concluída!</AlertTitle>
                <AlertDescription>
                  Os dados de {ano} foram importados. Você pode verificar no Dashboard ou na página de Estatísticas.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
