import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Mail, Phone, ShoppingBag } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Loading } from "@/components/ui/Loading";
import { customersService } from "@/services/api";
import { formatCurrency, formatDate, paymentMethodLabels, recordStatusLabels, saleStatusLabels } from "@/utils/format";

export const CustomerDetailsPage = () => {
  const { id = "" } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["customer", id],
    queryFn: () => customersService.get(id),
  });

  if (isLoading || !data) {
    return <Loading text="Carregando detalhes do cliente..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link to="/customers" className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <ArrowLeft className="h-4 w-4" />
            Voltar para clientes
          </Link>
          <h1 className="page-title">{data.name}</h1>
          <p className="page-subtitle mt-2">Historico comercial, dados cadastrais e ultimas vendas.</p>
        </div>
        <Badge tone={data.status === "ACTIVE" ? "success" : "warning"}>{recordStatusLabels[data.status]}</Badge>
      </div>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-muted/55 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Documento</p>
              <p className="mt-3 text-lg font-bold">{data.document}</p>
            </div>
            <div className="rounded-3xl bg-muted/55 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Criado em</p>
              <p className="mt-3 text-lg font-bold">{formatDate(data.createdAt)}</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-primary" />
              <span>{data.email || "Sem e-mail cadastrado"}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-primary" />
              <span>{data.phone || "Sem telefone cadastrado"}</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-primary" />
              <span>
                {[data.address, data.city, data.state, data.zipCode].filter(Boolean).join(" • ") || "Endereco nao informado"}
              </span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Resumo comercial</h3>
              <p className="mt-1 text-sm text-muted-foreground">Ultimas vendas relacionadas a este cliente.</p>
            </div>
            <div className="rounded-2xl bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
              {data._count?.sales ?? data.sales?.length ?? 0} vendas
            </div>
          </div>

          {data.sales?.length ? (
            <div className="space-y-3">
              {data.sales.map((sale) => (
                <div key={sale.id} className="rounded-3xl border border-border/70 bg-background/55 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-primary" />
                        <p className="font-semibold">Venda {sale.id.slice(-6).toUpperCase()}</p>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {formatDate(sale.createdAt)} • {paymentMethodLabels[sale.paymentMethod]} • {sale.items.length} item(ns)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        tone={
                          sale.status === "PAID" ? "success" : sale.status === "PENDING" ? "warning" : "danger"
                        }
                      >
                        {saleStatusLabels[sale.status]}
                      </Badge>
                      <span className="font-bold">{formatCurrency(sale.total)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nenhuma venda registrada"
              description="Este cliente ainda nao possui historico comercial vinculado."
            />
          )}
        </Card>
      </section>
    </div>
  );
};
