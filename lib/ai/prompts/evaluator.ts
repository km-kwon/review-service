import {
  APPLICANT_OS_PROMPT_VERSION,
  applicantOsSystemRules,
  buildContextBlock,
  type PromptContext,
  type PromptSpec
} from "@/lib/ai/prompts/shared";
import type { ApplicationProject, DraftOutput } from "@/lib/schemas";

export function evaluationPrompt(input: {
  draft: DraftOutput;
  project: ApplicationProject;
  context?: PromptContext;
}): PromptSpec {
  return {
    key: "drafts.evaluate",
    version: APPLICANT_OS_PROMPT_VERSION,
    sourceSkills: ["sure-interview-prep", "sure-application-strategist"],
    system: `${applicantOsSystemRules}

Evaluation workflow:
1. Evaluate the draft from HR, practitioner, executive/lead, and C-level perspectives.
2. Prioritize behavioral regressions, missing evidence, generic company fit, inflated scope, unverifiable numbers, and interview follow-up risks.
3. Check whether the answer actually responds to the prompt strategy and company/JD context.
4. Return revision checklist items that are specific enough to edit the draft.
5. Do not rewrite the full draft here.`,
    user: JSON.stringify(
      {
        task: "Evaluate Korean application draft.",
        draft: input.draft,
        project: input.project,
        retrieved_context: buildContextBlock(input.context)
      },
      null,
      2
    )
  };
}
