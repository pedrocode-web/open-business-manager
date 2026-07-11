import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownUp, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Loading } from "@/components/ui/Loading";
import { Modal } from "@/components/ui/Modal";
import { PageIntro } from "@/components/ui/PageIntro";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { productsService, stockService } from "@/services/api";
import { formatDate, stockMovementLabels } from "@/utils/format";

const movementSchema = z.object({
  productId: z.string().min(1, "Selecione um produto"),
  type: z.enum(["ENTRY", "EXIT", "ADJUSTMENT"]),
  quantity: z.coerce.number().int().positive("Informe uma quantidade valida"),
  reason: z.string().min(3, "Informe um motivo"),
});

type MovementForm = z.input<typeof movementSchema>;
type MovementPayload = z.output<typeof movementSchema>;

const getStockTone = (status?: string) => {
  if (status === "ZERADO") return "danger";
  if (status === "BAIXO") return "warning";
  return "success";
};

export const StockPage = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [movementPage, setMovementPage] = useState(1);
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["stock", page, search],
    queryFn: () => stockService.list({ page, pageSize: 8, search }),
  });

  const { data: movementsData } = useQuery({
    queryKey: ["stock-movements", movementPage],
    queryFn: () => stockService.movements({ page: movementPage, pageSize: 6 }),
  });

  const { data: productOptions } = useQuery({
    queryKey: ["products-options"],
    queryFn: () => productsService.list({ page: 1, pageSize: 100 }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MovementForm>({
    resolver: zodResolver(movementSchema),
    defaultValues: {
      type: "ENTRY",
    },
  });

  const movementMutation = useMutation({
    mutationFn: (payload: MovementPayload) => stockService.createMovement(payload),
    onSuccess: () => {
      toast.success("Movimentacao registrada com sucesso");
      queryClient.invalidateQueries({ queryKey: ["stock"] });
      queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setOpen(false);
      reset({
        productId: "",
        type: "ENTRY",
        quantity: 1,
        reason: "",
      });
    },
  });

  const mobileCards = useMemo(
    () =>
      data?.items.map((product) => (
        <Card key={product.id} className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold">{product.name}</p>
              <p className="text-sm text-muted-foreground">{product.sku}</p>
            </div>
            <Badge tone={getStockTone(product.visualStatus)}>{product.visualStatus}</Badge>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
            <span>Atual: {product.stock}</span>
            <span>Min.: {product.minimumStock}</span>
          </div>
        </Card>
      )),
    [data?.items],
  );

  if (isLoading || !data) {
    return <Loading text="Mapeando operacoes de estoque..." />;
  }

  return (
    <div className="space-y-6">
      <PageIntro
        title="Estoque"
        description="Acompanhe entradas, saidas, ajustes e niveis criticos dos produtos."
        action={
          <Button
            onClick={() => {
              reset({ productId: "", type: "ENTRY", quantity: 1, reason: "" });
              setOpen(true);
            }}
          >
            <ArrowDownUp className="h-4 w-4" />
            Movimentar estoque
          </Button>
        }
      />

      <Card>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Buscar produto por nome, SKU ou categoria"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
        </div>
      </Card>

      {data.items.length ? (
        <Card>
          <Table headers={["Produto", "Categoria", "Estoque atual", "Minimo", "Status"]} mobileCards={mobileCards}>
            {data.items.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-4">
                  <p className="font-semibold">{product.name}</p>
                  <p className="text-sm text-muted-foreground">{product.sku}</p>
                </td>
                <td className="px-4 py-4 text-sm">{product.category}</td>
                <td className="px-4 py-4 font-semibold">{product.stock}</td>
                <td className="px-4 py-4 text-sm text-muted-foreground">{product.minimumStock}</td>
                <td className="px-4 py-4">
                  <Badge tone={getStockTone(product.visualStatus)}>{product.visualStatus}</Badge>
                </td>
              </tr>
            ))}
          </Table>
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </Card>
      ) : (
        <EmptyState title="Nenhum produto encontrado" description="Nenhum item de estoque corresponde aos filtros atuais." />
      )}

      <Card>
        <div className="mb-5">
          <h3 className="text-lg font-bold">Historico de movimentacoes</h3>
          <p className="mt-1 text-sm text-muted-foreground">Ultimos ajustes executados pela equipe.</p>
        </div>
        <div className="space-y-3">
          {movementsData?.items.map((movement) => (
            <div
              key={movement.id}
              className="flex flex-col gap-3 rounded-3xl border border-border/70 bg-background/60 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-semibold">
                  {movement.product?.name} • {stockMovementLabels[movement.type]}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {movement.reason} • {movement.user?.name}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={movement.type === "EXIT" ? "danger" : movement.type === "ADJUSTMENT" ? "warning" : "success"}>
                  {movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}
                </Badge>
                <span className="text-sm text-muted-foreground">{formatDate(movement.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
        {movementsData ? (
          <div className="mt-4">
            <Pagination page={movementsData.meta.page} totalPages={movementsData.meta.totalPages} onPageChange={setMovementPage} />
          </div>
        ) : null}
      </Card>

      <Modal open={open} title="Registrar movimentacao de estoque" onClose={() => setOpen(false)}>
        <form
          className="grid gap-4 md:grid-cols-2"
          onSubmit={handleSubmit(async (values) => {
            await movementMutation.mutateAsync(movementSchema.parse(values));
          })}
        >
          <Select label="Produto" error={errors.productId?.message} {...register("productId")}>
            <option value="">Selecione</option>
            {productOptions?.items.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </Select>
          <Select label="Tipo" error={errors.type?.message} {...register("type")}>
            <option value="ENTRY">Entrada</option>
            <option value="EXIT">Saida</option>
            <option value="ADJUSTMENT">Ajuste manual</option>
          </Select>
          <Input label="Quantidade" type="number" error={errors.quantity?.message} {...register("quantity")} />
          <Input
            label="Motivo"
            className="md:col-span-2"
            error={errors.reason?.message}
            placeholder="Ex.: compra de fornecedor, quebra, inventario..."
            {...register("reason")}
          />
          <div className="md:col-span-2 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting || movementMutation.isPending}>
              Confirmar movimentacao
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
