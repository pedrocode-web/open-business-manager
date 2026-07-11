import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Lock, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";

const loginSchema = z.object({
  email: z.string().email("Informe um e-mail valido"),
  password: z.string().min(6, "A senha precisa ter ao menos 6 caracteres"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, user } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "admin@admin.com",
      password: "admin123",
    },
  });

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (values: LoginFormData) => {
    await login(values.email, values.password);
    toast.success("Bem-vindo ao Open Business Manager");
    navigate(location.state?.from?.pathname ?? "/dashboard", { replace: true });
  };

  return (
    <div className="grid min-h-screen bg-hero xl:grid-cols-[1.15fr_0.85fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 px-10 py-12 text-white xl:flex xl:flex-col xl:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(45,212,191,0.25),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(249,115,22,0.22),transparent_28%)]" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
            <Building2 className="h-8 w-8 text-teal-300" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/60">ERP Open Source</p>
            <h1 className="text-2xl font-extrabold">Open Business Manager</h1>
          </div>
        </div>

        <div className="relative z-10 max-w-xl">
          <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/80 backdrop-blur">
            Sistema empresarial completo, responsivo e pronto para portfolio
          </span>
          <h2 className="mt-6 text-5xl font-extrabold leading-tight">
            Controle clientes, estoque, vendas e financeiro em uma experiencia SaaS real.
          </h2>
          <p className="mt-6 text-lg text-white/70">
            Dashboard moderno, permissoes por papel, automacao entre modulos e visual premium para pequenas e medias empresas.
          </p>
        </div>

        <div className="relative z-10 grid gap-4 md:grid-cols-3">
          {[
            { label: "Seguranca", value: "JWT + bcrypt", icon: ShieldCheck },
            { label: "Relatorios", value: "Graficos vivos", icon: Building2 },
            { label: "Acesso", value: "100% responsivo", icon: Lock },
          ].map((item) => (
            <div key={item.label} className="rounded-[28px] border border-white/15 bg-white/10 p-5 backdrop-blur">
              <item.icon className="h-6 w-6 text-teal-300" />
              <p className="mt-6 text-xs uppercase tracking-[0.3em] text-white/60">{item.label}</p>
              <p className="mt-2 text-lg font-bold">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center p-4 md:p-8">
        <div className="surface w-full max-w-lg p-6 md:p-8">
          <div className="mb-8 flex items-center gap-4 xl:hidden">
            <div className="rounded-3xl bg-primary/10 p-4 text-primary">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">ERP Open Source</p>
              <h1 className="text-2xl font-extrabold">Open Business Manager</h1>
            </div>
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-primary">Acesso seguro</p>
            <h2 className="mt-3 text-3xl font-extrabold">Entrar no painel empresarial</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Use a conta seed de administrador para explorar o sistema completo.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <Input label="E-mail" placeholder="admin@admin.com" error={errors.email?.message} {...register("email")} />
            <Input label="Senha" type="password" placeholder="Digite sua senha" error={errors.password?.message} {...register("password")} />

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Recuperacao de senha ilustrativa</span>
              <button type="button" className="font-semibold text-primary transition hover:opacity-80">
                Esqueci minha senha
              </button>
            </div>

            <Button type="submit" className="h-12 w-full text-base" isLoading={isSubmitting}>
              Entrar no sistema
            </Button>
          </form>

          <div className="mt-8 rounded-[28px] border border-border/70 bg-muted/50 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Login padrao</p>
            <div className="mt-3 space-y-1 text-sm">
              <p>
                <strong>E-mail:</strong> admin@admin.com
              </p>
              <p>
                <strong>Senha:</strong> admin123
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Desenvolvido por Pedro Vasques • <a href="https://www.pedrovasques.com/" className="font-semibold text-primary">pedrovasques.com</a>
          </p>
        </div>
      </section>
    </div>
  );
};
