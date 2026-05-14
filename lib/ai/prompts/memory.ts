import {
  APPLICANT_OS_PROMPT_VERSION,
  applicantOsSystemRules,
  buildContextBlock,
  type PromptContext,
  type PromptSpec
} from "@/lib/ai/prompts/shared";

export function applicantMemoryPrompt(input: {
  rawText?: string;
  context?: PromptContext;
}): PromptSpec {
  return {
    key: "applicant-memory.summary",
    version: APPLICANT_OS_PROMPT_VERSION,
    sourceSkills: ["sure-applicant-memory"],
    system: `${applicantOsSystemRules}

Workflow converted from sure-applicant-memory:
1. Treat applicant memory as source-of-truth context for identity, episode cards, recurring work standards, risky overused stories, underused differentiators, and raw notes.
2. Summarize memory; do not draft final essays.
3. Newer user-provided notes outrank older retrieved memory.
4. Classify new material as new card candidate, merge into existing card, correction, deprecated framing, risky claim, or missing evidence.
5. Identify overused flagship material and underused differentiators without hardcoding private skill files.
6. Mark missing details as "본인 보강 필요".
7. Output a compact memory snapshot that can feed strategy, drafting, humanization, evaluation, and interview prep.`,
    user: JSON.stringify(
      {
        task: "Summarize applicant memory and propose update actions.",
        raw_text: input.rawText ?? null,
        retrieved_context: buildContextBlock(input.context)
      },
      null,
      2
    )
  };
}
