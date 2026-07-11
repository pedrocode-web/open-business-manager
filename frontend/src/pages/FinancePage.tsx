import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Loading } from "@/components/ui/Loading";
import { MetricCard } from "@/components/ui/MetricCard";
import { Modal } from "@/components/ui/Modal";
import { PageIntro } from "@/components/ui/PageIntro";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { usePermissions } from "@/hooks/usePermissions";
import { financeService } from "@/services/api";
import type { FinancialTransaction } from "@/types";
import { financialStatusLabels, formatCurrency, formatDate, transactionTypeLabels } from "@/utils/format";
import { CreditCard, DollarSign, Landmark, TriangleAlert } from "lucide-react";

const financeSchema = z.object({
  description: z.string().min(3, "Informe a descricao"),
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.string().min(2, "Informe a categoria"),
  amount: z.coerce.number().positive("Valor invalido"),
  dueDate: z.string().min(1, "Informe a data de vencimento"),
  paymentDate: z.string().optional(),
  status: z.enum(["PENDING", "PAID", "OVERDUE"]),
  notes: z.string().optional(),
});

type FinanceForm = z.input<typeof financeSchema>;
type FinancePayload = z.output<typeof financeSchema>;

const getTone = (status: string) => {
  if (status === "PAID") return "success";
  if (status === "PENDING") return "warning";
  return "danger";
};

