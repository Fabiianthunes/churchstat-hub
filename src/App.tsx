import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import Aprovacoes from "./pages/admin/Aprovacoes";
import Hierarquia from "./pages/admin/Hierarquia";
import Sedes from "./pages/admin/Sedes";
import Distritos from "./pages/admin/Distritos";
import Igrejas from "./pages/admin/Igrejas";
import Clerigos from "./pages/admin/Clerigos";
import Estatisticas from "./pages/admin/Estatisticas";
import Relatorios from "./pages/admin/Relatorios";
import RelatorioMembros from "./pages/admin/RelatorioMembros";
import ImportarPlanilha from "./pages/admin/ImportarPlanilha";
import EstatisticasDeletadas from "./pages/admin/EstatisticasDeletadas";
import Perfil from "./pages/Perfil";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin/aprovacoes" element={<ProtectedRoute allowedRoles={["admin"]}><Aprovacoes /></ProtectedRoute>} />
            <Route path="/admin/hierarquia" element={<ProtectedRoute allowedRoles={["admin"]}><Hierarquia /></ProtectedRoute>} />
            <Route path="/admin/sedes" element={<ProtectedRoute allowedRoles={["admin"]}><Sedes /></ProtectedRoute>} />
            <Route path="/admin/distritos" element={<ProtectedRoute allowedRoles={["admin"]}><Distritos /></ProtectedRoute>} />
            <Route path="/admin/igrejas" element={<ProtectedRoute allowedRoles={["admin"]}><Igrejas /></ProtectedRoute>} />
            <Route path="/admin/clerigos" element={<ProtectedRoute allowedRoles={["admin"]}><Clerigos /></ProtectedRoute>} />
            <Route path="/admin/estatisticas" element={<ProtectedRoute allowedRoles={["admin"]}><Estatisticas /></ProtectedRoute>} />
            <Route path="/admin/relatorios" element={<ProtectedRoute allowedRoles={["admin"]}><Relatorios /></ProtectedRoute>} />
            <Route path="/admin/relatorio-membros" element={<ProtectedRoute allowedRoles={["admin"]}><RelatorioMembros /></ProtectedRoute>} />
            <Route path="/admin/importar" element={<ProtectedRoute allowedRoles={["admin"]}><ImportarPlanilha /></ProtectedRoute>} />
            <Route path="/admin/deletadas" element={<ProtectedRoute allowedRoles={["admin"]}><EstatisticasDeletadas /></ProtectedRoute>} />
            <Route path="/estatisticas" element={<ProtectedRoute allowedRoles={["admin", "clerigo"]}><Estatisticas /></ProtectedRoute>} />
            <Route path="/perfil" element={<ProtectedRoute allowedRoles={["admin", "clerigo"]}><Perfil /></ProtectedRoute>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
