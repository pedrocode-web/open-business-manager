import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useMemo } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Loading } from "@/components/ui/Loading";
import { PageIntro } from "@/components/ui/PageIntro";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { customersService, productsService, salesService } from "@/services/api";
import { formatCurrency, paymentMethodLabels, saleStatusLabels } from "@/utils/format";

const saleSchema = z.object({
  customerId: z.string().min(1, "Selecione o cliente"),
  paymentMethod: z.enum(["CASH", "PIX", "CREDIT_CARD", "DEBIT_CARD", "BOLETO"]),
  status: z.enum(["PENDING", "PAID"]),
  discount: z.coerce.number().nonnegative("Desconto invalido"),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      productId: z.string().min(1, "Selecione um produto"),
      quantity: z.coerce.number().int().positive("Quantidade invalida"),
    }),
  ),
});

type SaleForm = z.input<typeof saleSchema>;
type SalePayload = z.output<typeof saleSchema>;

export const SaleFormPage = () => {
  const navigate = useNavigate();
  const { data: customersData, isLoading: isLoadingCustomers } = useQuery({
    queryKey: ["customers-options"],
    queryFn: () => customersService.list({ page: 1, pageSize: 100, status: "ACTIVE" }),
  });
  const { data: productsData, isLoading: isLoadingProducts } = useQuery({
    queryKey: ["products-sales-options"],
    queryFn: () => productsService.list({ page: 1, pageSize: 100, status: "ACTIVE" }),
  });

  const {
    register,
    control,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SaleForm>({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      status: "PAID",
      paymentMethod: "PIX",
      discount: 0,
      items: [{ productId: "", quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const createMutation = useMutation({
    mutationFn: (payload: SalePayload) => salesService.create(payload),
    onSuccess: (sale) => {
      toast.success("Venda criada com sucesso");
      navigate(`/sales/${sale.id}`);
    },
  });

  const productsMap = useMemo(
    () => new Map(productsData?.items.map((product) => [product.id, product]) ?? []),
    [productsData?.items],
  );
  const items = watch("items");
  const discount = watch("discount");
  const subtotal = items.reduce((acc, item) => {
    const product = productsMap.get(item.productId);
    return acc + (product?.salePrice ?? 0) * Number(item.quantity || 0);
  }, 0);
  const total = Math.max(0, subtotal - Number(discount || 0));

  if (isLoadingCustomers || isLoadingProducts || !customersData || !productsData) {
    return <Loading text="Preparando dados da nova venda..." />;
  }

  return (
    <div className="space-y-6">
      <PageIntro
        title="Nova venda"
        description="Crie um pedido com multiplos produtos, calculo automatico e regras integradas ao estoque."
        action={
          <Link to="/sales">
            <Button variant="secondary">Voltar</Button>
          </Link>
        }
      />

      <form
        className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]"
        onSubmit={handleSubmit(async (values) => {
          await createMutation.mutateAsync(saleSchema.parse(values));
        })}
      >
        <Card className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Select label="Cliente" error={errors.customerId?.message} {...register("customerId")}>
              <option value="">Selecione</option>
              {customersData.items.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </Select>
            <Select label="Forma de pagamento" error={errors.paymentMethod?.message} {...register("paymentMethod")}>
              {Object.entries(paymentMethodLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Select label="Status" error={errors.status?.message} {...register("status")}>
              <option value="PAID">{saleStatusLabels.PAID}</option>
              <option value="PENDING">{saleStatusLabels.PENDING}</option>
            </Select>
            <Input label="Desconto" type="number" step="0.01" error={errors.discount?.message} {...register("discount")} />
          </div>

          <Textarea label="Observacoes" error={errors.notes?.message} {...register("notes")} />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Itens da venda</h3>
              <Button type="button" variant="secondary" onClick={() => append({ productId: "", quantity: 1 })}>
                <Plus className="h-4 w-4" />
                Adicionar item
              </Button>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="rounded-3xl border border-border/70 bg-background/55 p-4">
                <div className="grid gap-4 md:grid-cols-[1fr_0.3fr_auto]">
                  <Select
                    label="Produto"
                    error={errors.items?.[index]?.productId?.message}
                    {...register(`items.${index}.productId`)}
                  >
                    <option value="">Selecione</option>
                    {productsData.items.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} • {formatCurrency(product.salePrice)} • estoque {product.stock}
                      </option>
                    ))}
                  </Select>
                  <Input
                    label="Quantidade"
                    type="number"
                    error={errors.items?.[index]?.quantity?.message}
                    {...register(`items.${index}.quantity`)}
                  />
                  <div className="flex items-end">
                    <Button type="button" variant="ghost" onClick={() => (fields.length > 1 ? remove(index) : null)}>
                      <Minus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Resumo financeiro</h3>
                <p className="text-sm text-muted-foreground">Calculo automatico baseado nos itens escolhidos.</p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Desconto</span>
                <strong>{formatCurrency(Number(discount || 0))}</strong>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-primary/10 px-4 py-3 text-base">
                <span className="font-semibold text-primary">Total</span>
                <strong className="text-primary">{formatCurrency(total)}</strong>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Regras aplicadas</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Vendas pagas reduzem o estoque automaticamente.</li>
                <li>Vendas pendentes geram lancamento financeiro e podem ser pagas depois.</li>
                <li>Cancelamentos devolvem o estoque quando necessario.</li>
              </ul>
              <Button type="submit" className="w-full" isLoading={isSubmitting || createMutation.isPending}>
                Finalizar venda
              </Button>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
};
