import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  DollarSign,
  Package,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  Users,
  WalletCards,
} from "lucide-react";
import { ChartCard } from "@/components/charts/ChartCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Loading";
import { MetricCard } from "@/components/ui/MetricCard";
import { PageIntro } from "@/components/ui/PageIntro";
import { dashboardService } from "@/services/api";
import { formatCurrency, formatDate } from "@/utils/format";

const pieColors = ["#14b8a6", "#f59e0b", "#ef4444"];

export const DashboardPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboardService.get,
  });

  if (isLoading || !data) {
    return <Loading text="Montando os indicadores do ERP..." />;
  }

  const stats = [
    { label: "Total de clientes", value: String(data.stats.totalCustomers), helper: "Base ativa", icon: Users },
    { label: "Produtos cadastrados", value: String(data.stats.totalProducts), helper: "Catalogo central", icon: Package },
    { label: "Estoque baixo", value: String(data.stats.lowStockProducts), helper: "Precisa de atencao", icon: AlertTriangle },
    { label: "Vendas do mes", value: String(data.stats.monthlySales), helper: "Performance atual", icon: ShoppingCart },
    { label: "Receita total", value: formatCurrency(data.stats.totalRevenue), helper: "Vendas pagas", icon: DollarSign },
    { label: "Contas pendentes", value: String(data.stats.pendingTransactions), helper: "Financeiro aberto", icon: WalletCards },
    { label: "Lucro estimado", value: formatCurrency(data.stats.estimatedProfit), helper: "Margem projetada", icon: TrendingUp },
    { label: "Usuarios ativos", value: String(data.stats.activeUsers), helper: "Equipe conectada", icon: UserCheck },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        title="Dashboard empresarial"
        description="Visao executiva em tempo real com indicadores, graficos e ultimas movimentacoes do negocio."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <MetricCard key={item.label} {...item} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <ChartCard title="Vendas dos ultimos 7 dias" description="Quantidade diaria e receita recente">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.charts.salesLast7Days}>
              <defs>
                <linearGradient id="salesGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="currentColor" fontSize={12} />
              <YAxis stroke="currentColor" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="receita" stroke="#14b8a6" fill="url(#salesGradient)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Status financeiro" description="Distribuicao dos lancamentos">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.charts.financialStatus} dataKey="total" nameKey="status" innerRadius={60} outerRadius={95}>
                {data.charts.financialStatus.map((entry, index) => (
                  <Cell key={entry.status} fill={pieColors[index % pieColors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Receita mensal" description="Tendencia de faturamento dos ultimos meses">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.charts.monthlyRevenue}>
              <XAxis dataKey="month" stroke="currentColor" fontSize={12} />
              <YAxis stroke="currentColor" fontSize={12} />
              <Tooltip />
              <Bar dataKey="receita" fill="#0f766e" radius={[12, 12, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Produtos mais vendidos" description="Itens com melhor saida comercial">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.charts.topProducts} layout="vertical">
              <XAxis type="number" stroke="currentColor" fontSize={12} />
              <YAxis dataKey="name" type="category" width={120} stroke="currentColor" fontSize={12} />
              <Tooltip />
              <Bar dataKey="quantidade" fill="#f59e0b" radius={[0, 12, 12, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      <Card>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Atividades recentes</h3>
            <p className="mt-1 text-sm text-muted-foreground">Eventos importantes registrados no sistema.</p>
          </div>
          <Badge tone="info">Tempo real</Badge>
        </div>

        <div className="space-y-3">
          {data.recentActivities.map((activity) => (
            <div
              key={activity.id}
              className="flex flex-col gap-2 rounded-3xl border border-border/70 bg-background/60 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-semibold">{activity.description}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {activity.user?.name ?? "Sistema"} • {activity.entity} • {activity.action}
                </p>
              </div>
              <span className="text-sm text-muted-foreground">{formatDate(activity.createdAt)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
