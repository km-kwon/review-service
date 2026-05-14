import { NextResponse } from "next/server";

import { EpisodeCardSchema } from "@/lib/schemas";
import { getRequestUserId, createSupabaseServiceClient } from "@/lib/supabase/server";
import { store, upsertEpisodeCards } from "@/lib/store";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const userId = await getRequestUserId(request);
    const { id } = await context.params;
    const card = EpisodeCardSchema.parse({
      ...(await request.json()),
      id,
      user_id: userId,
      updated_at: new Date().toISOString()
    });

    upsertEpisodeCards([card]);

    const supabase = createSupabaseServiceClient();
    if (supabase) {
      await supabase.from("episode_cards").upsert(card);
    }

    return NextResponse.json({ card });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Episode save failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  store.episodeCards = store.episodeCards.filter((card) => card.id !== id);
  const supabase = createSupabaseServiceClient();

  if (supabase) {
    await supabase.from("episode_cards").delete().eq("id", id);
  }

  return NextResponse.json({ ok: true });
}
