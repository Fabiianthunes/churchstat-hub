import { NavLink } from "@/components/NavLink";
import { Home, BarChart3, User } from "lucide-react";

export const ClerigoNav = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-1 h-14">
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
            to="/estatisticas"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors whitespace-nowrap"
            activeClassName="text-foreground bg-accent"
          >
            <BarChart3 className="h-4 w-4" />
            Minhas Estatísticas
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
