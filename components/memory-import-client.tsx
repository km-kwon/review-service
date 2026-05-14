"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  SearchCheck,
  UploadCloud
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
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill } from "@/components/ui/status-pill";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import type { EpisodeCard } from "@/lib/schemas";

type SourceDocument = {
  id: string;
  file_name: string;
  status: string;
  created_at: string;
};

type RunState = "idle" | "running" | "success" | "error";

export function MemoryImportClient({
  sourceDocuments
}: {
  sourceDocuments: SourceDocument[];
}) {
  const [documents, setDocuments] = useState(sourceDocuments);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([]);
  const [rawText, setRawText] = useState(
    "프로젝트에서 고객 리뷰와 CS 메모를 분류해 반복 이슈를 찾고, 팀 회의에서 우선순위를 합의한 경험이 있습니다."
  );
  const [uploadStatus, setUploadStatus] = useState<RunState>("idle");
  const [extractStatus, setExtractStatus] = useState<RunState>("idle");
  const [error, setError] = useState("");
  const [needsUserInput, setNeedsUserInput] = useState<string[]>([]);
  const [cards, setCards] = useState<EpisodeCard[]>([]);

  const canExtract = useMemo(
    () => rawText.trim().length > 0 || selectedDocumentIds.length > 0,
    [rawText, selectedDocumentIds]
  );

  async function uploadFile(file: File | undefined) {
    if (!file) return;
    setUploadStatus("running");
    setError("");
    const form = new FormData();
    form.append("file", file);

    const response = await apiFetch("/api/documents/upload", {
      method: "POST",
      body: form
    });
    const payload = await response.json();

    if (!response.ok) {
      setUploadStatus("error");
      setError(payload.error ?? "Upload failed");
      return;
    }

    setUploadStatus("success");
    setDocuments((current) => [payload.document, ...current]);
    setSelectedDocumentIds((current) => [payload.document.id, ...current]);
  }

  async function extractCards() {
    setExtractStatus("running");
    setError("");
    const response = await apiFetch("/api/episodes/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rawText,
        sourceDocumentIds: selectedDocumentIds
      })
    });
    const payload = await response.json();

    if (!response.ok) {
      setExtractStatus("error");
      setError(payload.error ?? "Extraction failed");
      return;
    }

    setCards(payload.cards);
    setNeedsUserInput(payload.needs_user_input ?? []);
    setExtractStatus("success");
  }

  function updateCard(index: number, key: keyof EpisodeCard, value: string) {
    setCards((current) =>
      current.map((card, cardIndex) =>
        cardIndex === index ? { ...card, [key]: value } : card
      )
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">Memory import</p>
        <h2 className="text-2xl font-semibold tracking-normal">이력서와 프로젝트 기록을 경험 카드로 바꾸기</h2>
      </div>

      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle>Upload source</CardTitle>
                  <CardDescription>resume, old essays, markdown, project notes</CardDescription>
                </div>
                <StatusPill status={uploadStatus} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Label
                htmlFor="source-file"
                className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed bg-muted/30 p-6 text-center"
              >
                {uploadStatus === "running" ? (
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                ) : (
                  <UploadCloud className="h-8 w-8 text-primary" />
                )}
                <span className="mt-3 text-sm font-medium">Choose file</span>
                <span className="mt-1 text-xs text-muted-foreground">
                  Stored privately in Supabase Storage when configured
                </span>
              </Label>
              <Input
                id="source-file"
                type="file"
                accept=".txt,.md,.pdf,.doc,.docx,.json"
                className="hidden"
                onChange={(event) => uploadFile(event.target.files?.[0])}
              />
              {documents.length ? (
                <div className="space-y-2">
                  {documents.map((document) => (
                    <label
                      key={document.id}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-md border p-3 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="truncate">{document.file_name}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <Badge variant="secondary">{document.status}</Badge>
                        <input
                          type="checkbox"
                          checked={selectedDocumentIds.includes(document.id)}
                          onChange={(event) => {
                            setSelectedDocumentIds((current) =>
                              event.target.checked
                                ? [...current, document.id]
                                : current.filter((id) => id !== document.id)
                            );
                          }}
                        />
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={FileText}
                  title="No uploaded sources"
                  description="Upload a resume or notes file, or paste text below to start extraction."
                  className="min-h-36"
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Paste experience text</CardTitle>
              <CardDescription>원문은 서버 콘솔에 기록하지 않습니다.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={rawText}
                onChange={(event) => setRawText(event.target.value)}
                className="min-h-44"
                placeholder="프로젝트 메모, 이전 자소서, 회고 내용을 붙여넣으세요."
              />
              <Button onClick={extractCards} disabled={!canExtract || extractStatus === "running"}>
                {extractStatus === "running" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <SearchCheck className="h-4 w-4" />
                )}
                Extract episode cards
              </Button>
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle>Extraction result</CardTitle>
                <CardDescription>AI 초안은 모두 사용자가 직접 수정할 수 있습니다.</CardDescription>
              </div>
              <StatusPill status={extractStatus} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {needsUserInput.length ? (
              <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <p className="font-medium">Needs user input</p>
                <ul className="mt-2 list-inside list-disc space-y-1">
                  {needsUserInput.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {cards.length ? (
              <div className="space-y-4">
                {cards.map((card, index) => (
                  <div key={card.id ?? index} className="rounded-lg border bg-card p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Badge variant="indigo">{card.code}</Badge>
                      <Badge variant="amber">draft</Badge>
                    </div>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      <Field
                        label="Title"
                        value={card.title}
                        onChange={(value) => updateCard(index, "title", value)}
                      />
                      <Field
                        label="Period"
                        value={card.period}
                        onChange={(value) => updateCard(index, "period", value)}
                      />
                    </div>
                    <Field
                      label="One-line summary"
                      value={card.one_line_summary}
                      onChange={(value) => updateCard(index, "one_line_summary", value)}
                      className="mt-3"
                    />
                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                      <LongField
                        label="Situation"
                        value={card.situation}
                        onChange={(value) => updateCard(index, "situation", value)}
                      />
                      <LongField
                        label="Action"
                        value={card.action}
                        onChange={(value) => updateCard(index, "action", value)}
                      />
                      <LongField
                        label="Task/problem"
                        value={card.task_or_problem}
                        onChange={(value) => updateCard(index, "task_or_problem", value)}
                      />
                      <LongField
                        label="Result"
                        value={card.result}
                        onChange={(value) => updateCard(index, "result", value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Plus}
                title="No extraction yet"
                description="Upload or paste source material, then run extraction to create draft cards."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  className
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      <Input className="mt-2" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function LongField({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Textarea className="mt-2 min-h-32" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
