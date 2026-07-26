import { UseFormReturn } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { FileDown, Eye } from "lucide-react";
import { exportStatisticsToPDF } from "@/lib/pdfExport";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface RevisaoTabProps {
  form: UseFormReturn<any>;
  churchName?: string;
  clerigoName?: string;
  distritoName?: string;
}

export function RevisaoTab({ form, churchName, clerigoName, distritoName }: RevisaoTabProps) {
  const formData = form.watch();
  const [showPreview, setShowPreview] = useState(false);

  const handleExportPDF = () => {
    exportStatisticsToPDF(formData, churchName || "Igreja", clerigoName, distritoName);
    setShowPreview(false);
  };

  const renderSection = (title: string, data: any) => {
    if (!data || typeof data !== 'object') return null;
    
    const entries = Object.entries(data);
    if (entries.length === 0) return null;
    
    return (
      <div className="space-y-3">
        <h4 className="font-semibold text-lg text-primary border-b pb-2">{title}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {entries.map(([key, value]) => {
            if (typeof value === 'object' && value !== null) {
              return (
                <div key={key} className="col-span-full bg-muted/30 rounded-lg p-3">
                  <p className="font-semibold text-sm text-foreground mb-2">{key}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 ml-2">
                    {Object.entries(value).map(([subKey, subValue]) => {
                      // Check if subValue is also an object (for nested objects like homens/mulheres/total)
                      if (typeof subValue === 'object' && subValue !== null) {
                        return (
                          <div key={subKey} className="col-span-full">
                            <p className="text-xs font-medium text-muted-foreground mb-1">{subKey}</p>
                            <div className="grid grid-cols-3 gap-1">
                              {Object.entries(subValue).map(([deepKey, deepValue]) => (
                                <div key={deepKey} className="flex justify-between items-center p-2 bg-background rounded border border-border">
                                  <span className="text-xs text-muted-foreground">{deepKey}:</span>
                                  <span className="text-sm font-semibold">{String(deepValue)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div key={subKey} className="flex justify-between items-center p-2 bg-background rounded border border-border">
                          <span className="text-xs text-muted-foreground">{subKey}:</span>
                          <span className="text-sm font-semibold">{String(subValue)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            }
            return (
              <div key={key} className="flex justify-between items-center p-3 bg-muted/20 rounded-lg border border-border">
                <span className="text-sm text-muted-foreground">{key}:</span>
                <span className="text-sm font-semibold">{String(value)}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span>Revisão Final - Estatística {formData.ano}</span>
              <Dialog open={showPreview} onOpenChange={setShowPreview}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Eye className="mr-2 h-4 w-4" />
                    Preview e Exportar PDF
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh]">
                  <DialogHeader>
                    <DialogTitle>Preview do Relatório PDF</DialogTitle>
                    <DialogDescription>
                      Visualize como o documento ficará antes de exportar
                    </DialogDescription>
                  </DialogHeader>
                  <ScrollArea className="h-[60vh] pr-4">
                    <div className="space-y-4 text-sm">
                      {/* Cabeçalho */}
                      <div className="border-b pb-4">
                        <h2 className="text-xl font-bold text-center">ESTATÍSTICA ANUAL</h2>
                        <p className="text-center font-semibold mt-2">{churchName || "Igreja"}</p>
                        {clerigoName && (
                          <p className="text-center text-sm text-muted-foreground">Clérigo Responsável: {clerigoName}</p>
                        )}
                        {distritoName && (
                          <p className="text-center text-sm text-muted-foreground">Distrito: {distritoName}</p>
                        )}
                        <p className="text-center text-muted-foreground">Ano: {formData.ano}</p>
                      </div>

                      {/* Conteúdo do Preview */}
                      {formData.identificacao && Object.keys(formData.identificacao).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">1. Identificação - Recebidos</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.identificacao).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.desligados && Object.keys(formData.desligados).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">2. Desligados</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.desligados).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.resumo && Object.keys(formData.resumo).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">3. Resumo</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.resumo).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.nao_professos && Object.keys(formData.nao_professos).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">4. Não Professos</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.nao_professos).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.escola_dominical && Object.keys(formData.escola_dominical).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">5. Escola Dominical</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.escola_dominical).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.sociedades && Object.keys(formData.sociedades).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">6. Sociedades</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.sociedades).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.ministerio_leigo && Object.keys(formData.ministerio_leigo).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">7. Ministério Leigo</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.ministerio_leigo).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.ministerios && Object.keys(formData.ministerios).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">8. Ministérios</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.ministerios).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.oficios && Object.keys(formData.oficios).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">9. Ofícios</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.oficios).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.expansao && Object.keys(formData.expansao).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">10. Expansão</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.expansao).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.projetos_sociais && Object.keys(formData.projetos_sociais).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">11. Projetos Sociais</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.projetos_sociais).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.projeto_educacional && Object.keys(formData.projeto_educacional).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">12. Projeto Educacional</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.projeto_educacional).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.acao_social && Object.keys(formData.acao_social).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">13. Ação Social</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.acao_social).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.publicacoes && Object.keys(formData.publicacoes).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">14. Publicações</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.publicacoes).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.material_ensino && Object.keys(formData.material_ensino).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">16. Material de Ensino</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.material_ensino).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {formData.propriedades && Object.keys(formData.propriedades).length > 0 && (
                        <div className="border rounded-lg p-4 bg-muted/30">
                          <h3 className="font-semibold mb-3">17. Propriedades</h3>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(formData.propriedades).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-muted-foreground">{key}:</span>
                                <span className="font-medium">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowPreview(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleExportPDF}>
                      <FileDown className="mr-2 h-4 w-4" />
                      Exportar PDF
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <Badge variant="outline">{churchName || "Igreja não selecionada"}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {formData.identificacao && Object.keys(formData.identificacao).length > 0 && (
            <>
              {renderSection("1. Identificação - Recebidos", formData.identificacao)}
              <Separator />
            </>
          )}

          {formData.desligados && Object.keys(formData.desligados).length > 0 && (
            <>
              {renderSection("2. Desligados", formData.desligados)}
              <Separator />
            </>
          )}

          {formData.resumo && Object.keys(formData.resumo).length > 0 && (
            <>
              {renderSection("3. Resumo", formData.resumo)}
              <Separator />
            </>
          )}

          {formData.nao_professos && Object.keys(formData.nao_professos).length > 0 && (
            <>
              {renderSection("4. Não Professos", formData.nao_professos)}
              <Separator />
            </>
          )}

          {formData.escola_dominical && Object.keys(formData.escola_dominical).length > 0 && (
            <>
              {renderSection("5. Escola Dominical", formData.escola_dominical)}
              <Separator />
            </>
          )}

          {formData.sociedades && Object.keys(formData.sociedades).length > 0 && (
            <>
              {renderSection("6. Sociedades", formData.sociedades)}
              <Separator />
            </>
          )}

          {formData.ministerio_leigo && Object.keys(formData.ministerio_leigo).length > 0 && (
            <>
              {renderSection("7. Ministério Leigo", formData.ministerio_leigo)}
              <Separator />
            </>
          )}

          {formData.ministerios && Object.keys(formData.ministerios).length > 0 && (
            <>
              {renderSection("8. Ministérios", formData.ministerios)}
              <Separator />
            </>
          )}

          {formData.oficios && Object.keys(formData.oficios).length > 0 && (
            <>
              {renderSection("9. Ofícios", formData.oficios)}
              <Separator />
            </>
          )}

          {formData.expansao && Object.keys(formData.expansao).length > 0 && (
            <>
              {renderSection("10. Expansão", formData.expansao)}
              <Separator />
            </>
          )}

          {formData.projetos_sociais && Object.keys(formData.projetos_sociais).length > 0 && (
            <>
              {renderSection("11. Projetos Sociais", formData.projetos_sociais)}
              <Separator />
            </>
          )}

          {formData.projeto_educacional && Object.keys(formData.projeto_educacional).length > 0 && (
            <>
              {renderSection("12. Projeto Educacional", formData.projeto_educacional)}
              <Separator />
            </>
          )}

          {formData.acao_social && Object.keys(formData.acao_social).length > 0 && (
            <>
              {renderSection("13. Ação Social", formData.acao_social)}
              <Separator />
            </>
          )}

          {formData.publicacoes && Object.keys(formData.publicacoes).length > 0 && (
            <>
              {renderSection("14. Publicações", formData.publicacoes)}
              <Separator />
            </>
          )}

          {formData.material_ensino && Object.keys(formData.material_ensino).length > 0 && (
            <>
              {renderSection("16. Material de Ensino", formData.material_ensino)}
              <Separator />
            </>
          )}

          {formData.propriedades && Object.keys(formData.propriedades).length > 0 && (
            <>
              {renderSection("17. Propriedades", formData.propriedades)}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}