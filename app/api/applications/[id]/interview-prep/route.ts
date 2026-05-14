import { NextResponse } from "next/server";

import { generateInterviewPrep } from "@/lib/ai-workflows";
import { resolveWorkflowOptions } from "@/lib/ai/context";
import { InterviewPrepRequestSchema } from "@/lib/schemas";
import { store } from "@/lib/store";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = InterviewPrepRequestSchema.parse(await request.json());
    const prep = await generateInterviewPrep(
      body.project,
      body.finalDrafts,
      body.episodeCards,
      resolveWorkflowOptions({ context: body.context })
    );

    store.interviewPreps[id] = prep;

    return NextResponse.json({ interviewPrep: prep });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Interview prep failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
