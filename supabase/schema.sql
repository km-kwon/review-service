create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.applicant_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  core_persona text not null default '',
  recurring_patterns jsonb not null default '[]'::jsonb,
  signature_phrases jsonb not null default '[]'::jsonb,
  weakness_frames jsonb not null default '[]'::jsonb,
  differentiators jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.source_documents (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  openai_file_id text,
  vector_store_id text,
  status text not null default 'uploaded',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.applicant_memory_snapshots (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  core_persona text not null default '',
  summary jsonb not null default '{}'::jsonb,
  source_document_ids jsonb not null default '[]'::jsonb,
  vector_store_ids text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.episode_cards (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null,
  title text not null,
  period text not null default '',
  one_line_summary text not null default '',
  situation text not null default '',
  task_or_problem text not null default '',
  action text not null default '',
  result text not null default '',
  competency_tags text[] not null default '{}',
  prompt_matches text[] not null default '{}',
  distinctiveness_score int not null default 0 check (distinctiveness_score between 0 and 100),
  distinctiveness_reason text not null default '',
  details_to_preserve jsonb not null default '[]'::jsonb,
  risks jsonb not null default '[]'::jsonb,
  missing_questions jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'confirmed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.application_projects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null,
  role text not null,
  jd_text text not null,
  company_research jsonb not null default '{}'::jsonb,
  status text not null default 'researching' check (status in ('researching', 'drafting', 'reviewing', 'ready')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.application_prompts (
  id text primary key,
  project_id text not null references public.application_projects(id) on delete cascade,
  prompt_text text not null,
  character_limit int not null check (character_limit between 100 and 5000),
  strategy jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.essay_drafts (
  id text primary key default gen_random_uuid()::text,
  prompt_id text not null references public.application_prompts(id) on delete cascade,
  version int not null default 1,
  content text not null,
  character_count int not null default 0,
  used_episode_ids jsonb not null default '[]'::jsonb,
  claim_trace jsonb not null default '[]'::jsonb,
  evaluation jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.interview_preps (
  id text primary key default gen_random_uuid()::text,
  project_id text not null references public.application_projects(id) on delete cascade,
  questions jsonb not null default '[]'::jsonb,
  pressure_questions jsonb not null default '[]'::jsonb,
  answer_outlines jsonb not null default '[]'::jsonb,
  reverse_questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_runs (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  input jsonb not null default '{}'::jsonb,
  output jsonb,
  prompt_key text,
  prompt_version text,
  model text,
  source_document_ids jsonb not null default '[]'::jsonb,
  vector_store_ids text[] not null default '{}',
  validated boolean not null default false,
  status text not null default 'queued' check (status in ('queued', 'running', 'succeeded', 'failed')),
  error text,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_run_sources (
  id text primary key default gen_random_uuid()::text,
  ai_run_id text not null references public.ai_runs(id) on delete cascade,
  source_document_id text references public.source_documents(id) on delete set null,
  openai_file_id text,
  vector_store_id text,
  relevance_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_prompt_versions (
  id text primary key default gen_random_uuid()::text,
  workflow_type text not null,
  prompt_key text not null,
  prompt_version text not null,
  source_skill_names text[] not null default '{}',
  schema_name text not null,
  prompt_body text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (prompt_key, prompt_version)
);

create index if not exists episode_cards_user_idx on public.episode_cards(user_id);
create index if not exists episode_cards_tags_idx on public.episode_cards using gin(competency_tags);
create index if not exists application_projects_user_idx on public.application_projects(user_id);
create index if not exists applicant_memory_snapshots_user_idx on public.applicant_memory_snapshots(user_id);
create index if not exists source_documents_user_idx on public.source_documents(user_id);
create index if not exists ai_runs_user_idx on public.ai_runs(user_id);
create index if not exists ai_run_sources_run_idx on public.ai_run_sources(ai_run_id);
create index if not exists ai_prompt_versions_key_idx on public.ai_prompt_versions(prompt_key, active);

drop trigger if exists set_applicant_profiles_updated_at on public.applicant_profiles;
create trigger set_applicant_profiles_updated_at
before update on public.applicant_profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_episode_cards_updated_at on public.episode_cards;
create trigger set_episode_cards_updated_at
before update on public.episode_cards
for each row execute function public.set_updated_at();

drop trigger if exists set_application_projects_updated_at on public.application_projects;
create trigger set_application_projects_updated_at
before update on public.application_projects
for each row execute function public.set_updated_at();

alter table public.applicant_profiles enable row level security;
alter table public.source_documents enable row level security;
alter table public.applicant_memory_snapshots enable row level security;
alter table public.episode_cards enable row level security;
alter table public.application_projects enable row level security;
alter table public.application_prompts enable row level security;
alter table public.essay_drafts enable row level security;
alter table public.interview_preps enable row level security;
alter table public.ai_runs enable row level security;
alter table public.ai_run_sources enable row level security;
alter table public.ai_prompt_versions enable row level security;

create policy "profiles own rows" on public.applicant_profiles
for all using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "source docs own rows" on public.source_documents
for all using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "memory snapshots own rows" on public.applicant_memory_snapshots
for all using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "episode cards own rows" on public.episode_cards
for all using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "application projects own rows" on public.application_projects
for all using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "application prompts by project owner" on public.application_prompts
for all using (
  exists (
    select 1 from public.application_projects p
    where p.id = application_prompts.project_id
      and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.application_projects p
    where p.id = application_prompts.project_id
      and p.user_id = auth.uid()
  )
);

create policy "essay drafts by project owner" on public.essay_drafts
for all using (
  exists (
    select 1
    from public.application_prompts prompt
    join public.application_projects project on project.id = prompt.project_id
    where prompt.id = essay_drafts.prompt_id
      and project.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.application_prompts prompt
    join public.application_projects project on project.id = prompt.project_id
    where prompt.id = essay_drafts.prompt_id
      and project.user_id = auth.uid()
  )
);

create policy "interview prep by project owner" on public.interview_preps
for all using (
  exists (
    select 1 from public.application_projects p
    where p.id = interview_preps.project_id
      and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.application_projects p
    where p.id = interview_preps.project_id
      and p.user_id = auth.uid()
  )
);

create policy "ai runs own rows" on public.ai_runs
for all using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "ai run sources by ai run owner" on public.ai_run_sources
for all using (
  exists (
    select 1 from public.ai_runs run
    where run.id = ai_run_sources.ai_run_id
      and run.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.ai_runs run
    where run.id = ai_run_sources.ai_run_id
      and run.user_id = auth.uid()
  )
);

create policy "prompt versions readable" on public.ai_prompt_versions
for select using (true);

insert into public.ai_prompt_versions (
  workflow_type,
  prompt_key,
  prompt_version,
  source_skill_names,
  schema_name,
  prompt_body,
  active
) values
  ('memory', 'applicant-memory.summary', '2026-05-14.skill-derived.v1', array['sure-applicant-memory'], 'ApplicantMemorySummarySchema', 'See lib/ai/prompts/memory.ts', true),
  ('episode_extraction', 'episodes.extract', '2026-05-14.skill-derived.v1', array['sure-episode-extractor','sure-applicant-memory'], 'EpisodeExtractionOutputSchema', 'See lib/ai/prompts/episode-extractor.ts', true),
  ('profile', 'profile.analyze-traits', '2026-05-14.skill-derived.v1', array['sure-trait-analyzer','sure-applicant-memory'], 'ApplicantProfileSchema', 'See lib/ai/prompts/trait-analyzer.ts', true),
  ('strategy', 'applications.strategy', '2026-05-14.skill-derived.v1', array['sure-application-strategist','sure-applicant-memory'], 'StrategyOutputSchema', 'See lib/ai/prompts/application-strategist.ts', true),
  ('draft', 'drafts.write', '2026-05-14.skill-derived.v1', array['sure-application-strategist','sure-applicant-memory'], 'DraftOutputSchema', 'See lib/ai/prompts/draft-writer.ts', true),
  ('humanize', 'drafts.humanize', '2026-05-14.skill-derived.v1', array['sure-applicant-memory'], 'DraftOutputSchema', 'See lib/ai/prompts/draft-writer.ts', true),
  ('evaluation', 'drafts.evaluate', '2026-05-14.skill-derived.v1', array['sure-interview-prep','sure-application-strategist'], 'EvaluationOutputSchema', 'See lib/ai/prompts/evaluator.ts', true),
  ('interview_prep', 'applications.interview-prep', '2026-05-14.skill-derived.v1', array['sure-interview-prep','sure-applicant-memory'], 'InterviewPrepOutputSchema', 'See lib/ai/prompts/interview-prep.ts', true)
on conflict (prompt_key, prompt_version) do update set
  source_skill_names = excluded.source_skill_names,
  schema_name = excluded.schema_name,
  prompt_body = excluded.prompt_body,
  active = excluded.active;

insert into storage.buckets (id, name, public)
values ('applicant-source-documents', 'applicant-source-documents', false)
on conflict (id) do nothing;

create policy "source document files by user" on storage.objects
for all using (
  bucket_id = 'applicant-source-documents'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'applicant-source-documents'
  and (storage.foldername(name))[1] = auth.uid()::text
);
