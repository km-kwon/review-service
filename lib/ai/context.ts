import type { WorkflowContext } from "@/lib/schemas";
import { store } from "@/lib/store";

export type WorkflowContextInput = {
  context?: WorkflowContext;
  sourceDocumentIds?: string[];
};

export function resolveWorkflowOptions(input?: WorkflowContextInput) {
  const sourceDocumentIds = Array.from(
    new Set([
      ...(input?.context?.sourceDocumentIds ?? []),
      ...(input?.sourceDocumentIds ?? [])
    ])
  );
  const vectorStoreIds = store.sourceDocuments
    .filter((document) => sourceDocumentIds.includes(document.id))
    .map((document) => document.vector_store_id)
    .filter(Boolean) as string[];

  return {
    context: {
      ...(input?.context ?? {}),
      sourceDocumentIds,
      companySources: input?.context?.companySources ?? []
    },
    vectorStoreIds
  };
}
