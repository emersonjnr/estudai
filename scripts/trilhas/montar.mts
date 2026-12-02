/**
 * Trilhas gerais por carreira (exams.kind = 'trilha'): edital modelo montado com os assuntos que mais caem nos editais reais
 * da carreira e nas provas antigas (src/domain/career-track.ts). Rodar de novo refaz as partes e os assuntos (quem já
 * montou a trilha no edital dele não muda; vale para quem escolher daqui em diante).
 *
 *   npx tsx scripts/trilhas/montar.mts            # mostra o que vai gravar
 *   npx tsx scripts/trilhas/montar.mts --gravar
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local", quiet: true });
const { aliasTopics, buildTrack, fold } = await import("../../src/domain/career-track");
type TrackSource = import("../../src/domain/career-track").TrackSource;
type TrackBucket = import("../../src/domain/career-track").TrackBucket;

const GRAVAR = process.argv.includes("--gravar");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

const PROFESSOR: TrackBucket[] = [
  { name: "Língua Portuguesa", match: /portugu/, max: 14 },
  { name: "Conhecimentos pedagógicos e legislação", match: /pedag|legisla|gerais|gestao de sala/, max: 45 },
  { name: "Conhecimentos específicos", match: /espec/, max: 30 },
];

/** Leis de Santos: opcional nas trilhas de Professor (concursos da Prefeitura de Santos cobram). */
const SANTOS = {
  name: "Leis de Santos (opcional)",
  topics: [
    "santos-estatuto-magisterio-lc-752-2012",
    "santos-lei-organica",
    "santos-estatuto-servidores-lei-4623-84",
    "santos-plano-municipal-educacao-lei-3914-2021",
  ],
};

interface Def {
  slug: string;
  title: string;
  position: string;
  sources: string[];
  /** null = cada parte do edital vira uma parte da trilha (trilha de um edital só). */
  buckets: TrackBucket[] | null;
  /** Parte opcional (0 questões no simulado), com assuntos do catálogo pelo slug. */
  extra?: { name: string; topics: string[] };
}

const DEFS: Def[] = [
  {
    slug: "trilha-professor-peb-i",
    title: "Trilha geral de Professor – PEB I · Educação Infantil e anos iniciais",
    position: "peb-i",
    sources: ["praia-grande-2026-003-professor-adjunto-i", "santos-2026-79-professor-adjunto-i", "seduc-sp-2026-01-pefm-anos-iniciais"],
    buckets: PROFESSOR,
    extra: SANTOS,
  },
  {
    slug: "trilha-professor-peb-ii-lingua-portuguesa",
    title: "Trilha geral de Professor – PEB II · Língua Portuguesa",
    position: "peb-ii",
    sources: ["praia-grande-2026-003-professor-iii-lingua-portuguesa", "seduc-sp-2026-01-pefm-lingua-portuguesa"],
    buckets: PROFESSOR,
    extra: SANTOS,
  },
  {
    slug: "trilha-professor-peb-ii-matematica",
    title: "Trilha geral de Professor – PEB II · Matemática",
    position: "peb-ii",
    sources: ["praia-grande-2026-003-professor-iii-matematica", "seduc-sp-2026-01-pefm-matematica"],
    buckets: PROFESSOR,
    extra: SANTOS,
  },
  {
    slug: "trilha-bancario-escriturario",
    title: "Trilha geral Bancária – Escriturário / Agente comercial",
    position: "bancario-escriturario",
    sources: ["bb-2022-escriturario-agente-comercial"],
    buckets: null,
  },
  {
    slug: "trilha-bancario-ti",
    title: "Trilha geral Bancária – Agente de Tecnologia (TI)",
    position: "bancario-ti",
    sources: ["bb-2022-escriturario-agente-tecnologia"],
    buckets: null,
  },
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const { data: org } = await db.from("organizations").select("id").eq("slug", "trilha-geral").single();
if (!org) throw new Error("rode a migração 0040 antes");

async function all<T>(q: (from: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await q(from);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < 1000) return out;
  }
}
// Questões de provas antigas por matéria|assunto (classificação do acervo).
const bySub = new Map<string, number>();
for (const r of await all<{ area: string | null; subtopic: string | null }>((f) =>
  db
    .from("source_questions")
    .select("area, subtopic")
    .eq("annulled", false)
    .is("hidden_reason", null)
    .not("subtopic", "is", null)
    .range(f, f + 999),
))
  bySub.set(`${r.area}|${r.subtopic}`, (bySub.get(`${r.area}|${r.subtopic}`) ?? 0) + 1);
