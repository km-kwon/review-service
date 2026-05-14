"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck,
  FileText,
  Loader2,
  MessageSquareText,
  PencilLine,
  RefreshCw,
  SearchCheck,
  ShieldCheck,
  Sparkles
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import {
  type ApplicationProject,
  type ApplicationPromptInput,
  type DraftOutput,
  type EpisodeCard,
  type EvaluationOutput,
  type InterviewPrepOutput,
  type PromptStrategy,
  type StrategyOutput
} from "@/lib/schemas";
import { countKoreanChars } from "@/lib/utils";

type RunState = "idle" | "running" | "success" | "error";
type StatusMap = Record<string, RunState>;

export function ApplicationWorkspaceClient({
  initialProject,
  episodeCards,
  initialStrategy,
  initialDrafts,
  initialEvaluations,
  initialInterviewPrep
}: {
  initialProject: ApplicationProject;
  episodeCards: EpisodeCard[];
  initialStrategy?: StrategyOutput;
  initialDrafts: Record<string, DraftOutput>;
  initialEvaluations: Record<string, EvaluationOutput>;
  initialInterviewPrep?: InterviewPrepOutput;
}) {
  const [project, setProject] = useState(initialProject);
  const [strategy, setStrategy] = useState<StrategyOutput | undefined>(initialStrategy);
  const [drafts, setDrafts] = useState<Record<string, DraftOutput>>(initialDrafts);
  const [evaluations, setEvaluations] =
    useState<Record<string, EvaluationOutput>>(initialEvaluations);
  const [interviewPrep, setInterviewPrep] = useState(initialInterviewPrep);
  const [selectedPromptId, setSelectedPromptId] = useState(
    initialProject.prompts[0]?.id ?? ""
  );
  const [statuses, setStatuses] = useState<StatusMap>({});
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem(`applicantos-project-${initialProject.id}`);
    if (saved) {
      setProject(JSON.parse(saved));
    }
  }, [initialProject.id]);

  const selectedPrompt = useMemo(
    () => project.prompts.find((prompt) => prompt.id === selectedPromptId) ?? project.prompts[0],
    [project.prompts, selectedPromptId]
  );

  const selectedDraft = selectedPrompt?.id ? drafts[selectedPrompt.id] : undefined;
  const selectedEvaluation = selectedPrompt?.id ? evaluations[selectedPrompt.id] : undefined;

  function setRunStatus(key: string, value: RunState) {
    setStatuses((current) => ({ ...current, [key]: value }));
  }

  async function runJson<T>(
    key: string,
    url: string,
    body: unknown,
    onSuccess: (payload: T) => void
  ) {
    setRunStatus(key, "running");
    setError("");
    const response = await apiFetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const payload = await response.json();

    if (!response.ok) {
      setRunStatus(key, "error");
      setError(payload.error ?? `${key} failed`);
      return;
    }

    onSuccess(payload);
    setRunStatus(key, "success");
  }

  async function generateStrategyAction() {
    await runJson<{ strategy: StrategyOutput }>(
      "strategy",
      `/api/applications/${project.id}/strategy`,
      { project, episodeCards },
      (payload) => setStrategy(payload.strategy)
    );
  }

  async function generateDraftAction(prompt: ApplicationPromptInput) {
    const promptStrategy = getStrategyForPrompt(prompt);
    await runJson<{ draft: DraftOutput }>(
      `draft-${prompt.id}`,
      `/api/applications/${project.id}/draft`,
      { project, strategy: promptStrategy, episodeCards },
      (payload) => {
        setDrafts((current) => ({ ...current, [payload.draft.prompt_id]: payload.draft }));
        setSelectedPromptId(payload.draft.prompt_id);
      }
    );
  }

  async function humanizeDraftAction(promptId: string) {
    const draft = drafts[promptId];
    if (!draft) return;
    await runJson<{ draft: DraftOutput }>(
      `humanize-${promptId}`,
      `/api/drafts/${promptId}/humanize`,
      { draft, episodeCards },
      (payload) => setDrafts((current) => ({ ...current, [promptId]: payload.draft }))
    );
  }

  async function evaluateDraftAction(prompt: ApplicationPromptInput) {
    if (!prompt.id || !drafts[prompt.id]) return;
    await runJson<{ evaluation: EvaluationOutput }>(
      `evaluate-${prompt.id}`,
      `/api/drafts/${prompt.id}/evaluate`,
      { draft: drafts[prompt.id], prompt, project },
      (payload) =>
        setEvaluations((current) => ({ ...current, [prompt.id!]: payload.evaluation }))
    );
  }

  async function interviewPrepAction() {
    await runJson<{ interviewPrep: InterviewPrepOutput }>(
      "interview",
      `/api/applications/${project.id}/interview-prep`,
      {
        project,
        finalDrafts: Object.values(drafts),
        episodeCards
      },
      (payload) => setInterviewPrep(payload.interviewPrep)
    );
  }

  function getStrategyForPrompt(prompt: ApplicationPromptInput): PromptStrategy {
    const existing = strategy?.prompt_strategies.find(
      (item) => item.prompt_id === prompt.id
    );
    if (existing) return existing;

    const fallbackCards = episodeCards.slice(0, 2);
    return {
      prompt_id: prompt.id ?? "prompt-local",
      prompt_summary: prompt.prompt_text.slice(0, 40),
      true_question: "문항이 실제로 검증하려는 역량을 확인한다.",
      answer_type: "competency",
      target_angle: `${project.role}에 필요한 역량을 실제 경험으로 설명한다.`,
      hook: "경험의 구체 장면에서 시작한다.",
      company_bridge: `${project.company}의 ${project.role} 업무와 연결한다.`,
      ending: "검증 가능한 결과와 적용 방식으로 닫는다.",
      primary_episode_id: fallbackCards[0]?.id,
      secondary_episode_id: fallbackCards[1]?.id,
      selected_episode_ids: fallbackCards.map((card) => card.id).filter(Boolean) as string[],
      evidence_to_use: fallbackCards.flatMap((card) => card.details_to_preserve),
      claims_to_avoid: ["확인되지 않은 성과", "회사 내부 사실 추정"],
      bad_answer_patterns: ["경험이 문항에 직접 답하지 않는 답변"],
      interview_followup_risks: ["본인 역할과 결과 범위를 물을 수 있음"],
      missing_user_inputs: ["전략 생성 후 세부 보완 필요"],
      character_plan: `총 ${prompt.character_limit}자 기준으로 행동 중심 구성`
    };
  }

  function updateDraftContent(promptId: string, content: string) {
    setDrafts((current) => {
      const existing = current[promptId];
      if (!existing) return current;
      return {
        ...current,
        [promptId]: {
          ...existing,
          content,
          character_count: countKoreanChars(content)
        }
      };
    });
  }

  function updateStrategyText(
    promptId: string,
    key: keyof PromptStrategy,
    value: string
  ) {
    setStrategy((current) => {
      if (!current) return current;
      return {
        ...current,
        prompt_strategies: current.prompt_strategies.map((item) => {
          if (item.prompt_id !== promptId) return item;
          if (
            key === "selected_episode_ids" ||
            key === "evidence_to_use" ||
            key === "claims_to_avoid" ||
            key === "missing_user_inputs"
          ) {
            return {
              ...item,
              [key]: value
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
            };
          }
          return { ...item, [key]: value };
        })
      };
    });
  }

  function updateCompanyAnalysis(
    key: keyof StrategyOutput["company_analysis"],
    values: string[]
  ) {
    setStrategy((current) =>
      current
        ? {
            ...current,
            company_analysis: {
              ...current.company_analysis,
              [key]: values
            }
          }
        : current
    );
  }

  function updateEvaluationList(
    promptId: string,
    key: keyof Omit<EvaluationOutput, "overall_score">,
    values: string[]
  ) {
    setEvaluations((current) => {
      const evaluation = current[promptId];
      if (!evaluation) return current;
      return {
        ...current,
        [promptId]: {
          ...evaluation,
          [key]: values
        }
      };
    });
  }

  function updateInterviewList(
    key: keyof Pick<
      InterviewPrepOutput,
      "questions" | "pressure_questions" | "reverse_questions" | "needs_user_input"
    >,
    values: string[]
  ) {
    setInterviewPrep((current) =>
      current
        ? {
            ...current,
            [key]: values
          }
        : current
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Application workspace</p>
          <h2 className="text-2xl font-semibold tracking-normal">
            {project.company} · {project.role}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="indigo">{project.status}</Badge>
          <Badge variant="secondary">{project.prompts.length} prompts</Badge>
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
          {error}
        </div>
      ) : null}

      <Tabs defaultValue="analysis" className="space-y-4">
        <TabsList>
          <TabsTrigger value="analysis">
            <SearchCheck className="mr-2 h-4 w-4" />
            Company/JD Analysis
          </TabsTrigger>
          <TabsTrigger value="strategy">
            <ShieldCheck className="mr-2 h-4 w-4" />
            Prompt Strategy
          </TabsTrigger>
          <TabsTrigger value="drafts">
            <PencilLine className="mr-2 h-4 w-4" />
            Drafts
          </TabsTrigger>
          <TabsTrigger value="evaluation">
            <ClipboardCheck className="mr-2 h-4 w-4" />
            Evaluation
          </TabsTrigger>
          <TabsTrigger value="interview">
            <MessageSquareText className="mr-2 h-4 w-4" />
            Interview Prep
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analysis">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <Card>
              <CardHeader>
                <CardTitle>Company/JD input</CardTitle>
                <CardDescription>사용자가 제공한 정보만 사실로 취급합니다.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <EditableProjectField
                    label="Company"
                    value={project.company}
                    onChange={(value) => setProject((current) => ({ ...current, company: value }))}
                  />
                  <EditableProjectField
                    label="Role"
                    value={project.role}
                    onChange={(value) => setProject((current) => ({ ...current, role: value }))}
                  />
                </div>
                <div>
                  <Label>JD / hiring notice</Label>
                  <Textarea
                    className="mt-2 min-h-56"
                    value={project.jd_text}
                    onChange={(event) =>
                      setProject((current) => ({ ...current, jd_text: event.target.value }))
                    }
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle>AI analysis</CardTitle>
                    <CardDescription>결과를 바로 수정할 수 있습니다.</CardDescription>
                  </div>
                  <StatusPill status={statuses.strategy ?? "idle"} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={generateStrategyAction}
                  disabled={statuses.strategy === "running"}
                  className="w-full"
                >
                  {statuses.strategy === "running" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  Generate analysis + strategy
                </Button>
                {strategy ? (
                  <>
                    <EditableListTextarea
                      label="Likely priorities"
                      values={strategy.company_analysis.likely_priorities}
                      onChange={(values) => updateCompanyAnalysis("likely_priorities", values)}
                    />
                    <EditableListTextarea
                      label="JD keywords"
                      values={strategy.company_analysis.jd_keywords}
                      onChange={(values) => updateCompanyAnalysis("jd_keywords", values)}
                    />
                    <EditableListTextarea
                      label="Risks / unknowns"
                      values={strategy.company_analysis.risks_or_unknowns}
                      onChange={(values) => updateCompanyAnalysis("risks_or_unknowns", values)}
                    />
                  </>
                ) : (
                  <EmptyState
                    icon={SearchCheck}
                    title="No analysis yet"
                    description="Run strategy generation to map JD priorities to your experience bank."
                    className="min-h-44"
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="strategy">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle>Prompt strategy</CardTitle>
                  <CardDescription>
                    문항별로 사용할 경험 카드, 피해야 할 주장, 보완 질문을 관리합니다.
                  </CardDescription>
                </div>
                <Button onClick={generateStrategyAction} disabled={statuses.strategy === "running"}>
                  {statuses.strategy === "running" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Generate strategy
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {project.prompts.map((prompt) => {
                const item = getStrategyForPrompt(prompt);
                return (
                  <div key={prompt.id} className="rounded-lg border p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{prompt.prompt_text}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {prompt.character_limit}자 제한
                        </p>
                      </div>
                      <Badge variant="secondary">{item.selected_episode_ids.length} cards</Badge>
                    </div>
                    <div className="mt-4 grid gap-4 lg:grid-cols-2">
                      <EditableText
                        label="Target angle"
                        value={item.target_angle}
                        onChange={(value) => updateStrategyText(item.prompt_id, "target_angle", value)}
                      />
                      <EditableText
                        label="Character plan"
                        value={item.character_plan}
                        onChange={(value) => updateStrategyText(item.prompt_id, "character_plan", value)}
                      />
                      <EditableText
                        label="Evidence to use"
                        value={item.evidence_to_use.join("\n")}
                        onChange={(value) => updateStrategyText(item.prompt_id, "evidence_to_use", value)}
                      />
                      <EditableText
                        label="Claims to avoid"
                        value={item.claims_to_avoid.join("\n")}
                        onChange={(value) => updateStrategyText(item.prompt_id, "claims_to_avoid", value)}
                      />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.selected_episode_ids.map((episodeId) => {
                        const card = episodeCards.find((episode) => episode.id === episodeId);
                        return (
                          <Badge key={episodeId} variant="indigo">
                            {card?.code ?? episodeId}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drafts">
          <div className="grid gap-6 xl:grid-cols-[330px_minmax(0,1fr)]">
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Prompts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {project.prompts.map((prompt, index) => (
                  <button
                    key={prompt.id}
                    className={`w-full rounded-md border p-3 text-left text-sm transition-colors ${
                      selectedPrompt?.id === prompt.id
                        ? "border-primary bg-primary/10"
                        : "bg-card hover:bg-muted/40"
                    }`}
                    onClick={() => setSelectedPromptId(prompt.id ?? "")}
                  >
                    <span className="font-medium">Prompt {index + 1}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {prompt.character_limit}자 · {drafts[prompt.id ?? ""] ? "draft ready" : "no draft"}
                    </span>
                  </button>
                ))}
              </CardContent>
            </Card>

            {selectedPrompt ? (
              <Card>
                <CardHeader>
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <CardTitle>Draft workspace</CardTitle>
                      <CardDescription>{selectedPrompt.prompt_text}</CardDescription>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => generateDraftAction(selectedPrompt)}
                        disabled={statuses[`draft-${selectedPrompt.id}`] === "running"}
                      >
                        {statuses[`draft-${selectedPrompt.id}`] === "running" ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                        Generate
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => humanizeDraftAction(selectedPrompt.id ?? "")}
                        disabled={!selectedDraft || statuses[`humanize-${selectedPrompt.id}`] === "running"}
                      >
                        <Sparkles className="h-4 w-4" />
                        Humanize
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => evaluateDraftAction(selectedPrompt)}
                        disabled={!selectedDraft || statuses[`evaluate-${selectedPrompt.id}`] === "running"}
                      >
                        <ClipboardCheck className="h-4 w-4" />
                        Evaluate
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedDraft ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <Badge variant={selectedDraft.character_count > selectedPrompt.character_limit ? "rose" : "default"}>
                          {selectedDraft.character_count} / {selectedPrompt.character_limit} chars
                        </Badge>
                        <StatusPill status={statuses[`draft-${selectedPrompt.id}`] ?? "ready"} />
                      </div>
                      <Textarea
                        className="min-h-80 text-[15px] leading-7"
                        value={selectedDraft.content}
                        onChange={(event) =>
                          updateDraftContent(selectedPrompt.id ?? "", event.target.value)
                        }
                      />
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Claim</TableHead>
                              <TableHead>Source</TableHead>
                              <TableHead>Confidence</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {selectedDraft.claim_trace.map((trace, index) => (
                              <TableRow key={`${trace.claim}-${index}`}>
                                <TableCell>{trace.claim}</TableCell>
                                <TableCell>{trace.source_type}: {trace.source_id}</TableCell>
                                <TableCell>
                                  <Badge variant={trace.needs_user_input ? "amber" : "secondary"}>
                                    {trace.confidence}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </>
                  ) : (
                    <EmptyState
                      icon={PencilLine}
                      title="No draft yet"
                      description="Generate a draft from the selected prompt strategy, then edit the output directly."
                    />
                  )}
                </CardContent>
              </Card>
            ) : null}
          </div>
        </TabsContent>

        <TabsContent value="evaluation">
          {selectedEvaluation ? (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle>Evaluation</CardTitle>
                    <CardDescription>HR, practitioner, executive, C-level 관점 점검</CardDescription>
                  </div>
                  <Badge variant="default">{selectedEvaluation.overall_score}/100</Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 lg:grid-cols-2">
                <EditableListTextarea
                  label="HR view"
                  values={selectedEvaluation.hr_view}
                  onChange={(values) => updateEvaluationList(selectedPrompt!.id!, "hr_view", values)}
                />
                <EditableListTextarea
                  label="Practitioner view"
                  values={selectedEvaluation.practitioner_view}
                  onChange={(values) =>
                    updateEvaluationList(selectedPrompt!.id!, "practitioner_view", values)
                  }
                />
                <EditableListTextarea
                  label="Executive view"
                  values={selectedEvaluation.executive_view}
                  onChange={(values) =>
                    updateEvaluationList(selectedPrompt!.id!, "executive_view", values)
                  }
                />
                <EditableListTextarea
                  label="C-level view"
                  values={selectedEvaluation.c_level_view}
                  onChange={(values) => updateEvaluationList(selectedPrompt!.id!, "c_level_view", values)}
                />
                <EditableListTextarea
                  label="Risk flags"
                  values={selectedEvaluation.risk_flags}
                  onChange={(values) => updateEvaluationList(selectedPrompt!.id!, "risk_flags", values)}
                />
                <EditableListTextarea
                  label="Revision checklist"
                  values={selectedEvaluation.revision_checklist}
                  onChange={(values) =>
                    updateEvaluationList(selectedPrompt!.id!, "revision_checklist", values)
                  }
                />
              </CardContent>
            </Card>
          ) : (
            <EmptyState
              icon={ClipboardCheck}
              title="No evaluation yet"
              description="Generate or select a draft, then run evaluation from the Drafts tab."
            />
          )}
        </TabsContent>

        <TabsContent value="interview">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle>Interview prep</CardTitle>
                  <CardDescription>최종 초안과 사용 경험을 바탕으로 꼬리질문을 만듭니다.</CardDescription>
                </div>
                <Button onClick={interviewPrepAction} disabled={statuses.interview === "running"}>
                  {statuses.interview === "running" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <MessageSquareText className="h-4 w-4" />
                  )}
                  Generate prep
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {interviewPrep ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  <EditableListTextarea
                    label="Questions"
                    values={interviewPrep.questions}
                    onChange={(values) => updateInterviewList("questions", values)}
                  />
                  <EditableListTextarea
                    label="Pressure questions"
                    values={interviewPrep.pressure_questions}
                    onChange={(values) => updateInterviewList("pressure_questions", values)}
                  />
                  <EditableListTextarea
                    label="Reverse questions"
                    values={interviewPrep.reverse_questions}
                    onChange={(values) => updateInterviewList("reverse_questions", values)}
                  />
                  <EditableRawTextarea
                    label="Answer outlines"
                    className="mt-2 min-h-64"
                    value={interviewPrep.answer_outlines
                      .map((item) => `${item.question}\n- ${item.outline.join("\n- ")}`)
                      .join("\n\n")}
                  />
                </div>
              ) : (
                <EmptyState
                  icon={MessageSquareText}
                  title="No interview prep yet"
                  description="Run prep after drafts are generated or manually written."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EditableProjectField({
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
      <Textarea className="mt-2 min-h-20" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function EditableText({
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

function EditableListTextarea({
  label,
  values,
  onChange
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  const [localValue, setLocalValue] = useState(values.join("\n"));

  useEffect(() => {
    setLocalValue(values.join("\n"));
  }, [values]);

  return (
    <div>
      <Label>{label}</Label>
      <Textarea
        className="mt-2 min-h-32"
        value={localValue}
        onChange={(event) => {
          setLocalValue(event.target.value);
          onChange(
            event.target.value
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
          );
        }}
      />
    </div>
  );
}

function EditableRawTextarea({
  label,
  value,
  className
}: {
  label: string;
  value: string;
  className?: string;
}) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <div>
      <Label>{label}</Label>
      <Textarea
        className={className}
        value={localValue}
        onChange={(event) => setLocalValue(event.target.value)}
      />
    </div>
  );
}
