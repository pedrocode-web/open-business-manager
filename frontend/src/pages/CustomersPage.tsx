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
import { customersService } from "@/services/api";
import type { Customer } from "@/types";
import { formatDate, recordStatusLabels } from "@/utils/format";

const customerSchema = z.object({
  name: z.string().min(3, "Informe o nome"),
  email: z.string().email("Informe um e-mail valido").or(z.literal("")),
  phone: z.string().min(8, "Informe um telefone valido").or(z.literal("")),
  document: z.string().min(11, "Informe um CPF ou CNPJ valido"),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type CustomerForm = z.infer<typeof customerSchema>;

export const CustomersPage = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["customers", page, search, status],
    queryFn: () => customersService.list({ page, pageSize: 8, search, status: status || undefined }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      status: "ACTIVE",
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload: CustomerForm) =>
      selectedCustomer ? customersService.update(selectedCustomer.id, payload) : customersService.create(payload),
    onSuccess: () => {
      toast.success(selectedCustomer ? "Cliente atualizado com sucesso" : "Cliente criado com sucesso");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      setOpen(false);
      setSelectedCustomer(null);
      reset({ status: "ACTIVE" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => customersService.delete(id),
    onSuccess: () => {
      toast.success("Cliente removido com sucesso");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      setCustomerToDelete(null);
    },
  });

  const openCreateModal = () => {
    setSelectedCustomer(null);
    reset({
      name: "",
      email: "",
      phone: "",
      document: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      status: "ACTIVE",
    });
    setOpen(true);
  };

  const openEditModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    reset({
      name: customer.name,
      email: customer.email ?? "",
      phone: customer.phone ?? "",
      document: customer.document,
      address: customer.address ?? "",
      city: customer.city ?? "",
      state: customer.state ?? "",
      zipCode: customer.zipCode ?? "",
      status: customer.status,
    });
    setOpen(true);
  };

  const mobileCards = useMemo(
    () =>
      data?.items.map((customer) => (
        <Card key={customer.id} className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold">{customer.name}</p>
              <p className="text-sm text-muted-foreground">{customer.email || "Sem e-mail"}</p>
            </div>
            <Badge tone={customer.status === "ACTIVE" ? "success" : "warning"}>
              {recordStatusLabels[customer.status]}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
            <span>{customer.document}</span>
            <span>{formatDate(customer.createdAt)}</span>
          </div>
          <div className="flex gap-2">
            <Link to={`/customers/${customer.id}`} className="flex-1">
              <Button variant="secondary" className="w-full">
                <Eye className="h-4 w-4" />
                Ver
              </Button>
            </Link>
            <Button variant="ghost" onClick={() => openEditModal(customer)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" onClick={() => setCustomerToDelete(customer)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )),
    [data?.items],
  );

  if (isLoading || !data) {
    return <Loading text="Carregando base de clientes..." />;
  }

  return (
    <div className="space-y-6">
      <PageIntro
        title="Clientes"
        description="Controle completo da carteira comercial com busca, filtros, detalhes e historico."
        action={
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Novo cliente
          </Button>
        }
      />

      <Card>
        <div className="grid gap-3 md:grid-cols-[1.2fr_0.7fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Buscar por nome, e-mail ou CPF/CNPJ"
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
        </div>
      </Card>

      {data.items.length ? (
        <Card>
          <Table
            headers={["Cliente", "Contato", "Documento", "Status", "Criado em", "Acoes"]}
            mobileCards={mobileCards}
          >
            {data.items.map((customer) => (
              <tr key={customer.id}>
                <td className="px-4 py-4">
                  <p className="font-semibold">{customer.name}</p>
                  <p className="text-sm text-muted-foreground">{customer.city || "Cidade nao informada"}</p>
                </td>
                <td className="px-4 py-4 text-sm text-muted-foreground">
                  <p>{customer.email || "Sem e-mail"}</p>
                  <p>{customer.phone || "Sem telefone"}</p>
                </td>
                <td className="px-4 py-4 text-sm">{customer.document}</td>
                <td className="px-4 py-4">
                  <Badge tone={customer.status === "ACTIVE" ? "success" : "warning"}>
                    {recordStatusLabels[customer.status]}
                  </Badge>
                </td>
                <td className="px-4 py-4 text-sm text-muted-foreground">{formatDate(customer.createdAt)}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <Link to={`/customers/${customer.id}`}>
                      <Button variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button variant="ghost" onClick={() => openEditModal(customer)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" onClick={() => setCustomerToDelete(customer)}>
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
          title="Nenhum cliente encontrado"
          description="Ajuste os filtros ou cadastre um novo cliente para alimentar o CRM."
          actionLabel="Cadastrar cliente"
          onAction={openCreateModal}
        />
      )}

      <Modal open={open} title={selectedCustomer ? "Editar cliente" : "Novo cliente"} onClose={() => setOpen(false)}>
        <form
          className="grid gap-4 md:grid-cols-2"
          onSubmit={handleSubmit(async (values) => {
            await createMutation.mutateAsync(values);
          })}
        >
          <Input label="Nome" error={errors.name?.message} {...register("name")} />
          <Input label="E-mail" error={errors.email?.message} {...register("email")} />
          <Input label="Telefone" error={errors.phone?.message} {...register("phone")} />
          <Input label="CPF/CNPJ" error={errors.document?.message} {...register("document")} />
          <Input label="Endereco" error={errors.address?.message} {...register("address")} />
          <Input label="Cidade" error={errors.city?.message} {...register("city")} />
          <Input label="Estado" error={errors.state?.message} {...register("state")} />
          <Input label="CEP" error={errors.zipCode?.message} {...register("zipCode")} />
          <Select label="Status" error={errors.status?.message} {...register("status")}>
            <option value="ACTIVE">Ativo</option>
            <option value="INACTIVE">Inativo</option>
          </Select>
          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting || createMutation.isPending}>
              Salvar cliente
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(customerToDelete)}
        title="Remover cliente"
        description={`Tem certeza que deseja excluir ${customerToDelete?.name}? Esta acao nao pode ser desfeita.`}
        onClose={() => setCustomerToDelete(null)}
        onConfirm={() => {
          if (customerToDelete) {
            deleteMutation.mutate(customerToDelete.id);
          }
        }}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
