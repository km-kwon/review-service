"use client";

import { useState } from "react";
import {
  Download,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Trash2,
  UserRoundSearch
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { StatusPill } from "@/components/ui/status-pill";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import type { ApplicantProfile, EpisodeCard } from "@/lib/schemas";

type RunState = "idle" | "running" | "success" | "error";
type ProfileArrayKey =
  | "recurring_patterns"
  | "signature_phrases"
  | "weakness_frames"
  | "differentiators";

export function ProfileClient({
  initialProfile,
  episodeCards
}: {
  initialProfile: ApplicantProfile;
  episodeCards: EpisodeCard[];
}) {
  const [profile, setProfile] = useState(initialProfile);
  const [status, setStatus] = useState<RunState>("idle");
  const [error, setError] = useState("");

  async function analyzeAgain() {
    setStatus("running");
    setError("");
    const response = await apiFetch("/api/profile/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        episodeCards
      })
    });
    const payload = await response.json();

    if (!response.ok) {
      setStatus("error");
      setError(payload.error ?? "Profile analysis failed");
      return;
    }

    setProfile(payload.profile);
    setStatus("success");
  }

  async function deleteData() {
    const confirmed = window.confirm(
      "Delete demo workspace data and reset to seed data? Supabase mode deletes rows for the current user."
    );
    if (!confirmed) return;

    setStatus("running");
    await apiFetch("/api/user/delete", { method: "POST" });
    setStatus("success");
    window.location.reload();
  }

  function updateArray(key: ProfileArrayKey, value: string) {
    setProfile((current) => ({
      ...current,
      [key]: value
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean)
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Applicant profile</p>
          <h2 className="text-2xl font-semibold tracking-normal">지원자의 반복 패턴과 차별점</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={analyzeAgain} disabled={status === "running"}>
            {status === "running" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Analyze profile again
          </Button>
          <Button variant="outline" asChild>
            <a href="/api/user/export">
              <Download className="h-4 w-4" />
              Export data
            </a>
          </Button>
          <Button variant="outline" onClick={deleteData}>
            <Trash2 className="h-4 w-4" />
            Delete/reset
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle>Core persona</CardTitle>
                <CardDescription>AI가 도출한 문장은 직접 편집한 뒤 지원서 톤에 반영합니다.</CardDescription>
              </div>
              <StatusPill status={status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Persona statement</Label>
              <Textarea
                className="mt-2 min-h-28 text-base"
                value={profile.core_persona}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    core_persona: event.target.value
                  }))
                }
              />
            </div>
            <EditableList
              label="Recurring traits"
              values={profile.recurring_patterns}
              onChange={(value) => updateArray("recurring_patterns", value)}
            />
            <EditableList
              label="Signature phrases"
              values={profile.signature_phrases}
              onChange={(value) => updateArray("signature_phrases", value)}
            />
            <EditableList
              label="Weakness frames"
              values={profile.weakness_frames}
              onChange={(value) => updateArray("weakness_frames", value)}
            />
            <EditableList
              label="Interview-safe differentiators"
              values={profile.differentiators}
              onChange={(value) => updateArray("differentiators", value)}
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Evidence coverage</CardTitle>
              <CardDescription>프로필은 경험 카드에서 반복되는 증거만 사용해야 합니다.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {episodeCards.slice(0, 5).map((card) => (
                <div key={card.id} className="rounded-md border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{card.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{card.one_line_summary}</p>
                    </div>
                    <Badge variant={card.status === "confirmed" ? "default" : "amber"}>
                      {card.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Risk guardrails</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-900">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                회사 사실, 수치, 감정, 역할 범위는 사용자가 제공한 근거가 있을 때만 씁니다.
              </div>
              <div className="flex gap-2 rounded-md border p-3">
                <UserRoundSearch className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                면접에서 다시 물어도 설명 가능한 디테일을 우선 보존합니다.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function EditableList({
  label,
  values,
  onChange
}: {
  label: string;
  values: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Textarea
        className="mt-2 min-h-28"
        value={values.join("\n")}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
