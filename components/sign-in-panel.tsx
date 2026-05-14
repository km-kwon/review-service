"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, KeyRound, Loader2, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill } from "@/components/ui/status-pill";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const SignInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

type SignInValues = z.infer<typeof SignInSchema>;

export function SignInPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [status, setStatus] = useState<"idle" | "running" | "success" | "error">("idle");
  const [message, setMessage] = useState("Demo credentials work without Supabase keys.");
  const form = useForm<SignInValues>({
    resolver: zodResolver(SignInSchema),
    defaultValues: {
      email: "demo@applicantos.local",
      password: "applicantos"
    }
  });

  async function onSubmit(values: SignInValues) {
    setStatus("running");
    setMessage("세션을 준비하고 있습니다.");
    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      window.localStorage.setItem(
        "applicantos-demo-session",
        JSON.stringify({ email: values.email, created_at: new Date().toISOString() })
      );
      setStatus("success");
      setMessage("Demo session ready.");
      router.push("/dashboard");
      return;
    }

    const result =
      mode === "signin"
        ? await supabase.auth.signInWithPassword(values)
        : await supabase.auth.signUp(values);

    if (result.error) {
      setStatus("error");
      setMessage(result.error.message);
      return;
    }

    setStatus("success");
    setMessage(mode === "signup" ? "Check your email if confirmation is enabled." : "Signed in.");
    router.push("/dashboard");
  }

  return (
    <Card className="w-full max-w-xl shadow-workspace">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>
              개인 이력, 경험 카드, 지원서 초안을 한 작업공간에서 관리합니다.
            </CardDescription>
          </div>
          <StatusPill status={status} />
        </div>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...form.register("email")} />
            {form.formState.errors.email ? (
              <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" {...form.register("password")} />
            {form.formState.errors.password ? (
              <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
            ) : null}
          </div>
          <div className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
            {message}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={status === "running"}>
              {status === "running" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {mode === "signin" ? "Sign in" : "Create account"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            >
              {mode === "signin" ? <UserPlus className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              {mode === "signin" ? "Use sign up" : "Use sign in"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
