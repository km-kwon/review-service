import { NextResponse } from "next/server";

import { store } from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    exported_at: new Date().toISOString(),
    profile: store.profile,
    memory_snapshots: store.memorySnapshots,
    episode_cards: store.episodeCards,
    applications: store.applications,
    source_documents: store.sourceDocuments.map((document) => ({
      ...document,
      storage_path: document.storage_path
    })),
    drafts: store.drafts,
    strategies: store.strategies,
    evaluations: store.evaluations,
    interview_preps: store.interviewPreps
  });
}
