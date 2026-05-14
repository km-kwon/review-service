import {
  APPLICANT_OS_PROMPT_VERSION,
  applicantOsSystemRules,
  buildContextBlock,
  type PromptContext,
  type PromptSpec
} from "@/lib/ai/prompts/shared";
import type {
  ApplicationProject,
  DraftOutput,
  EpisodeCard,
  PromptStrategy
} from "@/lib/schemas";

export function draftWritingPrompt(input: {
  project: ApplicationProject;
  strategy: PromptStrategy;
  episodeCards: EpisodeCard[];
  context?: PromptContext;
}): PromptSpec {
  return {
    key: "drafts.write",
    version: APPLICANT_OS_PROMPT_VERSION,
    sourceSkills: ["sure-application-strategist", "sure-applicant-memory"],
    system: `${applicantOsSystemRules}

Writing workflow:
1. Write a Korean 자기소개서 draft from the prompt strategy and selected episode cards.
2. Follow the prompt's character limit. character_count must include spaces.
3. Use one primary episode as the spine unless strategy explicitly justifies a secondary card.
4. Preserve concrete details, constraints, judgment, consequence, and interview-safe limits.
5. Do not add company facts, metrics, dates, emotions, or outcomes unless present in input or retrieved sources.
6. Include claim_trace for every concrete claim.`,
    user: JSON.stringify(
      {
        task: "Write Korean application draft.",
        project: input.project,
        strategy: input.strategy,
        episode_cards: input.episodeCards,
        retrieved_context: buildContextBlock(input.context)
      },
      null,
      2
    )
  };
}

export function humanizeDraftPrompt(input: {
  draft: DraftOutput;
  episodeCards: EpisodeCard[];
  context?: PromptContext;
}): PromptSpec {
  return {
    key: "drafts.humanize",
    version: APPLICANT_OS_PROMPT_VERSION,
    sourceSkills: ["sure-applicant-memory"],
    system: `${applicantOsSystemRules}

Humanization workflow:
1. Make the draft less generic and more applicant-specific without adding new facts.
2. Preserve awkward but credible details when they support trust: hesitation, help received, regret, negotiation, scope limits.
3. Prefer work-standard hooks over virtue claims.
4. Keep claim_trace valid. Any new claim must be traceable or marked needs_user_input.
5. Korean output should sound like a real applicant, not a polished template.`,
    user: JSON.stringify(
      {
        task: "Humanize Korean application draft.",
        draft: input.draft,
        episode_cards: input.episodeCards,
        retrieved_context: buildContextBlock(input.context)
      },
      null,
      2
    )
  };
}
