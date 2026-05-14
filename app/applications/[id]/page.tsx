import { ApplicationWorkspaceClient } from "@/components/application-workspace-client";
import { demoApplication } from "@/lib/demo-data";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ApplicationWorkspacePage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = store.applications.find((item) => item.id === id) ?? {
    ...demoApplication,
    id
  };

  return (
    <ApplicationWorkspaceClient
      initialProject={project}
      episodeCards={store.episodeCards}
      initialStrategy={store.strategies[project.id]}
      initialDrafts={store.drafts}
      initialEvaluations={store.evaluations}
      initialInterviewPrep={store.interviewPreps[project.id]}
    />
  );
}
