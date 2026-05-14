import { z } from "zod";

export const JsonRecordSchema = z.record(z.string(), z.unknown());

export const CompanySourceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url().optional(),
  note: z.string().min(1),
  retrieved_at: z.string().optional()
});

export const WorkflowContextSchema = z.object({
  sourceDocumentIds: z.array(z.string()).default([]),
  memoryContext: z.string().optional(),
  companySources: z.array(CompanySourceSchema).default([])
});

export const ApplicantMemorySummarySchema = z.object({
  core_persona: z.string().min(1),
  top_cards: z.array(z.object({
    card_id: z.string(),
    title: z.string(),
    strength: z.string(),
    suitable_prompts: z.array(z.string()).default([]),
    caution: z.string().default("")
  })).default([]),
  underused_cards: z.array(z.object({
    card_id: z.string(),
    why_underused: z.string(),
    best_use: z.string()
  })).default([]),
  risky_cards: z.array(z.object({
    card_id: z.string(),
    risk: z.string(),
    mitigation: z.string()
  })).default([]),
  recurring_work_standards: z.array(z.string()).default([]),
  signature_phrases: z.array(z.string()).default([]),
  missing_evidence: z.array(z.string()).default([]),
  update_recommendations: z.array(z.object({
    type: z.enum(["new_card", "merge", "correction", "deprecated_framing", "risky_claim"]),
    target_card_id: z.string().optional(),
    reason: z.string(),
    patch_note: z.string()
  })).default([]),
  needs_user_input: z.array(z.string()).default([])
});

export const EpisodeStatusSchema = z.enum(["draft", "confirmed", "archived"]);

export const EpisodeCardSchema = z.object({
  id: z.string().optional(),
  user_id: z.string().optional(),
  code: z.string().min(1),
  title: z.string().min(1),
  period: z.string().min(1),
  one_line_summary: z.string().min(1),
  situation: z.string().min(1),
  task_or_problem: z.string().min(1),
  action: z.string().min(1),
  result: z.string().min(1),
  competency_tags: z.array(z.string()).default([]),
  prompt_matches: z.array(z.string()).default([]),
  distinctiveness_score: z.number().int().min(0).max(100),
  distinctiveness_reason: z.string().min(1),
  details_to_preserve: z.array(z.string()).default([]),
  risks: z.array(z.string()).default([]),
  missing_questions: z.array(z.string()).default([]),
  status: EpisodeStatusSchema.default("draft"),
  created_at: z.string().optional(),
  updated_at: z.string().optional()
});

export const EpisodeExtractionRequestSchema = z.object({
  rawText: z.string().optional(),
  sourceDocumentIds: z.array(z.string()).optional(),
  context: WorkflowContextSchema.optional()
}).refine(
  (value) => Boolean(value.rawText?.trim()) || Boolean(value.sourceDocumentIds?.length),
  "rawText or sourceDocumentIds is required"
);

export const EpisodeExtractionOutputSchema = z.object({
  needs_user_input: z.array(z.string()).default([]),
  cards: z.array(EpisodeCardSchema)
});

export const ApplicantProfileSchema = z.object({
  id: z.string().optional(),
  user_id: z.string().optional(),
  core_persona: z.string().min(1),
  recurring_patterns: z.array(z.string()).default([]),
  signature_phrases: z.array(z.string()).default([]),
  weakness_frames: z.array(z.string()).default([]),
  differentiators: z.array(z.string()).default([]),
  created_at: z.string().optional(),
  updated_at: z.string().optional()
});

export const ProfileAnalyzeRequestSchema = z.object({
  episodeCardIds: z.array(z.string()).default([]),
  episodeCards: z.array(EpisodeCardSchema).optional(),
  context: WorkflowContextSchema.optional()
});

export const MemorySummarizeRequestSchema = z.object({
  rawText: z.string().optional(),
  sourceDocumentIds: z.array(z.string()).optional(),
  context: WorkflowContextSchema.optional()
}).refine(
  (value) => Boolean(value.rawText?.trim()) || Boolean(value.sourceDocumentIds?.length) || Boolean(value.context?.memoryContext),
  "rawText, sourceDocumentIds, or memoryContext is required"
);

export const ApplicationPromptInputSchema = z.object({
  id: z.string().optional(),
  prompt_text: z.string().min(1),
  character_limit: z.number().int().min(100).max(5000),
  strategy: JsonRecordSchema.optional(),
  created_at: z.string().optional()
});

export const ApplicationProjectSchema = z.object({
  id: z.string(),
  user_id: z.string().optional(),
  company: z.string().min(1),
  role: z.string().min(1),
  jd_text: z.string().min(1),
  company_research: JsonRecordSchema.default({}),
  status: z.enum(["researching", "drafting", "reviewing", "ready"]).default("researching"),
  created_at: z.string(),
  updated_at: z.string(),
  prompts: z.array(ApplicationPromptInputSchema).default([])
});

export const ApplicationCreateRequestSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  jd_text: z.string().min(20),
  prompts: z.array(ApplicationPromptInputSchema).min(1)
});

