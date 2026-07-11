import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Ban, ReceiptText, Wallet } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Loading";
import { salesService } from "@/services/api";
import { formatCurrency, formatDate, paymentMethodLabels, saleStatusLabels } from "@/utils/format";

const getTone = (status: string) => {
  if (status === "PAID") return "success";
  if (status === "PENDING") return "warning";
  return "danger";
};

export const SaleDetailsPage = () => {
  const queryClient = useQueryClient();
  const { id = "" } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["sale", id],
    queryFn: () => salesService.get(id),
  });
  const cancelMutation = useMutation({
    mutationFn: () => salesService.cancel(id),
    onSuccess: () => {
      toast.success("Venda cancelada com sucesso");
      queryClient.invalidateQueries({ queryKey: ["sale", id] });
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["finance"] });
      queryClient.invalidateQueries({ queryKey: ["stock"] });
    },
  });

  if (isLoading || !data) {
    return <Loading text="Carregando detalhes da venda..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link to="/sales" className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" />
            Voltar para vendas
          </Link>
          <h1 className="page-title">Venda {data.id.slice(-6).toUpperCase()}</h1>
          <p className="page-subtitle mt-2">
            {data.customer?.name} • {formatDate(data.createdAt)} • {data.user?.name}
          </p>
        </div>
        <Badge tone={getTone(data.status)}>{saleStatusLabels[data.status]}</Badge>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <ReceiptText className="h-5 w-5 text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Total da venda</p>
          <p className="mt-2 text-3xl font-extrabold">{formatCurrency(data.total)}</p>
        </Card>
        <Card>
          <Wallet className="h-5 w-5 text-success" />
          <p className="mt-4 text-sm text-muted-foreground">Forma de pagamento</p>
          <p className="mt-2 text-2xl font-extrabold">{paymentMethodLabels[data.paymentMethod]}</p>
        </Card>
        <Card>
          <ReceiptText className="h-5 w-5 text-warning" />
          <p className="mt-4 text-sm text-muted-foreground">Desconto</p>
          <p className="mt-2 text-2xl font-extrabold">{formatCurrency(data.discount)}</p>
        </Card>
        <Card>
          <ReceiptText className="h-5 w-5 text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Itens</p>
          <p className="mt-2 text-2xl font-extrabold">{data.items.length}</p>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <h3 className="text-lg font-bold">Itens vendidos</h3>
          <div className="mt-5 space-y-3">
            {data.items.map((item) => (
              <div key={item.id} className="rounded-3xl border border-border/70 bg-background/55 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-semibold">{item.product?.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.quantity} un. • {formatCurrency(item.unitPrice)} cada
                    </p>
                  </div>
                  <strong>{formatCurrency(item.total)}</strong>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-5">
          <div>
            <h3 className="text-lg font-bold">Resumo e observacoes</h3>
            <p className="mt-1 text-sm text-muted-foreground">Financeiro vinculado, status e notas internas.</p>
          </div>
          <div className="space-y-3 rounded-3xl bg-muted/45 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Cliente</span>
              <strong>{data.customer?.name}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Pagamento</span>
              <strong>{paymentMethodLabels[data.paymentMethod]}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Lancamento financeiro</span>
              <strong>{data.transaction ? formatCurrency(data.transaction.amount) : "Nao disponivel"}</strong>
            </div>
          </div>
          <div className="rounded-3xl border border-border/70 bg-background/55 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Observacoes</p>
            <p className="mt-3 text-sm">{data.notes || "Nenhuma observacao registrada para esta venda."}</p>
          </div>
          {data.status !== "CANCELLED" ? (
            <Button variant="danger" className="w-full" onClick={() => cancelMutation.mutate()} isLoading={cancelMutation.isPending}>
              <Ban className="h-4 w-4" />
              Cancelar venda
            </Button>
          ) : null}
        </Card>
      </section>
    </div>
  );
};
