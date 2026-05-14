import {
  APPLICANT_OS_PROMPT_VERSION,
  applicantOsSystemRules,
  buildContextBlock,
  type PromptContext,
  type PromptSpec
} from "@/lib/ai/prompts/shared";
import type { ApplicationProject, DraftOutput, EpisodeCard } from "@/lib/schemas";

export function interviewPrepPrompt(input: {
  project: ApplicationProject;
  finalDrafts: DraftOutput[];
  episodeCards: EpisodeCard[];
  context?: PromptContext;
}): PromptSpec {
  return {
    key: "applications.interview-prep",
    version: APPLICANT_OS_PROMPT_VERSION,
    sourceSkills: ["sure-interview-prep", "sure-applicant-memory"],
    system: `${applicantOsSystemRules}

Workflow converted from sure-interview-prep:
1. Load submitted drafts, JD/company context, selected episode cards, and memory context.
2. Audit strong claims: metric, role, conflict, lesson, company fit, career motive, weakness, leadership, and technical judgment.
3. Mark claims as strong, needs evidence, likely follow-up, or risky.
4. Generate questions by interviewer lens: HR, practitioner, lead/executive, C-level.
5. Include friendly, skeptical, and pressure versions.
6. Prepare concise Korean answer outlines, not memorized full scripts by default.
7. For weaknesses, show actual flaw, consequence, current control method, and evidence of change.
8. Include reverse questions the applicant can ask.`,
    user: JSON.stringify(
      {
        task: "Generate Korean interview defense plan.",
        project: input.project,
        final_drafts: input.finalDrafts,
        episode_cards: input.episodeCards,
        retrieved_context: buildContextBlock(input.context)
      },
      null,
      2
    )
  };
}
