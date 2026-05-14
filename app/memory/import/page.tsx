import { MemoryImportClient } from "@/components/memory-import-client";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function MemoryImportPage() {
  return <MemoryImportClient sourceDocuments={store.sourceDocuments} />;
}
