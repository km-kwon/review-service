import { NextResponse } from "next/server";

import { generateDraft } from "@/lib/ai-workflows";
import { resolveWorkflowOptions } from "@/lib/ai/context";
import { DraftRequestSchema } from "@/lib/schemas";
import { store } from "@/lib/store";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    await context.params;
    const body = DraftRequestSchema.parse(await request.json());
    const draft = await generateDraft(
      body.project,
      body.strategy,
      body.episodeCards,
      resolveWorkflowOptions({ context: body.context })
    );

    store.drafts[draft.prompt_id] = draft;

    return NextResponse.json({ draft });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Draft generation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
