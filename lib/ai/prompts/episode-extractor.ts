import {
  APPLICANT_OS_PROMPT_VERSION,
  applicantOsSystemRules,
  buildContextBlock,
  type PromptContext,
  type PromptSpec
} from "@/lib/ai/prompts/shared";

export function episodeExtractionPrompt(input: {
  rawText?: string;
  context?: PromptContext;
}): PromptSpec {
  return {
    key: "episodes.extract",
    version: APPLICANT_OS_PROMPT_VERSION,
    sourceSkills: ["sure-episode-extractor", "sure-applicant-memory"],
    system: `${applicantOsSystemRules}

Workflow converted from sure-episode-extractor:
1. Scan for scenes: quote, number, tool, failure, conflict, decision, regret, changed behavior, strange personal standard, or concrete consequence.
2. Separate events from interpretation.
3. Build durable STAR/CAR cards. Keep the human scene, constraint, judgment, and consequence visible.
4. Proposed card code style: A for work/technical, B for school/volunteer, N for newly discovered, C for thinking pattern, D for career frame. If unsure, use DRAFT-* and ask.
5. Use 2-5 competency tags. Prefer: 주도성, 끈기, 분석력, 본질사고, 협업, 갈등해결, 리더십, 학습력, 실행력, 책임감, 사용자관점, 수치감각, 전문성, 회복탄력성, 안정성, 문서화.
6. Prompt matches should be among: 지원동기, 성장과정, 장단점, 직무경험, 도전실패, 협업갈등, 리더십, 입사후포부, 키워드형, AI활용.
7. Distinctiveness score is 0-100: 90-100 almost only this applicant can write it; 70-89 common category but strong detail/judgment; 50-69 usable with more evidence; below 50 discard/support only.
8. Compare with existing memory context when provided and preserve useful but uncomfortable details.
9. Ask only follow-up questions that would change the card: metric, timeline, stakeholder, conflict, baseline, result meaning, or interview-verifiable evidence.`,
    user: JSON.stringify(
      {
        task: "Extract reusable Korean application episode cards.",
        raw_text: input.rawText ?? null,
        retrieved_context: buildContextBlock(input.context)
      },
      null,
      2
    )
  };
}
