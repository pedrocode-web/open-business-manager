import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Loading } from "@/components/ui/Loading";
import { MetricCard } from "@/components/ui/MetricCard";
import { PageIntro } from "@/components/ui/PageIntro";
import { usePermissions } from "@/hooks/usePermissions";
import { reportsService } from "@/services/api";
import { exportToCsv, exportToPdf } from "@/utils/export";
import { formatCurrency } from "@/utils/format";
import { BarChart3, Boxes, DollarSign, Users } from "lucide-react";

export const ReportsPage = () => {
  const { canAccess } = usePermissions();
  const salesQuery = useQuery({ queryKey: ["report-sales"], queryFn: () => reportsService.sales() });
  const productsQuery = useQuery({ queryKey: ["report-products"], queryFn: reportsService.products });
  const financeQuery = useQuery({ queryKey: ["report-finance"], queryFn: () => reportsService.finance() });
  const stockQuery = useQuery({ queryKey: ["report-stock"], queryFn: reportsService.stock });
  const customersQuery = useQuery({ queryKey: ["report-customers"], queryFn: reportsService.customers });

  if (!canAccess("ADMIN", "MANAGER", "VIEWER")) {
    return <EmptyState title="Acesso restrito" description="Seu perfil nao possui permissao para visualizar relatorios." />;
  }

  if (
    salesQuery.isLoading ||
    productsQuery.isLoading ||
    financeQuery.isLoading ||
    stockQuery.isLoading ||
    customersQuery.isLoading ||
    !salesQuery.data ||
    !productsQuery.data ||
    !financeQuery.data ||
    !stockQuery.data ||
    !customersQuery.data
  ) {
    return <Loading text="Gerando relatorios consolidados..." />;
  }

  const topProductsChart = productsQuery.data.items.slice(0, 6).map((product) => ({
    name: product.name.slice(0, 18),
    vendidos: product.sold,
  }));

  return (
    <div className="space-y-6">
      <PageIntro
        title="Relatorios"
        description="Panorama executivo com exportacao rapida de dados e indicadores para tomada de decisao."
        action={
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() =>
                exportToCsv(
                  "relatorio-vendas.csv",
                  salesQuery.data.items.map((sale) => ({
                    cliente: sale.customer?.name,
                    total: sale.total,
                    status: sale.status,
                    data: sale.createdAt,
                  })),
                )
              }
            >
              Exportar CSV
            </Button>
            <Button variant="secondary" onClick={() => exportToPdf("Relatorio Open Business Manager")}>
              Exportar PDF
            </Button>
          </div>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Vendas no relatorio" value={String(salesQuery.data.summary.count)} icon={BarChart3} helper="Periodo carregado" />
        <MetricCard label="Receita paga" value={formatCurrency(salesQuery.data.summary.paid)} icon={DollarSign} helper="Vendas liquidadas" />
        <MetricCard label="Estoque baixo" value={String(stockQuery.data.summary.lowStock)} icon={Boxes} helper="Itens em alerta" />
        <MetricCard label="Clientes ativos" value={String(customersQuery.data.summary.activeCustomers)} icon={Users} helper="Base comercial" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <div className="mb-5">
            <h3 className="text-lg font-bold">Produtos mais vendidos</h3>
            <p className="mt-1 text-sm text-muted-foreground">Ranking de produtos com maior volume.</p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProductsChart}>
                <XAxis dataKey="name" stroke="currentColor" fontSize={12} />
                <YAxis stroke="currentColor" fontSize={12} />
                <Tooltip />
                <Bar dataKey="vendidos" fill="#0f766e" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-lg font-bold">Resumo financeiro</h3>
          <div className="rounded-3xl bg-muted/50 p-4">
            <div className="flex items-center justify-between py-2 text-sm">
              <span className="text-muted-foreground">Entradas</span>
              <strong>{formatCurrency(financeQuery.data.summary.income)}</strong>
            </div>
            <div className="flex items-center justify-between py-2 text-sm">
              <span className="text-muted-foreground">Saidas</span>
              <strong>{formatCurrency(financeQuery.data.summary.expense)}</strong>
            </div>
            <div className="flex items-center justify-between py-2 text-sm">
              <span className="text-muted-foreground">Saldo</span>
              <strong>{formatCurrency(financeQuery.data.summary.balance)}</strong>
            </div>
            <div className="flex items-center justify-between py-2 text-sm">
              <span className="text-muted-foreground">Atrasados</span>
              <strong>{formatCurrency(financeQuery.data.summary.overdue)}</strong>
            </div>
          </div>

          <div className="rounded-3xl border border-border/70 bg-background/60 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Inventario</p>
            <p className="mt-3 text-3xl font-extrabold">{formatCurrency(productsQuery.data.summary.inventoryValue)}</p>
            <p className="mt-2 text-sm text-muted-foreground">Valor estimado do estoque atual.</p>
          </div>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h3 className="text-lg font-bold">Relatorio de clientes</h3>
          <div className="mt-5 space-y-3">
            {customersQuery.data.items.slice(0, 6).map((customer) => (
              <div key={customer.id} className="flex items-center justify-between rounded-3xl border border-border/70 bg-background/60 p-4">
                <div>
                  <p className="font-semibold">{customer.name}</p>
                  <p className="text-sm text-muted-foreground">{customer.email}</p>
                </div>
                <strong>{customer._count?.sales ?? 0} vendas</strong>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-bold">Estoque baixo</h3>
          <div className="mt-5 space-y-3">
            {stockQuery.data.items.filter((item) => item.stockStatus !== "NORMAL").slice(0, 6).map((product) => (
              <div key={product.id} className="flex items-center justify-between rounded-3xl border border-border/70 bg-background/60 p-4">
                <div>
                  <p className="font-semibold">{product.name}</p>
                  <p className="text-sm text-muted-foreground">{product.category}</p>
                </div>
                <strong>
                  {product.stock} / min {product.minimumStock}
                </strong>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
};
