import { NextResponse } from "next/server";

import { getRequestUserId, createSupabaseServiceClient } from "@/lib/supabase/server";
import { addSourceDocument, createId } from "@/lib/store";
import { hasOpenAIEnv, uploadFileForSearch } from "@/lib/openai";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const userId = await getRequestUserId(request);
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file is required" }, { status: 400 });
    }

    const id = createId("doc");
    const safeName = file.name.replace(/[^\w.-]+/g, "_");
    const storagePath = `${userId}/${id}-${safeName}`;
    const supabase = createSupabaseServiceClient();

    let storageStatus = "mock-stored";
    if (supabase) {
      const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "applicant-source-documents";
      const upload = await supabase.storage.from(bucket).upload(storagePath, file, {
        contentType: file.type || "application/octet-stream",
        upsert: false
      });

      if (upload.error) {
        return NextResponse.json({ error: upload.error.message }, { status: 500 });
      }
      storageStatus = "stored";
    }

    let openaiFileId: string | undefined;
    let vectorStoreId: string | undefined;
    let vectorStoreStatus = "mock-indexed";

    if (hasOpenAIEnv()) {
      const uploaded = await uploadFileForSearch(file);
      openaiFileId = uploaded.openaiFileId;
      vectorStoreId = uploaded.vectorStoreId;
      vectorStoreStatus = uploaded.vectorStoreStatus;
    }

    const document = {
      id,
      user_id: userId,
      file_name: file.name,
      storage_path: storagePath,
      openai_file_id: openaiFileId,
      vector_store_id: vectorStoreId,
      status: hasOpenAIEnv() ? vectorStoreStatus : storageStatus,
      metadata: {
        size: file.size,
        type: file.type,
        mock: !hasOpenAIEnv()
      },
      created_at: new Date().toISOString()
    };

    addSourceDocument(document);

    if (supabase) {
      await supabase.from("source_documents").insert(document);
    }

    return NextResponse.json({ document });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown upload error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
