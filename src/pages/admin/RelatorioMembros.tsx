import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Download, Loader2, FileSpreadsheet, FileText, Users } from "lucide-react";
import { AdminNav } from "@/components/AdminNav";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Distrito {
  id: string;
  nome: string;
}

interface IgrejaRow {
  igrejaNome: string;
  distritoNome: string;
  totalMembros: number;
}

export default function RelatorioMembros() {
  const { userRole, loading } = useAuth();
  const navigate = useNavigate();
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const [selectedDistrito, setSelectedDistrito] = useState<string>("todos");
  const [selectedAno, setSelectedAno] = useState<string>("");
  const [loadingData, setLoadingData] = useState(false);
  const [rows, setRows] = useState<IgrejaRow[]>([]);

  useEffect(() => {
    if (!loading && userRole !== "admin") {
      navigate("/");
    }
  }, [loading, userRole]);

  useEffect(() => {
    fetchDistritos();
  }, []);

  useEffect(() => {
    if (selectedAno) {
      fetchData();
    }
  }, [selectedAno, selectedDistrito]);

  const fetchDistritos = async () => {
    const { data } = await supabase.from("distritos").select("id, nome").order("nome");
    if (data) setDistritos(data);
  };

  const fetchData = async () => {
    if (!selectedAno) return;
    setLoadingData(true);
    try {
      // Fetch all churches with their district
      let igrejasQuery = supabase
        .from("igrejas")
        .select("id, nome, distrito_id, distritos(nome)");

      if (selectedDistrito !== "todos") {
        igrejasQuery = igrejasQuery.eq("distrito_id", selectedDistrito);
      }

      const { data: igrejas, error: igrejasErr } = await igrejasQuery.order("nome");
      if (igrejasErr) throw igrejasErr;

      // Fetch statistics for the selected year
      const { data: stats, error: statsErr } = await supabase
        .from("estatisticas")
        .select("igreja_id, identificacao, desligados, resumo")
        .eq("ano", parseInt(selectedAno))
        .in("status", ["enviada", "rascunho"]);
      if (statsErr) throw statsErr;

      // Map stats by igreja_id
      const statsMap = new Map<string, any>();
      (stats || []).forEach((s: any) => {
        statsMap.set(s.igreja_id, s);
      });

      // Build rows - recalculate using same formula as dashboard
      const result: IgrejaRow[] = (igrejas || []).map((ig: any) => {
        const stat = statsMap.get(ig.id);
        let totalMembros = 0;
        if (stat) {
          const identificacao = stat.identificacao as any;
          const desligados = stat.desligados as any;
          const resumo = stat.resumo as any;
          const ajusteH = Number(resumo?.ajuste?.homens) || 0;
          const ajusteM = Number(resumo?.ajuste?.mulheres) || 0;
          const tAntH = Number(identificacao?.totalAnoAnterior?.homens) || 0;
          const tAntM = Number(identificacao?.totalAnoAnterior?.mulheres) || 0;
          const recH = Number(identificacao?.recebidos?.total?.homens) || 0;
          const recM = Number(identificacao?.recebidos?.total?.mulheres) || 0;
          const desH = Number(desligados?.total?.homens) || 0;
          const desM = Number(desligados?.total?.mulheres) || 0;
          totalMembros = (tAntH + recH - desH + ajusteH) + (tAntM + recM - desM + ajusteM);
        }
        return {
          igrejaNome: ig.nome,
          distritoNome: (ig.distritos as any)?.nome || "—",
          totalMembros,
        };
      });

      // Sort by district then church name
      result.sort((a, b) => a.distritoNome.localeCompare(b.distritoNome) || a.igrejaNome.localeCompare(b.igrejaNome));
      setRows(result);
    } catch (err: any) {
      toast.error("Erro ao carregar dados: " + err.message);
    } finally {
      setLoadingData(false);
    }
  };

  const grandTotal = rows.reduce((sum, r) => sum + r.totalMembros, 0);

  const exportToPDF = () => {
    if (!rows.length) return toast.error("Nenhum dado para exportar.");
    const doc = new jsPDF();
    const ano = selectedAno;
    const filtro = selectedDistrito === "todos" ? "Todos os Distritos" : distritos.find(d => d.id === selectedDistrito)?.nome || "";

    doc.setFontSize(16);
    doc.text("Relatório de Membros por Igreja", 14, 20);
    doc.setFontSize(11);
    doc.text(`Ano: ${ano}`, 14, 28);
    doc.text(`Filtro: ${filtro}`, 14, 34);
    doc.text(`Total Geral de Membros: ${grandTotal.toLocaleString("pt-BR")}`, 14, 40);

    // Group by district
    const byDistrito = new Map<string, IgrejaRow[]>();
    rows.forEach(r => {
      if (!byDistrito.has(r.distritoNome)) byDistrito.set(r.distritoNome, []);
      byDistrito.get(r.distritoNome)!.push(r);
    });

    let startY = 48;

    byDistrito.forEach((igrejas, distrito) => {
      const subtotal = igrejas.reduce((s, r) => s + r.totalMembros, 0);

      autoTable(doc, {
        startY,
        head: [[`Distrito: ${distrito}`, "Total de Membros"]],
        body: [
          ...igrejas.map(ig => [ig.igrejaNome, ig.totalMembros.toLocaleString("pt-BR")]),
          [{ content: `Subtotal - ${distrito}`, styles: { fontStyle: "bold" } }, { content: subtotal.toLocaleString("pt-BR"), styles: { fontStyle: "bold" } }],
        ],
        theme: "grid",
        headStyles: { fillColor: [41, 128, 185] },
        margin: { left: 14, right: 14 },
        didDrawPage: () => {
          doc.setFontSize(8);
          doc.text(`Relatório de Membros - ${ano}`, 14, doc.internal.pageSize.height - 10);
        },
      });

      startY = (doc as any).lastAutoTable.finalY + 10;
    });

    // Grand total row
    autoTable(doc, {
      startY,
      body: [[{ content: "TOTAL GERAL", styles: { fontStyle: "bold" } }, { content: grandTotal.toLocaleString("pt-BR"), styles: { fontStyle: "bold" } }]],
      theme: "grid",
      headStyles: { fillColor: [39, 174, 96] },
      margin: { left: 14, right: 14 },
    });

    doc.save(`relatorio_membros_${ano}.pdf`);
    toast.success("PDF exportado com sucesso!");
  };

  const exportToExcel = () => {
    if (!rows.length) return toast.error("Nenhum dado para exportar.");
    const ano = selectedAno;
    const filtro = selectedDistrito === "todos" ? "Todos os Distritos" : distritos.find(d => d.id === selectedDistrito)?.nome || "";

    const wsData: any[][] = [
      ["Relatório de Membros por Igreja"],
      [`Ano: ${ano}`, `Filtro: ${filtro}`],
      [],
      ["Igreja", "Distrito", "Total de Membros"],
    ];

    // Group by district
    const byDistrito = new Map<string, IgrejaRow[]>();
    rows.forEach(r => {
      if (!byDistrito.has(r.distritoNome)) byDistrito.set(r.distritoNome, []);
      byDistrito.get(r.distritoNome)!.push(r);
    });

    byDistrito.forEach((igrejas, distrito) => {
      igrejas.forEach(ig => {
        wsData.push([ig.igrejaNome, ig.distritoNome, ig.totalMembros]);
      });
      const subtotal = igrejas.reduce((s, r) => s + r.totalMembros, 0);
      wsData.push([`Subtotal - ${distrito}`, "", subtotal]);
      wsData.push([]);
    });

    wsData.push(["TOTAL GERAL", "", grandTotal]);

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws["!cols"] = [{ wch: 40 }, { wch: 30 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws, "Membros por Igreja");
    XLSX.writeFile(wb, `relatorio_membros_${ano}.xlsx`);
    toast.success("Excel exportado com sucesso!");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="container mx-auto px-4 pt-20 pb-8">
        <Button variant="ghost" onClick={() => navigate("/")} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Relatório de Membros por Igreja
            </CardTitle>
            <CardDescription>
              Total de membros de cada igreja agrupado por distrito
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Ano *</Label>
                <Select value={selectedAno} onValueChange={setSelectedAno}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o ano" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map(y => (
                      <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Distrito</Label>
                <Select value={selectedDistrito} onValueChange={setSelectedDistrito}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os Distritos</SelectItem>
                    {distritos.map(d => (
                      <SelectItem key={d.id} value={d.id}>{d.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end gap-2">
                <Button onClick={exportToPDF} disabled={!rows.length} variant="outline">
                  <FileText className="h-4 w-4 mr-2" /> PDF
                </Button>
                <Button onClick={exportToExcel} disabled={!rows.length} variant="outline">
                  <FileSpreadsheet className="h-4 w-4 mr-2" /> Excel
                </Button>
              </div>
            </div>

            {!selectedAno && (
              <p className="text-muted-foreground text-center py-8">Selecione o ano para gerar o relatório.</p>
            )}

            {loadingData && (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}

            {selectedAno && !loadingData && rows.length > 0 && (
              <>
                <div className="text-sm text-muted-foreground">
                  {rows.length} igreja(s) encontrada(s) — Total geral: <strong>{grandTotal.toLocaleString("pt-BR")}</strong> membros
                </div>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Igreja</TableHead>
                        <TableHead>Distrito</TableHead>
                        <TableHead className="text-right">Total de Membros</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.map((r, i) => (
                        <TableRow key={i}>
                          <TableCell>{r.igrejaNome}</TableCell>
                          <TableCell>{r.distritoNome}</TableCell>
                          <TableCell className="text-right">{r.totalMembros.toLocaleString("pt-BR")}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="font-bold bg-muted/50">
                        <TableCell colSpan={2}>TOTAL GERAL</TableCell>
                        <TableCell className="text-right">{grandTotal.toLocaleString("pt-BR")}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </>
            )}

            {selectedAno && !loadingData && rows.length === 0 && (
              <p className="text-muted-foreground text-center py-8">Nenhuma estatística encontrada para o ano selecionado.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
