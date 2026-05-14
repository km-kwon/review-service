import { NextResponse } from "next/server";

import { summarizeApplicantMemory } from "@/lib/ai-workflows";
import { resolveWorkflowOptions } from "@/lib/ai/context";
import { MemorySummarizeRequestSchema } from "@/lib/schemas";
import { getRequestUserId, createSupabaseServiceClient } from "@/lib/supabase/server";
import { addMemorySnapshot, createId } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await getRequestUserId(request);
    const body = MemorySummarizeRequestSchema.parse(await request.json());
    const options = resolveWorkflowOptions({
      context: body.context,
      sourceDocumentIds: body.sourceDocumentIds
    });
    const memory = await summarizeApplicantMemory({
      rawText: body.rawText,
      options
    });
    const snapshot = {
      ...memory,
      id: createId("mem"),
      user_id: userId,
      created_at: new Date().toISOString()
    };

    addMemorySnapshot(snapshot);

    const supabase = createSupabaseServiceClient();
    if (supabase) {
      await supabase.from("applicant_memory_snapshots").insert({
        id: snapshot.id,
        user_id: userId,
        core_persona: memory.core_persona,
        summary: memory,
        source_document_ids: options.context.sourceDocumentIds,
        vector_store_ids: options.vectorStoreIds,
        created_at: snapshot.created_at
      });
    }

    return NextResponse.json({ memory: snapshot });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Memory summarize failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
