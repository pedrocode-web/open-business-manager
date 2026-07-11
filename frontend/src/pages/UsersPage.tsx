import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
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
import { Modal } from "@/components/ui/Modal";
import { PageIntro } from "@/components/ui/PageIntro";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { usePermissions } from "@/hooks/usePermissions";
import { usersService } from "@/services/api";
import type { User } from "@/types";
import { formatDate, recordStatusLabels, roleLabels } from "@/utils/format";

const userSchema = z.object({
  name: z.string().min(3, "Informe o nome"),
  email: z.string().email("Informe um e-mail valido"),
  password: z.string().min(6, "A senha precisa ter ao menos 6 caracteres"),
  role: z.enum(["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"]),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type UserForm = z.infer<typeof userSchema>;

export const UsersPage = () => {
  const { canAccess } = usePermissions();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["users", page],
    queryFn: () => usersService.list({ page, pageSize: 8 }),
    enabled: canAccess("ADMIN"),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      role: "EMPLOYEE",
      status: "ACTIVE",
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload: UserForm) =>
      selectedUser ? usersService.update(selectedUser.id, payload) : usersService.create(payload),
    onSuccess: () => {
      toast.success(selectedUser ? "Usuario atualizado com sucesso" : "Usuario criado com sucesso");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setOpen(false);
      setSelectedUser(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersService.delete(id),
    onSuccess: () => {
      toast.success("Usuario desativado com sucesso");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setUserToDelete(null);
    },
  });

  if (!canAccess("ADMIN")) {
    return <EmptyState title="Acesso exclusivo do administrador" description="Somente o perfil Admin pode gerenciar usuarios e permissoes." />;
  }

  if (isLoading || !data) {
    return <Loading text="Carregando usuarios e permissoes..." />;
  }

  return (
    <div className="space-y-6">
      <PageIntro
        title="Usuarios e permissoes"
        description="Gerencie acessos por papel, status e seguranca da equipe."
        action={
          <Button
            onClick={() => {
              setSelectedUser(null);
              reset({ name: "", email: "", password: "", role: "EMPLOYEE", status: "ACTIVE" });
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Novo usuario
          </Button>
        }
      />

      <Card>
        <Table headers={["Usuario", "Permissao", "Status", "Criado em", "Acoes"]}>
          {data.items.map((user) => (
            <tr key={user.id}>
              <td className="px-4 py-4">
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </td>
              <td className="px-4 py-4 text-sm">{roleLabels[user.role]}</td>
              <td className="px-4 py-4">
                <Badge tone={user.status === "ACTIVE" ? "success" : "warning"}>{recordStatusLabels[user.status]}</Badge>
              </td>
              <td className="px-4 py-4 text-sm text-muted-foreground">{formatDate(user.createdAt)}</td>
              <td className="px-4 py-4">
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSelectedUser(user);
                      reset({
                        name: user.name,
                        email: user.email,
                        password: "",
                        role: user.role,
                        status: user.status,
                      });
                      setOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" onClick={() => setUserToDelete(user)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
        <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
      </Card>

      <Modal open={open} title={selectedUser ? "Editar usuario" : "Novo usuario"} onClose={() => setOpen(false)}>
        <form
          className="grid gap-4 md:grid-cols-2"
          onSubmit={handleSubmit(async (values) => {
            await saveMutation.mutateAsync(values);
          })}
        >
          <Input label="Nome" error={errors.name?.message} {...register("name")} />
          <Input label="E-mail" error={errors.email?.message} {...register("email")} />
          <Input label="Senha" type="password" error={errors.password?.message} {...register("password")} />
          <Select label="Permissao" error={errors.role?.message} {...register("role")}>
            <option value="ADMIN">Admin</option>
            <option value="MANAGER">Manager</option>
            <option value="EMPLOYEE">Employee</option>
            <option value="VIEWER">Viewer</option>
          </Select>
          <Select label="Status" error={errors.status?.message} {...register("status")}>
            <option value="ACTIVE">Ativo</option>
            <option value="INACTIVE">Inativo</option>
          </Select>
          <div className="md:col-span-2 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting || saveMutation.isPending}>
              Salvar usuario
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(userToDelete)}
        title="Desativar usuario"
        description={`Deseja desativar ${userToDelete?.name}? O acesso sera bloqueado imediatamente.`}
        onClose={() => setUserToDelete(null)}
        onConfirm={() => {
          if (userToDelete) {
            deleteMutation.mutate(userToDelete.id);
          }
        }}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
