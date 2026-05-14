import {
  ApplicantMemorySummarySchema,
  ApplicantProfileSchema,
  DraftOutputSchema,
  EpisodeExtractionOutputSchema,
  EvaluationOutputSchema,
  InterviewPrepOutputSchema,
  StrategyOutputSchema,
  type ApplicantMemorySummary,
  type ApplicantProfile,
  type ApplicationProject,
  type DraftOutput,
  type EpisodeCard,
  type EvaluationOutput,
  type InterviewPrepOutput,
  type PromptStrategy,
  type StrategyOutput,
  type WorkflowContext
} from "@/lib/schemas";
import { applicantMemoryPrompt } from "@/lib/ai/prompts/memory";
import { applicationStrategyPrompt } from "@/lib/ai/prompts/application-strategist";
import { draftWritingPrompt, humanizeDraftPrompt } from "@/lib/ai/prompts/draft-writer";
import { episodeExtractionPrompt } from "@/lib/ai/prompts/episode-extractor";
import { evaluationPrompt } from "@/lib/ai/prompts/evaluator";
import { interviewPrepPrompt } from "@/lib/ai/prompts/interview-prep";
import { traitAnalysisPrompt } from "@/lib/ai/prompts/trait-analyzer";
import { DEMO_USER_ID } from "@/lib/demo-data";
import { countKoreanChars } from "@/lib/utils";
import { createId } from "@/lib/store";
import { hasOpenAIEnv, responsesJson } from "@/lib/openai";

type WorkflowOptions = {
  context?: WorkflowContext;
  vectorStoreIds?: string[];
};

function selectedVectorStoreIds(options?: WorkflowOptions) {
  return options?.vectorStoreIds ?? [];
}

export async function summarizeApplicantMemory({
  rawText,
  options
}: {
  rawText?: string;
  options?: WorkflowOptions;
}): Promise<ApplicantMemorySummary> {
  if (hasOpenAIEnv()) {
    const prompt = applicantMemoryPrompt({ rawText, context: options?.context });

    return responsesJson({
      type: prompt.key,
      schema: ApplicantMemorySummarySchema,
      system: prompt.system,
      user: prompt.user,
      vectorStoreIds: selectedVectorStoreIds(options)
    });
  }

  return ApplicantMemorySummarySchema.parse({
    core_persona:
      "흩어진 경험 기록을 면접에서 방어 가능한 카드와 판단 기준으로 정리하는 지원자.",
    top_cards: [],
    underused_cards: [],
    risky_cards: [],
    recurring_work_standards: [
      "사실과 해석을 분리한다.",
      "검증 가능한 결과만 제출 문장에 남긴다.",
      "반복 사용 가능한 경험 카드로 정리한다."
    ],
    signature_phrases: [],
    missing_evidence: ["OPENAI_API_KEY가 없어 데모 메모리 요약을 사용했습니다."],
    update_recommendations: [],
    needs_user_input: ["기존 이력서/자소서/프로젝트 노트를 업로드하면 실제 메모리 요약이 가능합니다."]
  });
}

export async function extractEpisodeCards({
  rawText,
  userId,
  options
}: {
  rawText?: string;
  userId: string;
  options?: WorkflowOptions;
}) {
  if (hasOpenAIEnv()) {
    const prompt = episodeExtractionPrompt({ rawText, context: options?.context });

    return responsesJson({
      type: prompt.key,
      schema: EpisodeExtractionOutputSchema,
      system: prompt.system,
      user: prompt.user,
      vectorStoreIds: selectedVectorStoreIds(options)
    });
  }

  const text = rawText?.trim() || "업로드 문서에서 추출 대기 중인 경험";
  const firstLine = text.split(/\r?\n/).find(Boolean)?.slice(0, 60) ?? "경험 정리";
  const now = new Date().toISOString();

  return EpisodeExtractionOutputSchema.parse({
    needs_user_input: [
      "OPENAI_API_KEY가 없어 데모 추출을 사용했습니다.",
      "실제 기간, 본인 역할, 검증 가능한 결과를 확인해 주세요."
    ],
    cards: [
      {
        id: createId("ep"),
        user_id: userId,
        code: `DRAFT-${Math.floor(Math.random() * 900 + 100)}`,
        title: firstLine,
        period: "기간 확인 필요",
        one_line_summary: "업로드/붙여넣기 자료에서 추출한 경험 후보입니다.",
        situation: text.slice(0, 220),
        task_or_problem: "자료에 드러난 문제 상황을 바탕으로 사용자 확인이 필요합니다.",
        action: "사용자가 실제 수행한 행동만 남기도록 편집해 주세요.",
        result: "성과, 변화, 배운 점은 검증 가능한 사실로 보강해야 합니다.",
        competency_tags: ["경험정리", "문제구조화"],
        prompt_matches: ["직무역량", "문제해결"],
        distinctiveness_score: 64,
        distinctiveness_reason:
          "원문 기반 후보이지만 역할과 결과가 확인되면 차별성이 더 선명해집니다.",
        details_to_preserve: ["원문 표현 중 면접에서 설명 가능한 디테일"],
        risks: ["기간, 수치, 감정을 임의로 추가하지 말 것"],
        missing_questions: ["정확한 기간은?", "본인이 직접 한 행동은?", "확인 가능한 결과는?"],
        status: "draft",
        created_at: now,
        updated_at: now
      }
    ]
  });
}

