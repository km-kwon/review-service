# ApplicantOS

Private AI-powered Korean job application OS for building an experience bank, mapping evidence to 자기소개서 prompts, drafting, evaluating, and preparing interviews.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Without Supabase/OpenAI env vars, the app runs in demo mode with fake seed data and validated mock AI workflow outputs.

## Environment

Copy `.env.example` to `.env.local` and fill:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=applicant-source-documents
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
```

## Supabase

Run `supabase/schema.sql` in the Supabase SQL editor. It creates the MVP tables, private storage bucket, indexes, triggers, and Row Level Security policies so users can only access their own rows.

## AI Routes

- `POST /api/memory/summarize`
- `POST /api/documents/upload`
- `POST /api/episodes/extract`
- `POST /api/profile/analyze`
- `POST /api/applications/[id]/strategy`
- `POST /api/applications/[id]/draft`
- `POST /api/drafts/[id]/humanize`
- `POST /api/drafts/[id]/evaluate`
- `POST /api/applications/[id]/interview-prep`

All AI workflow responses are parsed and validated with Zod before returning/saving. The OpenAI key is only read server-side.

## Skill-Derived Workflows

The production app does not call Codex skills at runtime. The installed ApplicantOS skills were converted into app-level prompt modules:

- `sure-applicant-memory` -> `lib/ai/prompts/memory.ts`
- `sure-episode-extractor` -> `lib/ai/prompts/episode-extractor.ts`
- `sure-trait-analyzer` -> `lib/ai/prompts/trait-analyzer.ts`
- `sure-application-strategist` -> `lib/ai/prompts/application-strategist.ts`
- `sure-interview-prep` -> `lib/ai/prompts/interview-prep.ts`

`lib/ai/context.ts` resolves selected `source_documents` into OpenAI `vector_store_id`s so route handlers can use Responses API `file_search` without exposing private documents or API keys to the client.
