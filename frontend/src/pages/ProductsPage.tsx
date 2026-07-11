import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Loading } from "@/components/ui/Loading";
import { Modal } from "@/components/ui/Modal";
import { PageIntro } from "@/components/ui/PageIntro";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { productsService } from "@/services/api";
import type { Product } from "@/types";
import { formatCurrency, formatDate, recordStatusLabels } from "@/utils/format";

const productSchema = z.object({
  name: z.string().min(3, "Informe o nome"),
  sku: z.string().min(3, "Informe o SKU"),
  category: z.string().min(2, "Informe a categoria"),
  description: z.string().optional(),
  costPrice: z.coerce.number().nonnegative("Preco de custo invalido"),
  salePrice: z.coerce.number().positive("Preco de venda invalido"),
  stock: z.coerce.number().int().nonnegative("Estoque invalido"),
  minimumStock: z.coerce.number().int().nonnegative("Estoque minimo invalido"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type ProductForm = z.input<typeof productSchema>;
type ProductPayload = z.output<typeof productSchema>;

const getStockTone = (status?: string) => {
  if (status === "ZERADO") return "danger";
  if (status === "BAIXO") return "warning";
  return "success";
};

export const ProductsPage = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [lowStock, setLowStock] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["products", page, search, status, lowStock],
    queryFn: () =>
      productsService.list({
        page,
        pageSize: 8,
        search,
        status: status || undefined,
        lowStock,
      }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      status: "ACTIVE",
      stock: 0,
      minimumStock: 5,
      costPrice: 0,
      salePrice: 0,
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload: ProductPayload) =>
      selectedProduct ? productsService.update(selectedProduct.id, payload) : productsService.create(payload),
    onSuccess: () => {
      toast.success(selectedProduct ? "Produto atualizado com sucesso" : "Produto criado com sucesso");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setOpen(false);
      setSelectedProduct(null);
      reset({
        name: "",
        sku: "",
        category: "",
        description: "",
        costPrice: 0,
        salePrice: 0,
        stock: 0,
        minimumStock: 5,
        status: "ACTIVE",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsService.delete(id),
    onSuccess: () => {
      toast.success("Produto removido com sucesso");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setProductToDelete(null);
    },
  });

  const openCreateModal = () => {
    setSelectedProduct(null);
    reset({
      name: "",
      sku: "",
      category: "",
      description: "",
      costPrice: 0,
      salePrice: 0,
      stock: 0,
      minimumStock: 5,
      status: "ACTIVE",
    });
    setOpen(true);
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    reset({
      name: product.name,
      sku: product.sku,
      category: product.category,
      description: product.description ?? "",
      costPrice: product.costPrice,
      salePrice: product.salePrice,
      stock: product.stock,
      minimumStock: product.minimumStock,
      status: product.status,
    });
    setOpen(true);
  };

  const mobileCards = useMemo(
    () =>
      data?.items.map((product) => (
        <Card key={product.id} className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold">{product.name}</p>
              <p className="text-sm text-muted-foreground">
                {product.category} • {product.sku}
              </p>
            </div>
            <Badge tone={getStockTone(product.stockStatus)}>{product.stockStatus}</Badge>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
            <span>{formatCurrency(product.salePrice)}</span>
            <span>{product.stock} un.</span>
          </div>
          <div className="flex gap-2">
            <Link to={`/products/${product.id}`} className="flex-1">
              <Button variant="secondary" className="w-full">
                <Eye className="h-4 w-4" />
                Ver
              </Button>
            </Link>
            <Button variant="ghost" onClick={() => openEditModal(product)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" onClick={() => setProductToDelete(product)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )),
    [data?.items],
  );

  if (isLoading || !data) {
    return <Loading text="Carregando catalogo de produtos..." />;
  }

  return (
    <div className="space-y-6">
      <PageIntro
        title="Produtos"
        description="Catalogo comercial com controle de margem, SKU e nivel de estoque."
        action={
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Novo produto
          </Button>
        }
      />

      <Card>
        <div className="grid gap-3 xl:grid-cols-[1.2fr_0.5fr_0.5fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Buscar por nome, SKU ou categoria"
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
            <option value="ACTIVE">Ativos</option>
            <option value="INACTIVE">Inativos</option>
          </Select>
          <Button variant={lowStock ? "primary" : "secondary"} onClick={() => setLowStock((current) => !current)}>
            Estoque baixo
          </Button>
        </div>
      </Card>

      {data.items.length ? (
        <Card>
          <Table
            headers={["Produto", "Categoria", "Preco", "Estoque", "Status", "Criado em", "Acoes"]}
            mobileCards={mobileCards}
          >
            {data.items.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-4">
                  <p className="font-semibold">{product.name}</p>
                  <p className="text-sm text-muted-foreground">{product.sku}</p>
                </td>
                <td className="px-4 py-4 text-sm">{product.category}</td>
                <td className="px-4 py-4 text-sm">
                  <p>{formatCurrency(product.salePrice)}</p>
                  <p className="text-muted-foreground">Custo {formatCurrency(product.costPrice)}</p>
                </td>
                <td className="px-4 py-4">
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">{product.stock} unidades</p>
                    <Badge tone={getStockTone(product.stockStatus)}>{product.stockStatus}</Badge>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Badge tone={product.status === "ACTIVE" ? "success" : "warning"}>
                    {recordStatusLabels[product.status]}
                  </Badge>
                </td>
                <td className="px-4 py-4 text-sm text-muted-foreground">{formatDate(product.createdAt)}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <Link to={`/products/${product.id}`}>
                      <Button variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button variant="ghost" onClick={() => openEditModal(product)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" onClick={() => setProductToDelete(product)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </Card>
      ) : (
        <EmptyState
          title="Nenhum produto encontrado"
          description="Crie novos itens ou ajuste seus filtros para visualizar o catalogo."
          actionLabel="Cadastrar produto"
          onAction={openCreateModal}
        />
      )}

      <Modal open={open} title={selectedProduct ? "Editar produto" : "Novo produto"} onClose={() => setOpen(false)}>
        <form
          className="grid gap-4 md:grid-cols-2"
          onSubmit={handleSubmit(async (values) => {
            await saveMutation.mutateAsync(productSchema.parse(values));
          })}
        >
          <Input label="Nome" error={errors.name?.message} {...register("name")} />
          <Input label="SKU" error={errors.sku?.message} {...register("sku")} />
          <Input label="Categoria" error={errors.category?.message} {...register("category")} />
          <Input label="Descricao" error={errors.description?.message} {...register("description")} />
          <Input label="Preco de custo" type="number" step="0.01" error={errors.costPrice?.message} {...register("costPrice")} />
          <Input label="Preco de venda" type="number" step="0.01" error={errors.salePrice?.message} {...register("salePrice")} />
          <Input label="Estoque atual" type="number" error={errors.stock?.message} {...register("stock")} />
          <Input label="Estoque minimo" type="number" error={errors.minimumStock?.message} {...register("minimumStock")} />
          <Select label="Status" error={errors.status?.message} {...register("status")}>
            <option value="ACTIVE">Ativo</option>
            <option value="INACTIVE">Inativo</option>
          </Select>
          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting || saveMutation.isPending}>
              Salvar produto
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(productToDelete)}
        title="Remover produto"
        description={`Tem certeza que deseja excluir ${productToDelete?.name}? Esta acao impacta o catalogo e nao pode ser desfeita.`}
        onClose={() => setProductToDelete(null)}
        onConfirm={() => {
          if (productToDelete) {
            deleteMutation.mutate(productToDelete.id);
          }
        }}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
