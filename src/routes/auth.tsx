import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { LogoMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Dutra Laticínios" },
      { name: "description", content: "Acesse o sistema de gestão da Dutra Laticínios." },
      { property: "og:title", content: "Entrar — Dutra Laticínios" },
      { property: "og:description", content: "Acesse o sistema de gestão da Dutra Laticínios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "entrar" | "criar" | "recuperar";

function GoogleLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      if (mode === "entrar") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/dashboard", replace: true });
      } else if (mode === "criar") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) throw error;
        if (data.session) await navigate({ to: "/dashboard", replace: true });
        else setNotice("Conta criada. Abra o link que enviamos para o seu e-mail para confirmar.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setNotice("Enviamos um link para redefinir a senha no seu e-mail.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      toast.error(
        message.includes("Invalid login credentials")
          ? "E-mail ou senha incorretos."
          : message.includes("Email not confirmed")
            ? "Confirme seu e-mail antes de entrar."
            : message.includes("already registered")
              ? "Este e-mail já tem uma conta."
              : "Não foi possível concluir. Confira os dados e tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleOAuth(provider: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      toast.error("Não foi possível entrar. Tente novamente.");
      return;
    }
    if (result.redirected) return;
    await navigate({ to: "/dashboard", replace: true });
  }

  const titles: Record<Mode, string> = {
    entrar: "Entrar no sistema",
    criar: "Criar conta",
    recuperar: "Recuperar senha",
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-3">
          <LogoMark />
          <span className="font-display text-xl font-semibold">Dutra Laticínios</span>
        </div>
        <div>
          <p className="font-display text-4xl leading-tight font-medium">
            Do curral ao caixa, tudo num só lugar.
          </p>
          <p className="mt-4 max-w-md text-sidebar-foreground/70">
            Estoque, clientes, equipe, frota e finanças do laticínio, de um jeito simples.
          </p>
        </div>
        <p className="text-sm text-sidebar-foreground/50">Sistema de gestão</p>
      </div>

      <div className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <LogoMark />
            <span className="font-display text-xl font-semibold">Dutra Laticínios</span>
          </div>
          <h1 className="text-3xl font-semibold text-foreground">{titles[mode]}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "recuperar"
              ? "Informe seu e-mail para receber o link."
              : "Use seu e-mail e senha ou uma conta já existente."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {mode !== "recuperar" && (
              <div className="space-y-1.5">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === "entrar" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}
            {notice && <p className="rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">{notice}</p>}
            <Button type="submit" className="h-10 w-full" disabled={busy}>
              {mode === "entrar" ? "Entrar" : mode === "criar" ? "Criar conta" : "Enviar link"}
            </Button>
          </form>

          {mode !== "recuperar" && (
            <div className="mt-4 space-y-2">
              <Button
                type="button"
                className="h-10 w-full hover:opacity-90"
                style={{ background: "#FFFFFF", border: "1px solid #747775", color: "#1F1F1F" }}
                onClick={() => void handleOAuth("google")}
              >
                <GoogleLogo />
                Continuar com Google
              </Button>
              <Button type="button" variant="outline" className="h-10 w-full" onClick={() => void handleOAuth("lovable")}>
                <LovableMark className="size-[18px]" />
                Continuar com Lovable
              </Button>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2 text-sm">
            {mode === "entrar" && (
              <>
                <button type="button" className="text-left text-primary hover:underline" onClick={() => { setMode("criar"); setNotice(null); }}>
                  Ainda não tem conta? Criar conta
                </button>
                <button type="button" className="text-left text-muted-foreground hover:underline" onClick={() => { setMode("recuperar"); setNotice(null); }}>
                  Esqueci minha senha
                </button>
              </>
            )}
            {mode !== "entrar" && (
              <button type="button" className="text-left text-primary hover:underline" onClick={() => { setMode("entrar"); setNotice(null); }}>
                Já tenho conta. Entrar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