export const PromptStrategySchema = z.object({
  prompt_id: z.string(),
  prompt_summary: z.string(),
  true_question: z.string().optional(),
  answer_type: z.enum([
    "motivation",
    "competency",
    "failure",
    "collaboration",
    "leadership",
    "values",
    "future_plan",
    "keyword",
    "ai_usage"
  ]).optional(),
  target_angle: z.string(),
  hook: z.string().optional(),
  company_bridge: z.string().optional(),
  ending: z.string().optional(),
  primary_episode_id: z.string().optional(),
  secondary_episode_id: z.string().optional(),
  selected_episode_ids: z.array(z.string()),
  evidence_to_use: z.array(z.string()),
  claims_to_avoid: z.array(z.string()),
  bad_answer_patterns: z.array(z.string()).default([]),
  interview_followup_risks: z.array(z.string()).default([]),
  missing_user_inputs: z.array(z.string()).default([]),
  character_plan: z.string()
});

export const StrategyOutputSchema = z.object({
  company_analysis: z.object({
    likely_priorities: z.array(z.string()),
    jd_keywords: z.array(z.string()),
    risks_or_unknowns: z.array(z.string()).default([])
  }),
  prompt_strategies: z.array(PromptStrategySchema),
  needs_user_input: z.array(z.string()).default([])
});

export const StrategyRequestSchema = z.object({
  project: ApplicationProjectSchema,
  episodeCards: z.array(EpisodeCardSchema),
  context: WorkflowContextSchema.optional(),
  sourceDocumentIds: z.array(z.string()).optional()
});

export const ClaimTraceSchema = z.object({
  claim: z.string(),
  source_type: z.enum(["episode_card", "resume_fact", "user_input", "company_source"]),
  source_id: z.string(),
  confidence: z.enum(["high", "medium", "low"]),
  needs_user_input: z.boolean().default(false)
});

export const DraftOutputSchema = z.object({
  prompt_id: z.string(),
  content: z.string().min(1),
  character_count: z.number().int().min(0),
  used_episode_ids: z.array(z.string()),
  claim_trace: z.array(ClaimTraceSchema),
  needs_user_input: z.array(z.string()).default([])
});

export const DraftRequestSchema = z.object({
  project: ApplicationProjectSchema,
  strategy: PromptStrategySchema,
  episodeCards: z.array(EpisodeCardSchema),
  context: WorkflowContextSchema.optional()
});

export const HumanizeRequestSchema = z.object({
  draft: DraftOutputSchema,
  episodeCards: z.array(EpisodeCardSchema),
  context: WorkflowContextSchema.optional()
});

export const EvaluationOutputSchema = z.object({
  overall_score: z.number().int().min(0).max(100),
  claim_audit: z.array(z.object({
    claim: z.string(),
    status: z.enum(["strong", "needs_evidence", "likely_follow_up", "risky"]),
    reason: z.string(),
    evidence_needed: z.string().optional()
  })).default([]),
  hr_view: z.array(z.string()),
  practitioner_view: z.array(z.string()),
  executive_view: z.array(z.string()),
  c_level_view: z.array(z.string()),
  risk_flags: z.array(z.string()).default([]),
  revision_checklist: z.array(z.string()).default([]),
  interview_followups: z.array(z.string()).default([])
});

export const EvaluateRequestSchema = z.object({
  draft: DraftOutputSchema,
  prompt: ApplicationPromptInputSchema,
  project: ApplicationProjectSchema,
  context: WorkflowContextSchema.optional()
});

export const InterviewPrepOutputSchema = z.object({
  defense_points: z.array(z.string()).default([]),
  claim_audit: z.array(z.object({
    claim: z.string(),
    status: z.enum(["strong", "needs_evidence", "likely_follow_up", "risky"]),
    preparation_note: z.string()
  })).default([]),
  interviewer_questions: z.array(z.object({
    lens: z.enum(["HR", "practitioner", "lead_executive", "c_level"]),
    question: z.string(),
    intent: z.string(),
    answer_direction: z.string(),
    evidence_to_prepare: z.array(z.string()).default([])
  })).default([]),
  questions: z.array(z.string()),
  pressure_questions: z.array(z.string()),
  answer_outlines: z.array(z.object({
    question: z.string(),
    outline: z.array(z.string()),
    linked_episode_ids: z.array(z.string()).default([])
  })),
  reverse_questions: z.array(z.string()),
  needs_user_input: z.array(z.string()).default([])
});

export const InterviewPrepRequestSchema = z.object({
  project: ApplicationProjectSchema,
  finalDrafts: z.array(DraftOutputSchema),
  episodeCards: z.array(EpisodeCardSchema),
  context: WorkflowContextSchema.optional()
});

export const AiRunSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  type: z.string(),
  input: z.unknown(),
  output: z.unknown().optional(),
  status: z.enum(["queued", "running", "succeeded", "failed"]),
  error: z.string().optional(),
  created_at: z.string()
});

export type EpisodeCard = z.infer<typeof EpisodeCardSchema>;
export type WorkflowContext = z.infer<typeof WorkflowContextSchema>;
export type ApplicantMemorySummary = z.infer<typeof ApplicantMemorySummarySchema>;
export type ApplicantProfile = z.infer<typeof ApplicantProfileSchema>;
export type ApplicationProject = z.infer<typeof ApplicationProjectSchema>;
export type ApplicationPromptInput = z.infer<typeof ApplicationPromptInputSchema>;
export type StrategyOutput = z.infer<typeof StrategyOutputSchema>;
export type PromptStrategy = z.infer<typeof PromptStrategySchema>;
export type DraftOutput = z.infer<typeof DraftOutputSchema>;
export type EvaluationOutput = z.infer<typeof EvaluationOutputSchema>;
export type InterviewPrepOutput = z.infer<typeof InterviewPrepOutputSchema>;
