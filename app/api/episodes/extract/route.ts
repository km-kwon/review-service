import { NextResponse } from "next/server";

import { extractEpisodeCards } from "@/lib/ai-workflows";
import { resolveWorkflowOptions } from "@/lib/ai/context";
import { EpisodeExtractionRequestSchema } from "@/lib/schemas";
import { getRequestUserId, createSupabaseServiceClient } from "@/lib/supabase/server";
import { upsertEpisodeCards } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await getRequestUserId(request);
    const body = EpisodeExtractionRequestSchema.parse(await request.json());
    const options = resolveWorkflowOptions({
      context: body.context,
      sourceDocumentIds: body.sourceDocumentIds
    });

    const output = await extractEpisodeCards({
      rawText: body.rawText,
      userId,
      options
    });

    const cards = output.cards.map((card) => ({
      ...card,
      user_id: userId,
      status: card.status ?? "draft",
      created_at: card.created_at ?? new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));

    upsertEpisodeCards(cards);

    const supabase = createSupabaseServiceClient();
    if (supabase) {
      await supabase.from("episode_cards").upsert(cards);
    }

    return NextResponse.json({ ...output, cards });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Episode extraction failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