export async function analyzeApplicantProfile(
  cards: EpisodeCard[],
  options?: WorkflowOptions
): Promise<ApplicantProfile> {
  if (hasOpenAIEnv()) {
    const prompt = traitAnalysisPrompt({ episodeCards: cards, context: options?.context });

    return responsesJson({
      type: prompt.key,
      schema: ApplicantProfileSchema,
      system: prompt.system,
      user: prompt.user,
      vectorStoreIds: selectedVectorStoreIds(options)
    });
  }

  return ApplicantProfileSchema.parse({
    id: createId("profile"),
    user_id: DEMO_USER_ID,
    core_persona:
      "흩어진 경험과 문제 상황을 구조화해 실행 가능한 기준으로 바꾸는 지원자.",
    recurring_patterns: [
      "문제를 기준과 상태로 나눠 정리한다.",
      "검증 가능한 근거를 먼저 확보한다.",
      "협업자가 같은 기준으로 움직이도록 문서화한다."
    ],
    signature_phrases: [
      "실행 가능한 기준으로 쪼갰습니다.",
      "면접에서 다시 물어도 방어 가능한 사실만 남겼습니다."
    ],
    weakness_frames: [
      "초기에 기준을 세우느라 속도가 느려질 수 있어 마감 전 의사결정 기준을 먼저 합의한다."
    ],
    differentiators: [
      "경험을 단순한 이야기보다 재사용 가능한 근거 카드로 관리한다.",
      "성과를 과장하지 않고 실제 행동과 검증 가능한 결과를 연결한다."
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });
}

export async function generateApplicationStrategy(
  project: ApplicationProject,
  episodeCards: EpisodeCard[],
  options?: WorkflowOptions
): Promise<StrategyOutput> {
  if (hasOpenAIEnv()) {
    const prompt = applicationStrategyPrompt({
      project,
      episodeCards,
      context: options?.context
    });

    return responsesJson({
      type: prompt.key,
      schema: StrategyOutputSchema,
      system: prompt.system,
      user: prompt.user,
      vectorStoreIds: selectedVectorStoreIds(options)
    });
  }

  return StrategyOutputSchema.parse({
    company_analysis: {
      likely_priorities: [
        "JD에 반복되는 역량 키워드 확인",
        "직무 수행 장면과 연결되는 경험 선택",
        "과장 없는 성과 표현"
      ],
      jd_keywords: project.jd_text
        .split(/[\s,./]+/)
        .filter((word) => word.length > 1)
        .slice(0, 8),
      risks_or_unknowns: ["OPENAI_API_KEY가 없어 데모 전략을 사용했습니다."]
    },
    prompt_strategies: project.prompts.map((prompt, index) => {
      const selected = episodeCards.slice(index, index + 2);
      return {
        prompt_id: prompt.id ?? `prompt-${index}`,
        prompt_summary: prompt.prompt_text.slice(0, 40),
        true_question: "직무와 문항이 실제로 검증하려는 역량을 확인한다.",
        answer_type: "competency",
        target_angle: `${project.role}에 필요한 실행 기준 설계 역량을 보여준다.`,
        hook: "흩어진 정보를 실행 기준으로 바꾼 장면에서 시작한다.",
        company_bridge: `${project.company}의 ${project.role} 업무에서 반복 비용을 줄이는 방식으로 연결한다.`,
        ending: "검증 가능한 결과와 입사 후 적용 방식으로 닫는다.",
        primary_episode_id: selected[0]?.id,
        secondary_episode_id: selected[1]?.id,
        selected_episode_ids: selected.map((card) => card.id).filter(Boolean) as string[],
        evidence_to_use: selected.flatMap((card) => card.details_to_preserve).slice(0, 4),
        claims_to_avoid: ["확인되지 않은 성과 수치", "회사 내부 사실 추정"],
        bad_answer_patterns: ["JD 키워드만 반복하는 답변", "회사 문장을 아무 곳에나 붙일 수 있는 답변"],
        interview_followup_risks: ["본인 역할 범위와 실제 결과를 물을 수 있음"],
        missing_user_inputs: ["정확한 성과 지표 또는 피드백이 있는지 확인"],
        character_plan: `총 ${prompt.character_limit}자 안에서 상황 20%, 행동 55%, 결과/직무 연결 25%`
      };
    }),
    needs_user_input: ["실제 회사 자료 출처와 공고 링크를 추가하면 더 안전합니다."]
  });
}

export async function generateDraft(
  project: ApplicationProject,
  strategy: PromptStrategy,
  episodeCards: EpisodeCard[],
  options?: WorkflowOptions
): Promise<DraftOutput> {
  if (hasOpenAIEnv()) {
    const prompt = draftWritingPrompt({
      project,
      strategy,
      episodeCards,
      context: options?.context
    });

    const draft = await responsesJson({
      type: prompt.key,
      schema: DraftOutputSchema,
      system: prompt.system,
      user: prompt.user,
      vectorStoreIds: selectedVectorStoreIds(options)
    });

    return DraftOutputSchema.parse({
      ...draft,
      character_count: countKoreanChars(draft.content)
    });
  }

  const selected = episodeCards.filter((card) =>
    strategy.selected_episode_ids.includes(card.id ?? "")
  );
  const main = selected[0] ?? episodeCards[0];
  const content = `저는 ${project.role}에서 필요한 역량을 ${main.title} 경험을 통해 키웠습니다. ${main.situation} 이때 제가 해결해야 할 문제는 ${main.task_or_problem}였습니다. 저는 ${main.action} 그 결과 ${main.result} 이 경험은 ${project.company}의 ${project.role} 업무에서도 고객과 팀이 같은 기준으로 움직이도록 돕는 방식으로 이어질 수 있습니다.`;

  return DraftOutputSchema.parse({
    prompt_id: strategy.prompt_id,
    content,
    character_count: countKoreanChars(content),
    used_episode_ids: main.id ? [main.id] : [],
    claim_trace: [
      {
        claim: main.title,
        source_type: "episode_card",
        source_id: main.id ?? "unknown",
        confidence: "high",
        needs_user_input: false
      }
    ],
    needs_user_input: ["회사 고유 맥락 1문장과 검증 가능한 결과를 보강해 주세요."]
  });
}

export async function humanizeDraft(
  draft: DraftOutput,
  episodeCards: EpisodeCard[],
  options?: WorkflowOptions
): Promise<DraftOutput> {
  if (hasOpenAIEnv()) {
    const prompt = humanizeDraftPrompt({
      draft,
      episodeCards,
      context: options?.context
    });

    const revised = await responsesJson({
      type: prompt.key,
      schema: DraftOutputSchema,
      system: prompt.system,
      user: prompt.user,
      vectorStoreIds: selectedVectorStoreIds(options)
    });

    return DraftOutputSchema.parse({
      ...revised,
      character_count: countKoreanChars(revised.content)
    });
  }

  const content = draft.content
    .replace("저는 ", "제가 반복해서 해온 일은 ")
    .replace("역량을", "역량의 출발점을")
    .concat("\n\n다만 위 문장은 데모 개선안이므로 사실 관계를 확인한 뒤 제출본으로 다듬어야 합니다.");

  return DraftOutputSchema.parse({
    ...draft,
    content,
    character_count: countKoreanChars(content),
    needs_user_input: [
      ...draft.needs_user_input,
      "OPENAI_API_KEY가 없어 규칙 기반 데모 humanize를 적용했습니다."
    ]
  });
}

export async function evaluateDraft(
  draft: DraftOutput,
  project: ApplicationProject,
  options?: WorkflowOptions
): Promise<EvaluationOutput> {
  if (hasOpenAIEnv()) {
    const prompt = evaluationPrompt({
      draft,
      project,
      context: options?.context
    });

    return responsesJson({
      type: prompt.key,
      schema: EvaluationOutputSchema,
      system: prompt.system,
      user: prompt.user,
      vectorStoreIds: selectedVectorStoreIds(options)
    });
  }

  return EvaluationOutputSchema.parse({
    overall_score: draft.claim_trace.some((trace) => trace.needs_user_input) ? 68 : 80,
    claim_audit: draft.claim_trace.map((trace) => ({
      claim: trace.claim,
      status: trace.needs_user_input ? "needs_evidence" : "strong",
      reason: trace.needs_user_input
        ? "출처가 약하거나 사용자 확인이 필요합니다."
        : "claim_trace에 근거가 연결되어 있습니다.",
      evidence_needed: trace.needs_user_input ? "원문 자료 또는 사용자 확인" : undefined
    })),
    hr_view: ["직무 연결은 보이지만 회사 지원동기 문장이 더 필요합니다."],
    practitioner_view: ["행동 단계는 있으나 도구, 기준, 산출물이 더 구체적이면 좋습니다."],
    executive_view: ["비즈니스 임팩트는 확인된 범위 안에서만 표현해야 합니다."],
    c_level_view: ["과장보다 검증 가능성을 중시하는 태도는 신뢰를 줍니다."],
    risk_flags: ["회사 사실 또는 성과 수치를 임의로 추가하지 말 것"],
    revision_checklist: [
      "JD 키워드 1개를 본인 행동과 연결",
      "면접에서 설명 가능한 구체 산출물 추가"
    ],
    interview_followups: ["본인이 직접 맡은 범위는 어디까지였나요?"]
  });
}

export async function generateInterviewPrep(
  project: ApplicationProject,
  finalDrafts: DraftOutput[],
  episodeCards: EpisodeCard[],
  options?: WorkflowOptions
): Promise<InterviewPrepOutput> {
  if (hasOpenAIEnv()) {
    const prompt = interviewPrepPrompt({
      project,
      finalDrafts,
      episodeCards,
      context: options?.context
    });

    return responsesJson({
      type: prompt.key,
      schema: InterviewPrepOutputSchema,
      system: prompt.system,
      user: prompt.user,
      vectorStoreIds: selectedVectorStoreIds(options)
    });
  }

  const linked = episodeCards[0];

  return InterviewPrepOutputSchema.parse({
    defense_points: [
      "본인이 직접 한 행동과 팀이 함께 한 결과를 구분한다.",
      "성과는 확인 가능한 산출물까지만 말한다."
    ],
    claim_audit: finalDrafts.flatMap((draft) =>
      draft.claim_trace.map((trace) => ({
        claim: trace.claim,
        status: trace.needs_user_input ? "needs_evidence" : "likely_follow_up",
        preparation_note: trace.needs_user_input
          ? "원문 근거 또는 정확한 범위를 확인해야 합니다."
          : "면접에서 구체 과정과 본인 역할을 설명할 준비가 필요합니다."
      }))
    ),
    interviewer_questions: [
      {
        lens: "HR",
        question: "지원서에 쓴 경험이 이 직무와 어떻게 연결되나요?",
        intent: "동기와 직무 이해 확인",
        answer_direction: "경험의 행동 기준을 JD의 반복 업무와 연결",
        evidence_to_prepare: linked?.id ? [linked.id] : []
      },
      {
        lens: "practitioner",
        question: "본인이 직접 한 일과 팀이 한 일을 나눠 설명해 주세요.",
        intent: "역할 범위와 과장 여부 확인",
        answer_direction: "직접 수행, 팀 합의, 확인된 결과를 분리",
        evidence_to_prepare: linked?.id ? [linked.id] : []
      }
    ],
    questions: [
      `${project.role} 업무에서 가장 먼저 개선하고 싶은 운영 지표는 무엇인가요?`,
      "지원서에 쓴 경험에서 본인이 직접 한 일과 팀이 한 일을 구분해 주세요."
    ],
    pressure_questions: [
      "성과가 확인되지 않았는데 왜 중요한 경험이라고 볼 수 있나요?",
      "그 방식이 다른 상황에서도 통할 것이라고 보는 근거는 무엇인가요?"
    ],
    answer_outlines: [
      {
        question: "본인이 직접 한 일과 팀이 한 일을 구분해 주세요.",
        outline: [
          "직접 한 일: 기준 정의, 분류, 문서화",
          "팀과 함께 한 일: 우선순위 합의와 실행",
          "성과 표현: 확인된 산출물까지만 언급"
        ],
        linked_episode_ids: linked?.id ? [linked.id] : []
      }
    ],
    reverse_questions: [
      `${project.company}에서는 고객 피드백이 제품/운영 우선순위로 이어지는 과정이 어떻게 운영되나요?`
    ],
    needs_user_input: finalDrafts.length ? [] : ["최종 초안이 없어서 기본 질문만 생성했습니다."]
  });
}
