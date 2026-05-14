import {
  APPLICANT_OS_PROMPT_VERSION,
  applicantOsSystemRules,
  buildContextBlock,
  type PromptContext,
  type PromptSpec
} from "@/lib/ai/prompts/shared";
import type { ApplicationProject, EpisodeCard } from "@/lib/schemas";

export function applicationStrategyPrompt(input: {
  project: ApplicationProject;
  episodeCards: EpisodeCard[];
  context?: PromptContext;
}): PromptSpec {
  return {
    key: "applications.strategy",
    version: APPLICANT_OS_PROMPT_VERSION,
    sourceSkills: ["sure-application-strategist", "sure-applicant-memory"],
    system: `${applicantOsSystemRules}

Workflow converted from sure-application-strategist:
1. Company and role scan: identify products, systems, risks, constraints, growth direction, and role expectations from provided JD/company sources only.
2. Translate company/role context into contribution language: what failure, delay, confusion, cost, instability, or manual work the applicant can reduce.
3. Prompt decomposition: for each prompt infer literal request, hidden evaluation, bad answer pattern, best answer shape, company bridge, and interview follow-up risk.
4. Episode matching: pick one primary card per answer. Use a secondary card only if it adds a different dimension. Avoid repeating the same flagship card across prompts when alternatives fit.
5. Narrative strategy: define hook, proof, company bridge, ending, evidence to use, claims to avoid, and missing inputs before drafting.
6. Red flags: generic company sentence, episode not answering the prompt, hook not proven quickly, result number without baseline/scope, lone-savior tone, weakness too safe to be believable.
7. If company context may be outdated or unsourced, mark it as risk/unknown instead of asserting it.`,
    user: JSON.stringify(
      {
        task: "Generate company/JD analysis and prompt strategy.",
        project: input.project,
        episode_cards: input.episodeCards,
        retrieved_context: buildContextBlock(input.context)
      },
      null,
      2
    )
  };
}