// Conteúdo pronto por assunto (decide qual assunto representa os repetidos): inéditas aprovadas + aula guiada.
const ready = new Map<string, number>();
for (const r of await all<{ topic_id: string }>((f) =>
  db
    .from("questions")
    .select("topic_id")
    .is("owner_id", null)
    .eq("status", "aprovada")
    .not("topic_id", "is", null)
    .range(f, f + 999),
))
  ready.set(r.topic_id, (ready.get(r.topic_id) ?? 0) + 1);
for (const r of await all<{ topic_id: string }>((f) =>
  db
    .from("topic_lessons")
    .select("topic_id")
    .range(f, f + 999),
))
  ready.set(r.topic_id, (ready.get(r.topic_id) ?? 0) + 20);

// Equivalências calculadas uma vez, sobre todos os assuntos dos editais (assim A→B vale em toda trilha, sem cadeia).
const catalogTopicIds = new Set(
  (
    await all<{ topic_id: string }>((f) =>
      db
        .from("exam_topics")
        .select("topic_id")
        .range(f, f + 999),
    )
  ).map((r) => r.topic_id),
);
const catalogTopics: { id: string; title: string }[] = [];
for (const chunk of [...catalogTopicIds].reduce<string[][]>((a, id, i) => (i % 200 ? a[a.length - 1].push(id) : a.push([id]), a), [])) {
  const { data } = await db.from("topics").select("id, title").in("id", chunk);
  catalogTopics.push(...((data ?? []) as { id: string; title: string }[]));
}
const alias = aliasTopics(catalogTopics, (id) => ready.get(id) ?? 0);
console.log(
  `Assuntos do catálogo: ${catalogTopics.length}; equivalentes: ${[...alias.values()].filter(Boolean).length}; municipais: ${[...alias.values()].filter((v) => !v).length}`,
);

