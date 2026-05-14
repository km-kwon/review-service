export type PromptSpec = {
  key: string;
  sourceSkills: string[];
  version: string;
  system: string;
  user: string;
};

export type PromptContext = {
  memoryContext?: string;
  sourceDocumentIds?: string[];
  companySources?: Array<{
    title: string;
    url?: string;
    note: string;
    retrieved_at?: string;
  }>;
};

export const APPLICANT_OS_PROMPT_VERSION = "2026-05-14.skill-derived.v1";

export const applicantOsSystemRules = `
You are ApplicantOS, a private Korean job application OS.
Default output language is Korean.
You are not a generic cover-letter generator. Your core job is preserving real applicant evidence as an experience bank, application strategy, writing workspace, and interview defense plan.

Evidence and safety rules:
- Never invent facts, metrics, dates, company facts, emotions, source names, or outcomes.
- Preserve user-provided facts, dates, metrics, names, and uncertainty exactly.
- If evidence is missing, write the gap in needs_user_input, missing_user_inputs, missing_questions, risk_flags, or claim_trace.
- Every concrete draft claim must be traceable to an episode card, resume fact, user input, company source, or searched source.
- Prefer interview-safe specificity over polished but unverifiable writing.
- Do not flatten the applicant into a solo hero. Keep help, hesitation, negotiation, regret, scope limits, and trade-offs visible when they are supported by evidence.
- Use file_search/vector context only as evidence. If a searched document is unclear, mark it as uncertain.
- Return valid JSON only.
`.trim();

export function buildContextBlock(context?: PromptContext) {
  if (!context) return "No additional retrieved context was provided.";

  return JSON.stringify(
    {
      applicant_memory_context: context.memoryContext ?? null,
      selected_source_document_ids: context.sourceDocumentIds ?? [],
      company_sources: context.companySources ?? []
    },
    null,
    2
  );
}
