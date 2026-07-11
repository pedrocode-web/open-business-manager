import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Boxes, PackageSearch, TrendingUp, Warehouse } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Loading } from "@/components/ui/Loading";
import { productsService } from "@/services/api";
import { formatCurrency, formatDate, saleStatusLabels, stockMovementLabels } from "@/utils/format";

const getStockTone = (status?: string) => {
  if (status === "ZERADO") return "danger";
  if (status === "BAIXO") return "warning";
  return "success";
};

export const ProductDetailsPage = () => {
  const { id = "" } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => productsService.get(id),
  });

  if (isLoading || !data) {
    return <Loading text="Carregando detalhes do produto..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link to="/products" className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" />
            Voltar para produtos
          </Link>
          <h1 className="page-title">{data.name}</h1>
          <p className="page-subtitle mt-2">
            {data.category} • {data.sku}
          </p>
        </div>
        <Badge tone={getStockTone(data.stockStatus)}>{data.stockStatus}</Badge>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <Boxes className="h-5 w-5 text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Estoque atual</p>
          <p className="mt-2 text-3xl font-extrabold">{data.stock}</p>
        </Card>
        <Card>
          <Warehouse className="h-5 w-5 text-warning" />
          <p className="mt-4 text-sm text-muted-foreground">Estoque minimo</p>
          <p className="mt-2 text-3xl font-extrabold">{data.minimumStock}</p>
        </Card>
        <Card>
          <TrendingUp className="h-5 w-5 text-success" />
          <p className="mt-4 text-sm text-muted-foreground">Preco de venda</p>
          <p className="mt-2 text-3xl font-extrabold">{formatCurrency(data.salePrice)}</p>
        </Card>
        <Card>
          <PackageSearch className="h-5 w-5 text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Margem unit.</p>
          <p className="mt-2 text-3xl font-extrabold">{formatCurrency(data.salePrice - data.costPrice)}</p>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h3 className="text-lg font-bold">Movimentacoes recentes</h3>
          <div className="mt-5 space-y-3">
            {data.stockMovements?.length ? (
              data.stockMovements.map((movement) => (
                <div key={movement.id} className="rounded-3xl border border-border/70 bg-background/60 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{stockMovementLabels[movement.type]}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{movement.reason}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}</p>
                      <p className="text-sm text-muted-foreground">{formatDate(movement.createdAt)}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="Sem movimentacoes"
                description="Ainda nao existem registros de entrada, saida ou ajuste para este produto."
              />
            )}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-bold">Ultimas vendas</h3>
          <div className="mt-5 space-y-3">
            {data.saleItems?.length ? (
              data.saleItems.map((item) => (
                <div key={item.id} className="rounded-3xl border border-border/70 bg-background/60 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{item.sale?.customer?.name ?? "Cliente nao disponivel"}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.quantity} un. • {formatDate(item.sale?.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge tone={item.sale?.status === "PAID" ? "success" : "warning"}>
                        {item.sale?.status ? saleStatusLabels[item.sale.status] : "Venda"}
                      </Badge>
                      <p className="mt-2 font-bold">{formatCurrency(item.total)}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="Sem vendas relacionadas" description="Este item ainda nao apareceu em vendas registradas." />
            )}
          </div>
        </Card>
      </section>
    </div>
  );
};
