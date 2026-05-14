"use client";

import { useMemo, useState } from "react";
import {
  Edit3,
  Layers3,
  Plus,
  Save,
  Search,
  SlidersHorizontal,
  Trash2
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
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle
} from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill } from "@/components/ui/status-pill";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import type { EpisodeCard } from "@/lib/schemas";

type RunState = "idle" | "running" | "success" | "error";

export function EpisodesClient({ initialCards }: { initialCards: EpisodeCard[] }) {
  const [cards, setCards] = useState(initialCards);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("all");
  const [promptMatch, setPromptMatch] = useState("all");
  const [minScore, setMinScore] = useState(0);
  const [selected, setSelected] = useState<EpisodeCard | null>(null);
  const [status, setStatus] = useState<RunState>("idle");
  const [error, setError] = useState("");

  const tags = useMemo(
    () => Array.from(new Set(cards.flatMap((card) => card.competency_tags))).sort(),
    [cards]
  );
  const promptMatches = useMemo(
    () => Array.from(new Set(cards.flatMap((card) => card.prompt_matches))).sort(),
    [cards]
  );

  const filteredCards = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return cards.filter((card) => {
      const matchesQuery =
        !normalized ||
        [card.title, card.one_line_summary, card.code, card.action, card.result]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      const matchesTag = tag === "all" || card.competency_tags.includes(tag);
      const matchesPrompt =
        promptMatch === "all" || card.prompt_matches.includes(promptMatch);
      return matchesQuery && matchesTag && matchesPrompt && card.distinctiveness_score >= minScore;
    });
  }, [cards, minScore, promptMatch, query, tag]);

  function createCard() {
    const now = new Date().toISOString();
    const draft: EpisodeCard = {
      id: `ep_manual_${Date.now()}`,
      code: `MAN-${cards.length + 1}`,
      title: "새 경험 카드",
      period: "기간 입력",
      one_line_summary: "한 줄 요약을 입력하세요.",
      situation: "상황을 입력하세요.",
      task_or_problem: "해결해야 했던 문제를 입력하세요.",
      action: "본인이 직접 한 행동을 입력하세요.",
      result: "검증 가능한 결과를 입력하세요.",
      competency_tags: ["직무역량"],
      prompt_matches: ["문제해결"],
      distinctiveness_score: 50,
      distinctiveness_reason: "차별성 근거를 입력하세요.",
      details_to_preserve: [],
      risks: [],
      missing_questions: [],
      status: "draft",
      created_at: now,
      updated_at: now
    };
    setCards((current) => [draft, ...current]);
    setSelected(draft);
  }

  async function saveSelected() {
    if (!selected?.id) return;
    setStatus("running");
    setError("");
    const response = await apiFetch(`/api/episodes/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(selected)
    });
    const payload = await response.json();

    if (!response.ok) {
      setStatus("error");
      setError(payload.error ?? "Save failed");
      return;
    }

    setCards((current) =>
      current.map((card) => (card.id === selected.id ? payload.card : card))
    );
    setSelected(payload.card);
    setStatus("success");
  }

  async function deleteSelected() {
    if (!selected?.id) return;
    setStatus("running");
    await apiFetch(`/api/episodes/${selected.id}`, { method: "DELETE" });
    setCards((current) => current.filter((card) => card.id !== selected.id));
    setSelected(null);
    setStatus("success");
  }

  function updateSelected<K extends keyof EpisodeCard>(key: K, value: EpisodeCard[K]) {
    setSelected((current) => (current ? { ...current, [key]: value } : current));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Experience bank</p>
          <h2 className="text-2xl font-semibold tracking-normal">재사용 가능한 경험 카드</h2>
        </div>
        <Button onClick={createCard}>
          <Plus className="h-4 w-4" />
          New card
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle>Search and filter</CardTitle>
              <CardDescription>역량 태그, 문항 매칭, 차별성 점수로 소재를 좁힙니다.</CardDescription>
            </div>
            <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_190px_190px_220px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="pl-9"
                placeholder="Search title, action, result"
              />
            </div>
            <select
              className="h-9 rounded-md border bg-background px-3 text-sm"
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              aria-label="Filter by competency tag"
            >
              <option value="all">All competency tags</option>
              {tags.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select
              className="h-9 rounded-md border bg-background px-3 text-sm"
              value={promptMatch}
              onChange={(event) => setPromptMatch(event.target.value)}
              aria-label="Filter by prompt match"
            >
              <option value="all">All prompt matches</option>
              {promptMatches.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <label className="flex h-9 items-center gap-3 rounded-md border bg-background px-3 text-sm">
              <span className="shrink-0 text-muted-foreground">Score {minScore}+</span>
              <input
                type="range"
                min={0}
                max={100}
                value={minScore}
                onChange={(event) => setMinScore(Number(event.target.value))}
                className="min-w-0 flex-1"
              />
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Episode cards</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredCards.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Tags</TableHead>
                  <TableHead>Prompt match</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Edit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCards.map((card) => (
                  <TableRow key={card.id}>
                    <TableCell className="font-medium">{card.code}</TableCell>
                    <TableCell>
                      <div className="max-w-md">
                        <p className="font-medium">{card.title}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {card.one_line_summary}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex max-w-56 flex-wrap gap-1">
                        {card.competency_tags.map((item) => (
                          <Badge key={item} variant="secondary">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex max-w-56 flex-wrap gap-1">
                        {card.prompt_matches.map((item) => (
                          <Badge key={item} variant="outline">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{card.distinctiveness_score}</TableCell>
                    <TableCell>
                      <Badge variant={card.status === "confirmed" ? "default" : "amber"}>
                        {card.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelected(card)}>
                        <Edit3 className="h-4 w-4" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Layers3}
              title="No cards match"
              description="Clear filters or import source material to add more reusable experiences."
            />
          )}
        </CardContent>
      </Card>

      <Drawer open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DrawerContent>
          <DrawerHeader>
            <div className="flex items-center gap-2">
              <DrawerTitle>{selected?.title ?? "Episode card"}</DrawerTitle>
              <StatusPill status={status} />
            </div>
            <DrawerDescription>카드의 모든 필드는 제출 전 직접 수정할 수 있습니다.</DrawerDescription>
          </DrawerHeader>
          {selected ? (
            <DrawerBody className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Code" value={selected.code} onChange={(value) => updateSelected("code", value)} />
                <Field label="Period" value={selected.period} onChange={(value) => updateSelected("period", value)} />
              </div>
              <Field label="Title" value={selected.title} onChange={(value) => updateSelected("title", value)} />
              <LongField
                label="One-line summary"
                value={selected.one_line_summary}
                onChange={(value) => updateSelected("one_line_summary", value)}
              />
              <LongField label="Situation" value={selected.situation} onChange={(value) => updateSelected("situation", value)} />
              <LongField
                label="Task/problem"
                value={selected.task_or_problem}
                onChange={(value) => updateSelected("task_or_problem", value)}
              />
              <LongField label="Action" value={selected.action} onChange={(value) => updateSelected("action", value)} />
              <LongField label="Result" value={selected.result} onChange={(value) => updateSelected("result", value)} />
              <Field
                label="Competency tags"
                value={selected.competency_tags.join(", ")}
                onChange={(value) =>
                  updateSelected(
                    "competency_tags",
                    value.split(",").map((item) => item.trim()).filter(Boolean)
                  )
                }
              />
              <Field
                label="Prompt matches"
                value={selected.prompt_matches.join(", ")}
                onChange={(value) =>
                  updateSelected(
                    "prompt_matches",
                    value.split(",").map((item) => item.trim()).filter(Boolean)
                  )
                }
              />
              <div className="grid gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
                <Field
                  label="Score"
                  value={selected.distinctiveness_score.toString()}
                  onChange={(value) => updateSelected("distinctiveness_score", Number(value))}
                />
                <LongField
                  label="Distinctiveness reason"
                  value={selected.distinctiveness_reason}
                  onChange={(value) => updateSelected("distinctiveness_reason", value)}
                />
              </div>
              <div>
                <Label>Status</Label>
                <select
                  className="mt-2 h-9 w-full rounded-md border bg-background px-3 text-sm"
                  value={selected.status}
                  onChange={(event) =>
                    updateSelected("status", event.target.value as EpisodeCard["status"])
                  }
                >
                  <option value="draft">draft</option>
                  <option value="confirmed">confirmed</option>
                  <option value="archived">archived</option>
                </select>
              </div>
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <div className="flex flex-wrap gap-2 border-t pt-4">
                <Button onClick={saveSelected} disabled={status === "running"}>
                  <Save className="h-4 w-4" />
                  Save
                </Button>
                <Button variant="destructive" onClick={deleteSelected}>
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </div>
            </DrawerBody>
          ) : null}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

function Field({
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
      <Textarea className="mt-2 min-h-28" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
