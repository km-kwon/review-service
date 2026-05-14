import {
  demoApplication,
  demoDraft,
  demoEpisodeCards,
  demoEvaluation,
  demoInterviewPrep,
  demoProfile,
  demoStrategy
} from "@/lib/demo-data";
import type {
  ApplicantProfile,
  ApplicantMemorySummary,
  ApplicationProject,
  DraftOutput,
  EpisodeCard,
  EvaluationOutput,
  InterviewPrepOutput,
  StrategyOutput
} from "@/lib/schemas";

type SourceDocument = {
  id: string;
  user_id: string;
  file_name: string;
  storage_path: string;
  openai_file_id?: string;
  vector_store_id?: string;
  status: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

const globalStore = globalThis as typeof globalThis & {
  applicantOSStore?: {
    episodeCards: EpisodeCard[];
    profile: ApplicantProfile;
    applications: ApplicationProject[];
    sourceDocuments: SourceDocument[];
    memorySnapshots: Array<ApplicantMemorySummary & { id: string; user_id: string; created_at: string }>;
    drafts: Record<string, DraftOutput>;
    strategies: Record<string, StrategyOutput>;
    evaluations: Record<string, EvaluationOutput>;
    interviewPreps: Record<string, InterviewPrepOutput>;
  };
};

export const store =
  globalStore.applicantOSStore ??
  (globalStore.applicantOSStore = {
    episodeCards: [...demoEpisodeCards],
    profile: demoProfile,
    applications: [demoApplication],
    sourceDocuments: [],
    memorySnapshots: [],
    drafts: { [demoDraft.prompt_id]: demoDraft },
    strategies: { [demoApplication.id]: demoStrategy },
    evaluations: { [demoDraft.prompt_id]: demoEvaluation },
    interviewPreps: { [demoApplication.id]: demoInterviewPrep }
  });

store.memorySnapshots ??= [];

export function upsertEpisodeCards(cards: EpisodeCard[]) {
  for (const card of cards) {
    const existingIndex = store.episodeCards.findIndex((item) => item.id === card.id);
    if (existingIndex >= 0) {
      store.episodeCards[existingIndex] = card;
    } else {
      store.episodeCards.unshift(card);
    }
  }
}

export function addApplication(project: ApplicationProject) {
  store.applications.unshift(project);
}

export function addSourceDocument(document: SourceDocument) {
  store.sourceDocuments.unshift(document);
}

export function addMemorySnapshot(
  snapshot: ApplicantMemorySummary & { id: string; user_id: string; created_at: string }
) {
  store.memorySnapshots ??= [];
  store.memorySnapshots.unshift(snapshot);
}

export function createId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
