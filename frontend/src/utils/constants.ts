import {
  BarChart3,
  Boxes,
  CreditCard,
  LayoutDashboard,
  Settings,
  ShoppingCart,
  Users,
  Warehouse,
} from "lucide-react";
import type { Role } from "@/types";

export const navigationItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"] as Role[] },
  { label: "Clientes", href: "/customers", icon: Users, roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"] as Role[] },
  { label: "Produtos", href: "/products", icon: Boxes, roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"] as Role[] },
  { label: "Estoque", href: "/stock", icon: Warehouse, roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"] as Role[] },
  { label: "Vendas", href: "/sales", icon: ShoppingCart, roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"] as Role[] },
  { label: "Financeiro", href: "/finance", icon: CreditCard, roles: ["ADMIN", "MANAGER", "VIEWER"] as Role[] },
  { label: "Relatorios", href: "/reports", icon: BarChart3, roles: ["ADMIN", "MANAGER", "VIEWER"] as Role[] },
  { label: "Usuarios", href: "/users", icon: Users, roles: ["ADMIN"] as Role[] },
  { label: "Configuracoes", href: "/settings", icon: Settings, roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"] as Role[] },
];
