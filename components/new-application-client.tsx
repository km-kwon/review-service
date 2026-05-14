"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { BriefcaseBusiness, Loader2, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { ApplicationCreateRequestSchema } from "@/lib/schemas";

type ApplicationCreateValues = z.infer<typeof ApplicationCreateRequestSchema>;

export function NewApplicationClient() {
  const router = useRouter();
  const [error, setError] = useState("");
  const form = useForm<ApplicationCreateValues>({
    resolver: zodResolver(ApplicationCreateRequestSchema),
    defaultValues: {
      company: "넥스트커리어",
      role: "Product Operations Intern",
      jd_text:
        "고객 피드백 분석, 리뷰 운영 프로세스 개선, 데이터 기반 우선순위 제안, 제품/CS/마케팅 팀과의 협업 경험을 우대합니다.",
      prompts: [
        {
          prompt_text: "지원 직무와 관련된 본인의 강점과 경험을 설명해 주세요.",
          character_limit: 700
        },
        {
          prompt_text: "협업 과정에서 어려움을 해결한 경험을 설명해 주세요.",
          character_limit: 700
        }
      ]
    }
  });
  const prompts = useFieldArray({
    control: form.control,
    name: "prompts"
  });

  async function onSubmit(values: ApplicationCreateValues) {
    setError("");
    const response = await apiFetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error ?? "Application create failed");
      return;
    }

    window.localStorage.setItem(
      `applicantos-project-${payload.project.id}`,
      JSON.stringify(payload.project)
    );
    router.push(`/applications/${payload.project.id}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-muted-foreground">New application</p>
        <h2 className="text-2xl font-semibold tracking-normal">회사/JD와 문항 등록</h2>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Application project</CardTitle>
            <CardDescription>
              이 정보가 전략, 초안, 평가, 면접 대비의 기준 컨텍스트가 됩니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="company">Company</Label>
                <Input id="company" className="mt-2" {...form.register("company")} />
                {form.formState.errors.company ? (
                  <p className="mt-1 text-xs text-destructive">{form.formState.errors.company.message}</p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="role">Role</Label>
                <Input id="role" className="mt-2" {...form.register("role")} />
                {form.formState.errors.role ? (
                  <p className="mt-1 text-xs text-destructive">{form.formState.errors.role.message}</p>
                ) : null}
              </div>
            </div>
            <div>
              <Label htmlFor="jd_text">JD / hiring notice text</Label>
              <Textarea id="jd_text" className="mt-2 min-h-56" {...form.register("jd_text")} />
              {form.formState.errors.jd_text ? (
                <p className="mt-1 text-xs text-destructive">{form.formState.errors.jd_text.message}</p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle>Prompts</CardTitle>
                <CardDescription>문항과 글자 수 제한을 함께 저장합니다.</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                title="Add prompt"
                onClick={() =>
                  prompts.append({
                    prompt_text: "",
                    character_limit: 700
                  })
                }
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {prompts.fields.map((field, index) => (
              <div key={field.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between gap-2">
                  <Label>Prompt {index + 1}</Label>
                  {prompts.fields.length > 1 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title="Remove prompt"
                      onClick={() => prompts.remove(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  ) : null}
                </div>
                <Textarea
                  className="mt-2 min-h-28"
                  {...form.register(`prompts.${index}.prompt_text`)}
                />
                <div className="mt-3">
                  <Label>Character limit</Label>
                  <Input
                    type="number"
                    className="mt-2"
                    {...form.register(`prompts.${index}.character_limit`, {
                      valueAsNumber: true
                    })}
                  />
                </div>
              </div>
            ))}
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <BriefcaseBusiness className="h-4 w-4" />
              )}
              Create workspace
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
