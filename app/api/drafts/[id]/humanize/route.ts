import { NextResponse } from "next/server";

import { humanizeDraft } from "@/lib/ai-workflows";
import { resolveWorkflowOptions } from "@/lib/ai/context";
import { HumanizeRequestSchema } from "@/lib/schemas";
import { store } from "@/lib/store";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = HumanizeRequestSchema.parse(await request.json());
    const draft = await humanizeDraft(
      body.draft,
      body.episodeCards,
      resolveWorkflowOptions({ context: body.context })
    );

    store.drafts[id] = draft;

    return NextResponse.json({ draft });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Humanize failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
