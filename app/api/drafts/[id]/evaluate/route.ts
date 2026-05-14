import { NextResponse } from "next/server";

import { evaluateDraft } from "@/lib/ai-workflows";
import { resolveWorkflowOptions } from "@/lib/ai/context";
import { EvaluateRequestSchema } from "@/lib/schemas";
import { store } from "@/lib/store";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = EvaluateRequestSchema.parse(await request.json());
    const evaluation = await evaluateDraft(
      body.draft,
      body.project,
      resolveWorkflowOptions({ context: body.context })
    );

    store.evaluations[id] = evaluation;

    return NextResponse.json({ evaluation });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Evaluation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