export const FinancePage = () => {
  const { canAccess } = usePermissions();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<FinancialTransaction | null>(null);
  const [transactionToDelete, setTransactionToDelete] = useState<FinancialTransaction | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["finance", page, type, status],
    queryFn: () => financeService.list({ page, pageSize: 8, type: type || undefined, status: status || undefined }),
    enabled: canAccess("ADMIN", "MANAGER", "VIEWER"),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FinanceForm>({
    resolver: zodResolver(financeSchema),
    defaultValues: {
      type: "EXPENSE",
      status: "PENDING",
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload: FinancePayload) =>
      selectedTransaction
        ? financeService.update(selectedTransaction.id, payload)
        : financeService.create(payload),
    onSuccess: () => {
      toast.success(selectedTransaction ? "Lancamento atualizado com sucesso" : "Lancamento criado com sucesso");
      queryClient.invalidateQueries({ queryKey: ["finance"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setOpen(false);
      setSelectedTransaction(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => financeService.delete(id),
    onSuccess: () => {
      toast.success("Lancamento removido com sucesso");
      queryClient.invalidateQueries({ queryKey: ["finance"] });
      setTransactionToDelete(null);
    },
  });

  const payMutation = useMutation({
    mutationFn: (id: string) => financeService.pay(id),
    onSuccess: () => {
      toast.success("Lancamento marcado como pago");
      queryClient.invalidateQueries({ queryKey: ["finance"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["stock"] });
    },
  });

  const filteredItems = useMemo(
    () =>
      data?.items.filter((item) =>
        search ? item.description.toLowerCase().includes(search.toLowerCase()) : true,
      ) ?? [],
    [data?.items, search],
  );

  if (!canAccess("ADMIN", "MANAGER", "VIEWER")) {
    return (
      <EmptyState
        title="Acesso restrito"
        description="Seu perfil nao possui permissao para visualizar o modulo financeiro."
      />
    );
  }

  if (isLoading || !data) {
    return <Loading text="Carregando visao financeira..." />;
  }

  return (
    <div className="space-y-6">
      <PageIntro
        title="Financeiro"
        description="Controle entradas, saidas, pagamentos e saldos com destaque para pendencias."
        action={
          <Button
            onClick={() => {
              setSelectedTransaction(null);
              reset({
                description: "",
                type: "EXPENSE",
                category: "",
                amount: 0,
                dueDate: "",
                paymentDate: "",
                status: "PENDING",
                notes: "",
              });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Novo lancamento
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Entradas" value={formatCurrency(data.summary.income)} icon={DollarSign} helper="Receita consolidada" />
        <MetricCard label="Saidas" value={formatCurrency(data.summary.expense)} icon={CreditCard} helper="Custos e despesas" />
        <MetricCard label="Saldo" value={formatCurrency(data.summary.balance)} icon={Landmark} helper="Fluxo atual" />
        <MetricCard label="Atrasados" value={formatCurrency(data.summary.overdue)} icon={TriangleAlert} helper="Exige atencao" />
      </section>

      <Card>
        <div className="grid gap-3 xl:grid-cols-[1fr_0.5fr_0.5fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
            <Input className="pl-10" placeholder="Buscar por descricao" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <Select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">Todos os tipos</option>
            <option value="INCOME">Entradas</option>
            <option value="EXPENSE">Saidas</option>
          </Select>
          <Select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Todos os status</option>
            <option value="PENDING">Pendentes</option>
            <option value="PAID">Pagos</option>
            <option value="OVERDUE">Atrasados</option>
          </Select>
        </div>
      </Card>

      {filteredItems.length ? (
        <Card>
          <Table headers={["Descricao", "Tipo", "Categoria", "Vencimento", "Status", "Valor", "Acoes"]}>
            {filteredItems.map((transaction) => (
              <tr key={transaction.id}>
                <td className="px-4 py-4">
                  <p className="font-semibold">{transaction.description}</p>
                  <p className="text-sm text-muted-foreground">{transaction.sale?.customer?.name ?? transaction.notes}</p>
                </td>
                <td className="px-4 py-4 text-sm">{transactionTypeLabels[transaction.type]}</td>
                <td className="px-4 py-4 text-sm">{transaction.category}</td>
                <td className="px-4 py-4 text-sm text-muted-foreground">{formatDate(transaction.dueDate)}</td>
                <td className="px-4 py-4">
                  <Badge tone={getTone(transaction.status)}>{financialStatusLabels[transaction.status]}</Badge>
                </td>
                <td className="px-4 py-4 font-semibold">{formatCurrency(transaction.amount)}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    {transaction.status !== "PAID" ? (
                      <Button variant="ghost" onClick={() => payMutation.mutate(transaction.id)}>
                        <CheckCircle2 className="h-4 w-4" />
                      </Button>
                    ) : null}
                    {!transaction.saleId ? (
                      <>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setSelectedTransaction(transaction);
                            reset({
                              description: transaction.description,
                              type: transaction.type,
                              category: transaction.category,
                              amount: transaction.amount,
                              dueDate: transaction.dueDate.slice(0, 10),
                              paymentDate: transaction.paymentDate?.slice(0, 10) ?? "",
                              status: transaction.status,
                              notes: transaction.notes ?? "",
                            });
                            setOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" onClick={() => setTransactionToDelete(transaction)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </Card>
      ) : (
        <EmptyState title="Nenhum lancamento encontrado" description="Crie um novo lancamento ou ajuste os filtros atuais." />
      )}

      <Modal open={open} title={selectedTransaction ? "Editar lancamento" : "Novo lancamento"} onClose={() => setOpen(false)}>
        <form
          className="grid gap-4 md:grid-cols-2"
          onSubmit={handleSubmit(async (values) => {
            await saveMutation.mutateAsync(financeSchema.parse(values));
          })}
        >
          <Input label="Descricao" className="md:col-span-2" error={errors.description?.message} {...register("description")} />
          <Select label="Tipo" error={errors.type?.message} {...register("type")}>
            <option value="INCOME">Entrada</option>
            <option value="EXPENSE">Saida</option>
          </Select>
          <Input label="Categoria" error={errors.category?.message} {...register("category")} />
          <Input label="Valor" type="number" step="0.01" error={errors.amount?.message} {...register("amount")} />
          <Input label="Vencimento" type="date" error={errors.dueDate?.message} {...register("dueDate")} />
          <Input label="Pagamento" type="date" error={errors.paymentDate?.message} {...register("paymentDate")} />
          <Select label="Status" error={errors.status?.message} {...register("status")}>
            <option value="PENDING">Pendente</option>
            <option value="PAID">Pago</option>
            <option value="OVERDUE">Atrasado</option>
          </Select>
          <Input label="Observacao" className="md:col-span-2" error={errors.notes?.message} {...register("notes")} />
          <div className="md:col-span-2 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting || saveMutation.isPending}>
              Salvar lancamento
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(transactionToDelete)}
        title="Remover lancamento"
        description={`Deseja excluir o lancamento ${transactionToDelete?.description}?`}
        onClose={() => setTransactionToDelete(null)}
        onConfirm={() => {
          if (transactionToDelete) {
            deleteMutation.mutate(transactionToDelete.id);
          }
        }}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
