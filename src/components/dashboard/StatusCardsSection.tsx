import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  FileCheck, 
  FileClock, 
  FileWarning, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  ChevronDown,
  ChevronUp,
  Church,
  FileSpreadsheet
} from "lucide-react";
import * as XLSX from "xlsx";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export interface RecentStatistic {
  id: string;
  igreja: string;
  distrito: string;
  sedeRegional: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface PendingChurch {
  id: string;
  nome: string;
  distrito: string;
  sedeRegional: string;
}

interface StatusCardsSectionProps {
  recentStats: RecentStatistic[];
  pendingChurches: PendingChurch[];
  selectedYear: number;
  selectedSede: string;
  selectedDistrito: string;
  statusFilter: "todas" | "enviada" | "rascunho" | "pendente";
  availableSedes: Array<{ id: string; nome: string }>;
  availableDistritos: Array<{ id: string; nome: string }>;
  onSedeChange: (value: string) => void;
  onDistritoChange: (value: string) => void;
  onStatusFilterChange: (value: "todas" | "enviada" | "rascunho" | "pendente") => void;
  onDeleteStatistic: (id: string) => void;
  totalEsperadas: number;
}

interface StatusCardProps {
  status: "enviada" | "rascunho" | "pendente";
  count: number;
  total: number;
  isExpanded: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  colorClass: string;
  bgClass: string;
}

function StatusCard({ status, count, total, isExpanded, onClick, icon, label, colorClass, bgClass }: StatusCardProps) {
  const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : "0";
  
  return (
    <Card 
      className={`cursor-pointer transition-all hover:shadow-md ${isExpanded ? 'ring-2 ring-primary' : ''} ${bgClass}`}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          {icon}
          {label}
        </CardTitle>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </CardHeader>
      <CardContent>
        <div className={`text-3xl font-bold ${colorClass}`}>{count}</div>
        <p className="text-xs text-muted-foreground mt-1">
          {percentage}% do total ({total} igrejas)
        </p>
      </CardContent>
    </Card>
  );
}

export function StatusCardsSection({
  recentStats,
  pendingChurches,
  selectedYear,
  selectedSede,
  selectedDistrito,
  statusFilter,
  availableSedes,
  availableDistritos,
  onSedeChange,
  onDistritoChange,
  onStatusFilterChange,
  onDeleteStatistic,
  totalEsperadas,
}: StatusCardsSectionProps) {
  const [expandedStatus, setExpandedStatus] = useState<"enviada" | "rascunho" | "pendente" | null>(null);

  // Calcular contagens por status
  const enviadas = recentStats.filter(s => s.status === "enviada").length;
  const rascunhos = recentStats.filter(s => s.status === "rascunho").length;
  const pendentes = totalEsperadas - enviadas - rascunhos;

  const handleStatusClick = (status: "enviada" | "rascunho" | "pendente") => {
    if (expandedStatus === status) {
      setExpandedStatus(null);
    } else {
      setExpandedStatus(status);
    }
  };

  // Filtrar estatísticas pelo status expandido
  const getFilteredStats = () => {
    if (!expandedStatus) return [];
    return recentStats.filter(s => s.status === expandedStatus);
  };

  const filteredStats = getFilteredStats();

  // Exportar para Excel
  const handleExportExcel = () => {
    if (!expandedStatus) return;

    const statusLabel = expandedStatus === "enviada" ? "Enviadas" : expandedStatus === "rascunho" ? "Rascunho" : "Pendentes";
    
    let data: Record<string, string>[] = [];

    if (expandedStatus === "pendente") {
      data = pendingChurches.map(church => ({
        "Igreja": church.nome,
        "Distrito": church.distrito,
        "Sede Regional": church.sedeRegional,
        "Status": "Pendente"
      }));
    } else {
      data = filteredStats.map(stat => ({
        "Igreja": stat.igreja,
        "Distrito": stat.distrito,
        "Sede Regional": stat.sedeRegional,
        "Status": stat.status === "enviada" ? "Enviada" : "Rascunho",
        "Última Atualização": new Date(stat.updated_at).toLocaleString("pt-BR")
      }));
    }

    if (data.length === 0) {
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, statusLabel);

    // Ajustar largura das colunas
    const colWidths = Object.keys(data[0]).map(key => ({
      wch: Math.max(key.length, ...data.map(row => (row[key] || "").toString().length)) + 2
    }));
    worksheet["!cols"] = colWidths;

    XLSX.writeFile(workbook, `Igrejas_${statusLabel}_${selectedYear}.xlsx`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Status dos Lançamentos - {selectedYear}
            </CardTitle>
            <CardDescription>
              Clique em um card para ver as igrejas com aquele status
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-3">
            <Select value={selectedSede} onValueChange={onSedeChange}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filtrar por sede" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas as Sedes</SelectItem>
                {availableSedes.map(sede => (
                  <SelectItem key={sede.id} value={sede.nome}>{sede.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select 
              value={selectedDistrito} 
              onValueChange={onDistritoChange}
              disabled={selectedSede === "todas"}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filtrar por distrito" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os Distritos</SelectItem>
                {availableDistritos.map(distrito => (
                  <SelectItem key={distrito.id} value={distrito.nome}>{distrito.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(selectedSede !== "todas" || selectedDistrito !== "todos") && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  onSedeChange("todas");
                  onDistritoChange("todos");
                }}
              >
                Limpar Filtros
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Cards de Status */}
        <div className="grid gap-4 md:grid-cols-3">
          <StatusCard
            status="enviada"
            count={enviadas}
            total={totalEsperadas}
            isExpanded={expandedStatus === "enviada"}
            onClick={() => handleStatusClick("enviada")}
            icon={<FileCheck className="h-4 w-4 text-green-600" />}
            label="Enviadas"
            colorClass="text-green-600"
            bgClass="hover:bg-green-50"
          />
          <StatusCard
            status="rascunho"
            count={rascunhos}
            total={totalEsperadas}
            isExpanded={expandedStatus === "rascunho"}
            onClick={() => handleStatusClick("rascunho")}
            icon={<FileClock className="h-4 w-4 text-orange-600" />}
            label="Rascunho"
            colorClass="text-orange-600"
            bgClass="hover:bg-orange-50"
          />
          <StatusCard
            status="pendente"
            count={pendentes > 0 ? pendentes : 0}
            total={totalEsperadas}
            isExpanded={expandedStatus === "pendente"}
            onClick={() => handleStatusClick("pendente")}
            icon={<FileWarning className="h-4 w-4 text-gray-500" />}
            label="Pendentes"
            colorClass="text-gray-600"
            bgClass="hover:bg-gray-50"
          />
        </div>

        {/* Tabela expansível */}
        {expandedStatus && (
          <div className="rounded-md border animate-in slide-in-from-top-2 duration-200">
            <div className="p-4 bg-muted/30 border-b flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Church className="h-5 w-5 text-primary" />
                <span className="font-semibold">
                  Igrejas com status: {expandedStatus === "enviada" ? "Enviada" : expandedStatus === "rascunho" ? "Rascunho" : "Pendente"}
                </span>
                <Badge variant="secondary">{expandedStatus === "pendente" ? pendentes : filteredStats.length}</Badge>
              </div>
              <div className="flex items-center gap-2">
                {((expandedStatus === "pendente" && pendingChurches.length > 0) || 
                  (expandedStatus !== "pendente" && filteredStats.length > 0)) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportExcel}
                    className="flex items-center gap-2"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    Exportar Excel
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedStatus(null)}
                >
                  Fechar
                </Button>
              </div>
            </div>
            
            {expandedStatus === "pendente" ? (
              pendingChurches.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-500" />
                  <p className="font-medium">Nenhuma Igreja Pendente</p>
                  <p className="text-sm mt-1">
                    Todas as igrejas já iniciaram o lançamento de estatísticas para {selectedYear}.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Igreja</TableHead>
                      <TableHead>Distrito</TableHead>
                      <TableHead>Sede Regional</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingChurches.map((church) => (
                      <TableRow key={church.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">{church.nome}</TableCell>
                        <TableCell>{church.distrito}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{church.sedeRegional}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )
            ) : filteredStats.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Church className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Nenhuma igreja encontrada com este status</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Igreja</TableHead>
                    <TableHead>Distrito</TableHead>
                    <TableHead>Sede Regional</TableHead>
                    <TableHead>Última Atualização</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStats.map((stat) => (
                    <TableRow key={stat.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">{stat.igreja}</TableCell>
                      <TableCell>{stat.distrito}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{stat.sedeRegional}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(stat.updated_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </TableCell>
                      <TableCell className="text-right">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Excluir Estatística</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja excluir a estatística de <strong>{stat.igreja}</strong>? Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => onDeleteStatistic(stat.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
