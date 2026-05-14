import { z } from "zod";

type ResponsesJsonOptions<TSchema extends z.ZodTypeAny> = {
  type: string;
  schema: TSchema;
  system: string;
  user: string;
  vectorStoreIds?: string[];
};

const OPENAI_BASE_URL = "https://api.openai.com/v1";

export function hasOpenAIEnv() {
  return Boolean(process.env.OPENAI_API_KEY);
}

function getModel() {
  return process.env.OPENAI_MODEL ?? "gpt-4.1-mini";
}

function extractOutputText(payload: unknown) {
  const response = payload as {
    output_text?: string;
    output?: Array<{
      content?: Array<{
        type?: string;
        text?: string;
      }>;
    }>;
  };

  if (response.output_text) {
    return response.output_text;
  }

  return (
    response.output
      ?.flatMap((item) => item.content ?? [])
      .map((content) => content.text)
      .filter(Boolean)
      .join("\n") ?? ""
  );
}

function parseJsonFromText(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error("AI returned an empty response.");
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("AI returned non-JSON output.");
  }
}

async function openaiFetch(path: string, init: RequestInit) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const response = await fetch(`${OPENAI_BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      ...(init.headers ?? {})
    }
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`OpenAI request failed: ${response.status} ${detail.slice(0, 300)}`);
  }

  return response.json();
}

export async function responsesJson<TSchema extends z.ZodTypeAny>({
  type,
  schema,
  system,
  user,
  vectorStoreIds = []
}: ResponsesJsonOptions<TSchema>): Promise<z.infer<TSchema>> {
  const tools = vectorStoreIds.length
    ? [
        {
          type: "file_search",
          vector_store_ids: vectorStoreIds,
          max_num_results: 8
        }
      ]
    : undefined;

  const payload = await openaiFetch("/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: getModel(),
      instructions: system,
      input: `${user}\n\nReturn only valid JSON for schema: ${type}.`,
      tools,
      store: false
    })
  });

  const parsedJson = parseJsonFromText(extractOutputText(payload));
  return schema.parse(parsedJson);
}

export async function uploadFileForSearch(file: File) {
  const form = new FormData();
  form.append("purpose", "assistants");
  form.append("file", file);

  const uploaded = (await openaiFetch("/files", {
    method: "POST",
    body: form
  })) as { id: string };

  const vectorStore = (await openaiFetch("/vector_stores", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: `ApplicantOS ${file.name}`,
      file_ids: [uploaded.id],
      metadata: {
        product: "ApplicantOS"
      }
    })
  })) as { id: string; status?: string };

  return {
    openaiFileId: uploaded.id,
    vectorStoreId: vectorStore.id,
    vectorStoreStatus: vectorStore.status ?? "in_progress"
  };
}
