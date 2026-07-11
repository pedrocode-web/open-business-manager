import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Plus, Search, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Loading } from "@/components/ui/Loading";
import { PageIntro } from "@/components/ui/PageIntro";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { salesService } from "@/services/api";
import type { Sale } from "@/types";
import { formatCurrency, formatDate, paymentMethodLabels, saleStatusLabels } from "@/utils/format";

const getSaleTone = (status: Sale["status"]) => {
  if (status === "PAID") return "success";
  if (status === "PENDING") return "warning";
  return "danger";
};

export const SalesPage = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [saleToCancel, setSaleToCancel] = useState<Sale | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["sales", page, search, status],
    queryFn: () => salesService.list({ page, pageSize: 8, search, status: status || undefined }),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => salesService.cancel(id),
    onSuccess: () => {
      toast.success("Venda cancelada com sucesso");
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["stock"] });
      queryClient.invalidateQueries({ queryKey: ["finance"] });
      setSaleToCancel(null);
    },
  });

  const mobileCards = useMemo(
    () =>
      data?.items.map((sale) => (
        <Card key={sale.id} className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold">{sale.customer?.name}</p>
              <p className="text-sm text-muted-foreground">{paymentMethodLabels[sale.paymentMethod]}</p>
            </div>
            <Badge tone={getSaleTone(sale.status)}>{saleStatusLabels[sale.status]}</Badge>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
            <span>{formatDate(sale.createdAt)}</span>
            <span>{formatCurrency(sale.total)}</span>
          </div>
          <div className="flex gap-2">
            <Link to={`/sales/${sale.id}`} className="flex-1">
              <Button variant="secondary" className="w-full">
                <Eye className="h-4 w-4" />
                Detalhes
              </Button>
            </Link>
            {sale.status !== "CANCELLED" ? (
              <Button variant="ghost" onClick={() => setSaleToCancel(sale)}>
                <XCircle className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </Card>
      )),
    [data?.items],
  );

  if (isLoading || !data) {
    return <Loading text="Carregando pipeline de vendas..." />;
  }

  return (
    <div className="space-y-6">
      <PageIntro
        title="Vendas"
        description="Controle pedidos, pagamentos e status comerciais em um fluxo integrado ao estoque."
        action={
          <Link to="/sales/new">
            <Button>
              <Plus className="h-4 w-4" />
              Nova venda
            </Button>
          </Link>
        }
      />

      <Card>
        <div className="grid gap-3 md:grid-cols-[1.2fr_0.6fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Buscar por nome do cliente"
              value={search}
              onChange={(event) => {
                setPage(1);
                setSearch(event.target.value);
              }}
            />
          </div>
          <Select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
          >
            <option value="">Todos os status</option>
            <option value="PENDING">Pendentes</option>
            <option value="PAID">Pagas</option>
            <option value="CANCELLED">Canceladas</option>
          </Select>
        </div>
      </Card>

      {data.items.length ? (
        <Card>
          <Table headers={["Cliente", "Responsavel", "Pagamento", "Status", "Data", "Total", "Acoes"]} mobileCards={mobileCards}>
            {data.items.map((sale) => (
              <tr key={sale.id}>
                <td className="px-4 py-4">
                  <p className="font-semibold">{sale.customer?.name}</p>
                  <p className="text-sm text-muted-foreground">{sale.items.length} item(ns)</p>
                </td>
                <td className="px-4 py-4 text-sm">{sale.user?.name}</td>
                <td className="px-4 py-4 text-sm">{paymentMethodLabels[sale.paymentMethod]}</td>
                <td className="px-4 py-4">
                  <Badge tone={getSaleTone(sale.status)}>{saleStatusLabels[sale.status]}</Badge>
                </td>
                <td className="px-4 py-4 text-sm text-muted-foreground">{formatDate(sale.createdAt)}</td>
                <td className="px-4 py-4 font-semibold">{formatCurrency(sale.total)}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <Link to={`/sales/${sale.id}`}>
                      <Button variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    {sale.status !== "CANCELLED" ? (
                      <Button variant="ghost" onClick={() => setSaleToCancel(sale)}>
                        <XCircle className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </Card>
      ) : (
        <EmptyState
          title="Nenhuma venda encontrada"
          description="Crie um novo pedido para alimentar o faturamento e os relatórios."
          actionLabel="Nova venda"
          onAction={() => (window.location.href = "/sales/new")}
        />
      )}

      <ConfirmDialog
        open={Boolean(saleToCancel)}
        title="Cancelar venda"
        description={`Deseja cancelar a venda de ${saleToCancel?.customer?.name}? Se ela estiver paga, o estoque sera devolvido automaticamente.`}
        onClose={() => setSaleToCancel(null)}
        onConfirm={() => {
          if (saleToCancel) {
            cancelMutation.mutate(saleToCancel.id);
          }
        }}
        isLoading={cancelMutation.isPending}
      />
    </div>
  );
};
