import { Building2, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { navigationItems } from "@/utils/constants";
import { cn } from "@/lib/utils";

export const Sidebar = () => {
  const { user, logout } = useAuth();

  return (
    <aside className="hidden w-72 flex-col border-r border-border/70 bg-card/75 p-6 backdrop-blur xl:flex">
      <div className="mb-8 flex items-center gap-4">
        <div className="rounded-3xl bg-primary/15 p-3 text-primary">
          <Building2 className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">ERP SaaS</p>
          <h1 className="text-lg font-extrabold">Open Business Manager</h1>
        </div>
      </div>

      <nav className="space-y-2">
        {navigationItems
          .filter((item) => (user ? item.roles.includes(user.role) : false))
          .map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted/70 hover:text-foreground",
                  isActive && "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
                )
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
      </nav>

      <div className="mt-auto surface p-4">
        <p className="text-sm font-bold">{user?.name}</p>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">{user?.role}</p>
        <Button variant="ghost" className="mt-4 w-full justify-start" onClick={logout}>
          <LogOut className="h-4 w-4" />
          Sair
        </Button>
      </div>
    </aside>
  );
};
