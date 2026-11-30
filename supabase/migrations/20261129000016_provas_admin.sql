-- 0016 — Admin sobe PDFs de provas/editais (uso interno): texto extraído sem IA, questões organizadas aos pedaços.
alter table public.source_exams
  add column if not exists kind text not null default 'prova' check (kind in ('prova', 'edital', 'gabarito')),
  add column if not exists uploaded_by uuid references auth.users(id) on delete set null,
  add column if not exists text_path text,           -- texto extraído (bucket corpus), para não reprocessar o PDF
  add column if not exists text_chars int,
  add column if not exists chunks_total int not null default 0,
  add column if not exists chunks_done int not null default 0,
  add column if not exists org_label text;          -- órgão/cidade como o admin digitou (quando não há organizations)
