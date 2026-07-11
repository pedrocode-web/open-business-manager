import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Loading } from "@/components/ui/Loading";
import { PageIntro } from "@/components/ui/PageIntro";
import { Select } from "@/components/ui/Select";
import { settingsService } from "@/services/api";
import { useTheme } from "@/hooks/useTheme";

const settingsSchema = z.object({
  companyName: z.string().min(3, "Informe o nome da empresa"),
  document: z.string().min(14, "Informe o CNPJ"),
  email: z.string().email("Informe um e-mail valido"),
  phone: z.string().min(8, "Informe o telefone"),
  address: z.string().min(5, "Informe o endereco"),
  city: z.string().min(2, "Informe a cidade"),
  state: z.string().min(2, "Informe o estado"),
  zipCode: z.string().min(8, "Informe o CEP"),
  theme: z.enum(["light", "dark", "system"]),
  accentColor: z.string().min(3, "Informe a cor de destaque"),
});

type SettingsForm = z.infer<typeof settingsSchema>;

export const SettingsPage = () => {
  const queryClient = useQueryClient();
  const { setTheme } = useTheme();
  const { data, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: settingsService.get,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
  });

  useEffect(() => {
    if (data) {
      reset({
        companyName: data.companyName,
        document: data.document,
        email: data.email,
        phone: data.phone,
        address: data.address,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        theme: data.theme,
        accentColor: data.accentColor,
      });
    }
  }, [data, reset]);

  const mutation = useMutation({
    mutationFn: (payload: SettingsForm) => settingsService.update(payload),
    onSuccess: (updated) => {
      toast.success("Configuracoes salvas com sucesso");
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      if (updated.theme === "dark" || updated.theme === "light") {
        setTheme(updated.theme);
      }
    },
  });

  if (isLoading || !data) {
    return <Loading text="Carregando configuracoes da empresa..." />;
  }

  const themeValue = watch("theme");

  return (
    <div className="space-y-6">
      <PageIntro
        title="Configuracoes"
        description="Informacoes institucionais, preferencia visual e dados principais da empresa."
      />

      <form
        className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]"
        onSubmit={handleSubmit(async (values) => {
          await mutation.mutateAsync(values);
        })}
      >
        <Card className="grid gap-4 md:grid-cols-2">
          <Input label="Nome da empresa" error={errors.companyName?.message} {...register("companyName")} />
          <Input label="CNPJ" error={errors.document?.message} {...register("document")} />
          <Input label="E-mail" error={errors.email?.message} {...register("email")} />
          <Input label="Telefone" error={errors.phone?.message} {...register("phone")} />
          <Input label="Endereco" className="md:col-span-2" error={errors.address?.message} {...register("address")} />
          <Input label="Cidade" error={errors.city?.message} {...register("city")} />
          <Input label="Estado" error={errors.state?.message} {...register("state")} />
          <Input label="CEP" error={errors.zipCode?.message} {...register("zipCode")} />
        </Card>

        <div className="space-y-6">
          <Card className="space-y-4">
            <h3 className="text-lg font-bold">Preferencias visuais</h3>
            <Select label="Tema" error={errors.theme?.message} {...register("theme")}>
              <option value="light">Claro</option>
              <option value="dark">Escuro</option>
              <option value="system">Sistema</option>
            </Select>
            <Input label="Cor de destaque" error={errors.accentColor?.message} {...register("accentColor")} />
            <div className="rounded-3xl bg-muted/50 p-4 text-sm text-muted-foreground">
              Tema atual configurado: <strong className="text-foreground">{themeValue}</strong>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-lg font-bold">Status do projeto</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>ERP responsivo com tema claro/escuro e permissoes por perfil.</li>
              <li>Backend integrado a PostgreSQL com Prisma e autenticacao JWT.</li>
              <li>Projeto desenvolvido por Pedro Vasques para portfolio open source.</li>
            </ul>
            <Button type="submit" className="w-full" isLoading={isSubmitting || mutation.isPending}>
              Salvar configuracoes
            </Button>
          </Card>
        </div>
      </form>
    </div>
  );
};
