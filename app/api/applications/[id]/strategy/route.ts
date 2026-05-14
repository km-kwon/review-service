import { NextResponse } from "next/server";

import { generateApplicationStrategy } from "@/lib/ai-workflows";
import { resolveWorkflowOptions } from "@/lib/ai/context";
import { StrategyRequestSchema } from "@/lib/schemas";
import { store } from "@/lib/store";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = StrategyRequestSchema.parse(await request.json());
    const options = resolveWorkflowOptions({
      context: body.context,
      sourceDocumentIds: body.sourceDocumentIds
    });
    const output = await generateApplicationStrategy(
      body.project,
      body.episodeCards,
      options
    );

    store.strategies[id] = output;
    const project = store.applications.find((item) => item.id === id);
    if (project) {
      project.company_research = output.company_analysis;
      project.updated_at = new Date().toISOString();
      project.status = "drafting";
    }

    return NextResponse.json({ strategy: output });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Strategy generation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
