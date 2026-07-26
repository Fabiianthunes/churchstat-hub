import { NavLink } from "@/components/NavLink";
import { Home, UserCheck, Network, Building2, MapPin, Church, Users, BarChart3, User, FileSpreadsheet, Trash2, ClipboardList } from "lucide-react";

export const AdminNav = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-1 h-14 overflow-x-auto">
          <NavLink
            to="/"
            end
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <Home className="h-4 w-4" />
            Dashboard
          </NavLink>
          
          <NavLink
            to="/admin/aprovacoes"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <UserCheck className="h-4 w-4" />
            Aprovações
          </NavLink>
          
          <NavLink
            to="/admin/hierarquia"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <Network className="h-4 w-4" />
            Hierarquia
          </NavLink>
          
          <NavLink
            to="/admin/sedes"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <Building2 className="h-4 w-4" />
            Sedes
          </NavLink>
          
          <NavLink
            to="/admin/distritos"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <MapPin className="h-4 w-4" />
            Distritos
          </NavLink>
          
          <NavLink
            to="/admin/igrejas"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <Church className="h-4 w-4" />
            Igrejas
          </NavLink>
          
          <NavLink
            to="/admin/clerigos"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <Users className="h-4 w-4" />
            Clérigos
          </NavLink>
          
          <NavLink
            to="/admin/estatisticas"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <BarChart3 className="h-4 w-4" />
            Estatísticas
          </NavLink>
          
          <NavLink
            to="/admin/relatorio-membros"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <ClipboardList className="h-4 w-4" />
            Rel. Membros
          </NavLink>
          
          <NavLink
            to="/admin/importar"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Importar
          </NavLink>
          
          <NavLink
            to="/admin/deletadas"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <Trash2 className="h-4 w-4" />
            Deletadas
          </NavLink>
          
          <NavLink
            to="/perfil"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <User className="h-4 w-4" />
            Perfil
          </NavLink>
        </div>
      </div>
    </nav>
  );
};