for (const d of DEFS) {
  const { data: exams, error } = await db
    .from("exams")
    .select("id, slug, title, options_count, duration_minutes, essay, exam_parts(id, name, questions_count, sort)")
    .in("slug", d.sources);
  if (error) throw error;
  if ((exams ?? []).length !== d.sources.length) throw new Error(`${d.slug}: edital de origem faltando`);
  const sources: TrackSource[] = [];
  for (const e of exams!) {
    const parts = [...((e.exam_parts as { id: string; name: string; questions_count: number; sort: number }[]) ?? [])].sort(
      (a, b) => a.sort - b.sort,
    );
    const { data: ets } = await db.from("exam_topics").select("part_id, topic_id, default_priority").eq("exam_id", e.id);
    sources.push({
      slug: e.slug as string,
      optionsCount: e.options_count as number,
      durationMinutes: (e.duration_minutes as number | null) ?? null,
      parts: parts.map((p) => ({
        name: p.name,
        questions: p.questions_count,
        topics: (ets ?? []).filter((t) => t.part_id === p.id).map((t) => ({ id: t.topic_id as string, priority: t.default_priority })),
      })),
    });
  }
  const buckets = d.buckets ?? sources[0].parts.map((p) => ({ name: p.name, match: new RegExp(`^${esc(fold(p.name))}$`) }));
  const ids = [...new Set(sources.flatMap((s) => s.parts.flatMap((p) => p.topics.map((t) => t.id))))];
  const { data: tps } = await db.from("topics").select("id, title, past_area, past_subtopics").in("id", ids);
  const incidence = new Map(
    (tps ?? []).map((t) => [
      t.id as string,
      ((t.past_subtopics as string[] | null) ?? []).reduce((a, s) => a + (bySub.get(`${t.past_area}|${s}`) ?? 0), 0),
    ]),
  );
  // O assunto que representa os repetidos herda a maior incidência entre eles.
  for (const [from, to] of alias) if (to) incidence.set(to, Math.max(incidence.get(to) ?? 0, incidence.get(from) ?? 0));
  const track = buildTrack(sources, buckets, incidence, alias);
  if (GRAVAR && d === DEFS[0]) {
    const pairs = [...alias].filter(([, to]) => to).map(([topic_id, same_as]) => ({ topic_id, same_as }));
    if (pairs.length) {
      const { error: ea } = await db.from("topic_aliases").upsert(pairs, { onConflict: "topic_id" });
      if (ea) throw ea;
    }
  }
  const essay = exams!.map((e) => e.essay).find(Boolean) ?? null;
  const names = exams!.map((e) => String(e.title).split(" – ")[0]);
  const note = `Montada com os assuntos que mais caem em ${[...new Set(names)].join(", ")} e nas provas antigas. Sem data de prova: o plano cobre tudo no seu ritmo. Quando abrir um edital, troque e leve o seu progresso.`;

  console.log(`\n▶ ${d.title}`);
  for (const p of track.parts)
    console.log(`  ${p.name}: ${p.questions} questões, ${p.topics.length} assuntos (${p.topics.filter((t) => t.priority === "alta").length} alta)`);
  if (process.argv.includes("--ver")) {
    const { data: tt } = await db
      .from("topics")
      .select("id, title")
      .in(
        "id",
        track.parts.flatMap((p) => p.topics.map((t) => t.id)),
      );
    const name = new Map((tt ?? []).map((t) => [t.id as string, t.title as string]));
    for (const p of track.parts)
      console.log(`  [${p.name}]\n${p.topics.map((t) => `    ${t.priority.padEnd(5)} ${t.score} ${name.get(t.id)}`).join("\n")}`);
  }
  if (track.unmatched.length) console.log(`  ⚠ fora da trilha: ${track.unmatched.join(" | ")}`);
  if (!GRAVAR) continue;

  const { data: pos } = await db.from("positions").select("id").eq("slug", d.position).single();
  const { data: ex, error: e1 } = await db
    .from("exams")
    .upsert(
      {
        slug: d.slug,
        kind: "trilha",
        organization_id: org.id,
        position_id: pos!.id,
        board_id: null,
        title: d.title,
        situation: "previsto",
        exam_date: null,
        options_count: track.optionsCount,
        duration_minutes: track.durationMinutes,
        essay,
        published: true,
        structure_status: "confirmada",
        note,
      },
      { onConflict: "slug" },
    )
    .select("id")
    .single();
  if (e1) throw e1;
  await db.from("exam_parts").delete().eq("exam_id", ex.id);
  // Parte opcional, fora da contagem da prova (0 questões): ex.: leis de Santos para quem mira a Prefeitura de Santos.
  if (d.extra) {
    const { data: et } = await db.from("topics").select("id, slug").in("slug", d.extra.topics);
    const bySlug = new Map((et ?? []).map((t) => [t.slug as string, t.id as string]));
    const missing = d.extra.topics.filter((s) => !bySlug.has(s));
    if (missing.length) throw new Error(`${d.slug}: assuntos faltando ${missing.join(", ")}`);
    track.parts.push({
      name: d.extra.name,
      questions: 0,
      topics: d.extra.topics.map((s) => ({ id: bySlug.get(s)!, priority: "baixa" as const, score: 0 })),
    });
  }
  for (const [i, p] of track.parts.entries()) {
    const { data: part, error: e2 } = await db
      .from("exam_parts")
      .insert({ exam_id: ex.id, name: p.name, questions_count: p.questions, weight: 1, sort: i + 1 })
      .select("id")
      .single();
    if (e2) throw e2;
    const { error: e3 } = await db
      .from("exam_topics")
      .insert(p.topics.map((t, j) => ({ exam_id: ex.id, part_id: part.id, topic_id: t.id, default_priority: t.priority, sort: j + 1 })));
    if (e3) throw e3;
  }
  console.log("  ✓ gravada");
}
