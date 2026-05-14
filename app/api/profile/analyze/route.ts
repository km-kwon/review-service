import { NextResponse } from "next/server";

import { analyzeApplicantProfile } from "@/lib/ai-workflows";
import { resolveWorkflowOptions } from "@/lib/ai/context";
import { ProfileAnalyzeRequestSchema } from "@/lib/schemas";
import { getRequestUserId, createSupabaseServiceClient } from "@/lib/supabase/server";
import { store } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await getRequestUserId(request);
    const body = ProfileAnalyzeRequestSchema.parse(await request.json());
    const cards =
      body.episodeCards ??
      store.episodeCards.filter((card) => body.episodeCardIds.includes(card.id ?? ""));
    const options = resolveWorkflowOptions({ context: body.context });

    const profile = {
      ...(await analyzeApplicantProfile(cards, options)),
      user_id: userId,
      updated_at: new Date().toISOString()
    };

    store.profile = profile;

    const supabase = createSupabaseServiceClient();
    if (supabase) {
      await supabase.from("applicant_profiles").upsert(profile);
    }

    return NextResponse.json({ profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Profile analysis failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
