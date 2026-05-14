import { APPLICANT_OS_PROMPT_VERSION } from "@/lib/ai/prompts/shared";

export const applicantOsPromptRegistry = [
  {
    workflow_type: "memory",
    prompt_key: "applicant-memory.summary",
    prompt_version: APPLICANT_OS_PROMPT_VERSION,
    source_skill_names: ["sure-applicant-memory"],
    schema_name: "ApplicantMemorySummarySchema"
  },
  {
    workflow_type: "episode_extraction",
    prompt_key: "episodes.extract",
    prompt_version: APPLICANT_OS_PROMPT_VERSION,
    source_skill_names: ["sure-episode-extractor", "sure-applicant-memory"],
    schema_name: "EpisodeExtractionOutputSchema"
  },
  {
    workflow_type: "profile",
    prompt_key: "profile.analyze-traits",
    prompt_version: APPLICANT_OS_PROMPT_VERSION,
    source_skill_names: ["sure-trait-analyzer", "sure-applicant-memory"],
    schema_name: "ApplicantProfileSchema"
  },
  {
    workflow_type: "strategy",
    prompt_key: "applications.strategy",
    prompt_version: APPLICANT_OS_PROMPT_VERSION,
    source_skill_names: ["sure-application-strategist", "sure-applicant-memory"],
    schema_name: "StrategyOutputSchema"
  },
  {
    workflow_type: "draft",
    prompt_key: "drafts.write",
    prompt_version: APPLICANT_OS_PROMPT_VERSION,
    source_skill_names: ["sure-application-strategist", "sure-applicant-memory"],
    schema_name: "DraftOutputSchema"
  },
  {
    workflow_type: "humanize",
    prompt_key: "drafts.humanize",
    prompt_version: APPLICANT_OS_PROMPT_VERSION,
    source_skill_names: ["sure-applicant-memory"],
    schema_name: "DraftOutputSchema"
  },
  {
    workflow_type: "evaluation",
    prompt_key: "drafts.evaluate",
    prompt_version: APPLICANT_OS_PROMPT_VERSION,
    source_skill_names: ["sure-interview-prep", "sure-application-strategist"],
    schema_name: "EvaluationOutputSchema"
  },
  {
    workflow_type: "interview_prep",
    prompt_key: "applications.interview-prep",
    prompt_version: APPLICANT_OS_PROMPT_VERSION,
    source_skill_names: ["sure-interview-prep", "sure-applicant-memory"],
    schema_name: "InterviewPrepOutputSchema"
  }
] as const;
