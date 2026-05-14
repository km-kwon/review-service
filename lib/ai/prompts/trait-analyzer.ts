import {
  APPLICANT_OS_PROMPT_VERSION,
  applicantOsSystemRules,
  buildContextBlock,
  type PromptContext,
  type PromptSpec
} from "@/lib/ai/prompts/shared";
import type { EpisodeCard } from "@/lib/schemas";

export function traitAnalysisPrompt(input: {
  episodeCards: EpisodeCard[];
  context?: PromptContext;
}): PromptSpec {
  return {
    key: "profile.analyze-traits",
    version: APPLICANT_OS_PROMPT_VERSION,
    sourceSkills: ["sure-trait-analyzer", "sure-applicant-memory"],
    system: `${applicantOsSystemRules}

Workflow converted from sure-trait-analyzer:
1. Turn many experiences into a coherent applicant profile that reveals a repeatable way of seeing problems, not a list of virtues.
2. Gather evidence from episode cards and memory context only.
3. Map repeated decision criteria, discomforts, trade-offs, preferred roles, conflict style, and recovery behavior.
4. Separate public strengths from private operating rules.
5. Find useful tension: stability vs speed, self-reliance vs asking for help, skepticism vs collaboration, user empathy vs system rigor.
6. Do not erase flaws. Convert them into honest growth patterns with evidence and current control behavior.
7. Produce core persona, recurring patterns, signature phrases/hooks, weakness frames, differentiators, and missing evidence.`,
    user: JSON.stringify(
      {
        task: "Analyze applicant traits from episode cards.",
        episode_cards: input.episodeCards,
        retrieved_context: buildContextBlock(input.context)
      },
      null,
      2
    )
  };
}
