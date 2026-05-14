import { NextResponse } from "next/server";

import { ApplicationCreateRequestSchema } from "@/lib/schemas";
import { getRequestUserId, createSupabaseServiceClient } from "@/lib/supabase/server";
import { addApplication, createId, store } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ applications: store.applications });
}

export async function POST(request: Request) {
  try {
    const userId = await getRequestUserId(request);
    const body = ApplicationCreateRequestSchema.parse(await request.json());
    const now = new Date().toISOString();
    const projectId = createId("app");
    const project = {
      id: projectId,
      user_id: userId,
      company: body.company,
      role: body.role,
      jd_text: body.jd_text,
      company_research: {},
      status: "researching" as const,
      created_at: now,
      updated_at: now,
      prompts: body.prompts.map((prompt, index) => ({
        ...prompt,
        id: prompt.id ?? createId(`prompt${index + 1}`),
        created_at: now
      }))
    };

    addApplication(project);

    const supabase = createSupabaseServiceClient();
    if (supabase) {
      const { prompts, ...projectRow } = project;
      await supabase.from("application_projects").insert(projectRow);
      await supabase.from("application_prompts").insert(
        prompts.map((prompt) => ({
          id: prompt.id,
          project_id: projectId,
          prompt_text: prompt.prompt_text,
          character_limit: prompt.character_limit,
          strategy: prompt.strategy ?? {},
          created_at: prompt.created_at
        }))
      );
    }

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Application create failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
