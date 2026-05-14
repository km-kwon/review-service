import { NextResponse } from "next/server";

import { demoApplication, demoEpisodeCards, demoProfile } from "@/lib/demo-data";
import { getRequestUserId, createSupabaseServiceClient } from "@/lib/supabase/server";
import { store } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const userId = await getRequestUserId(request);
  const supabase = createSupabaseServiceClient();

  if (supabase && userId) {
    const { data: projects } = await supabase
      .from("application_projects")
      .select("id")
      .eq("user_id", userId);
    const projectIds = projects?.map((project) => project.id) ?? [];

    if (projectIds.length) {
      const { data: prompts } = await supabase
        .from("application_prompts")
        .select("id")
        .in("project_id", projectIds);
      const promptIds = prompts?.map((prompt) => prompt.id) ?? [];

      if (promptIds.length) {
        await supabase.from("essay_drafts").delete().in("prompt_id", promptIds);
      }
      await supabase.from("interview_preps").delete().in("project_id", projectIds);
      await supabase.from("application_prompts").delete().in("project_id", projectIds);
    }

    await supabase.from("application_projects").delete().eq("user_id", userId);
    await supabase.from("episode_cards").delete().eq("user_id", userId);
    await supabase.from("applicant_memory_snapshots").delete().eq("user_id", userId);
    await supabase.from("source_documents").delete().eq("user_id", userId);
    await supabase.from("applicant_profiles").delete().eq("user_id", userId);
  }

  store.episodeCards = [...demoEpisodeCards];
  store.profile = demoProfile;
  store.applications = [demoApplication];
  store.sourceDocuments = [];
  store.memorySnapshots = [];
  store.drafts = {};
  store.strategies = {};
  store.evaluations = {};
  store.interviewPreps = {};

  return NextResponse.json({ ok: true });
}
