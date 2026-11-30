/**
 * Gera a migração SQL de um edital estruturado: <edital>.config.json (números conferidos à mão) + <edital>.assuntos.json (IA, revisado).
 * Um concurso no catálogo por cargo/componente; matérias comuns usam os MESMOS tópicos (progresso vale entre eles).
 * Editais de alunos que já existem NÃO mudam (cada aluno tem a sua cópia); quem quiser a estrutura nova troca de concurso.
 *
 * Uso: npx tsx scripts/editais/to-sql.mts referencias/editais/a.config.json [b.config.json…] > supabase/migrations/<n>_x.sql
 */
import { readFile } from "node:fs/promises";

type Part = { name: string; questions: number; weight: number; sections: string[] };
type Cfg = {
  concurso: string;
  base_slug: string;
  base_unpublish?: boolean;
  nota: string;
  nota_pss?: string;
  fonte: { edital: string };
  prova: { options_count: number; duration_minutes: number; min_score_pct: number; essay?: unknown; parts: Part[] };
  exams: { slug: string; title: string; especifico: string; vacancies: number | null; salary_cents?: number; pss_only?: boolean }[];
  sections: { key: string; prefix: string; materia: string }[];
};
type Topic = { titulo: string; tipo: "conteudo" | "lei" | "autor_obra" | "documento"; prioridade: "alta" | "media" | "baixa" };
type Assuntos = Record<string, { assuntos: Topic[] }>;

const q = (s: string | null | undefined) => (s == null ? "null" : `'${s.replaceAll("'", "''")}'`);
const n = (x: number | null | undefined) => (x == null ? "null" : String(x));
const slugify = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "");

const out: string[] = [];
for (const cfgPath of process.argv.slice(2)) {
  const cfg: Cfg = JSON.parse(await readFile(cfgPath, "utf8"));
  const ass: Assuntos = JSON.parse(await readFile(cfgPath.replace(/\.config\.json$/, ".assuntos.json"), "utf8"));

  // Tópicos por seção (slug estável: prefixo da seção + título).
  const topicsBySection = new Map<string, { slug: string; t: Topic }[]>();
  for (const sec of cfg.sections) {
    const list = ass[sec.key]?.assuntos;
    if (!list?.length) throw new Error(`seção sem assuntos: ${sec.key} (rode estruturar.mts)`);
    const seen = new Set<string>();
    topicsBySection.set(
      sec.key,
      list.map((t) => {
        let slug = `${sec.prefix}-${slugify(t.titulo)}`;
        for (let i = 2; seen.has(slug); i++) slug = `${sec.prefix}-${slugify(t.titulo)}-${i}`;
        seen.add(slug);
        return { slug, t };
      }),
    );
  }

  out.push(`-- ===== ${cfg.concurso} =====`, `-- Fonte: ${cfg.fonte.edital}`);
  const all = [...topicsBySection.values()].flat();
  out.push(
    `insert into public.topics (slug, title, kind) values`,
    all.map(({ slug, t }) => `  (${q(slug)}, ${q(t.titulo)}, ${q(t.tipo)})`).join(",\n"),
    `on conflict (slug) do nothing;`,
    "",
  );

  const p = cfg.prova;
  for (const ex of cfg.exams) {
    const note = ex.pss_only && cfg.nota_pss ? `${cfg.nota} ${cfg.nota_pss}` : cfg.nota;
    const common = `options_count = ${p.options_count}, duration_minutes = ${p.duration_minutes}, min_score_pct = ${p.min_score_pct}, essay = ${p.essay ? `${q(JSON.stringify(p.essay))}::jsonb` : "null"}, structure_status = 'confirmada', template_exam_id = null, published = true`;
    if (ex.slug === cfg.base_slug) {
      out.push(`update public.exams set title = ${q(ex.title)}, vacancies = ${n(ex.vacancies)}, salary_cents = ${n(ex.salary_cents)}, note = ${q(note)}, ${common} where slug = ${q(ex.slug)};`);
    } else {
      out.push(
        `insert into public.exams (slug, organization_id, board_id, position_id, edital_number, title, situation, exam_date, registration_start, registration_end, vacancies, salary_cents, official_url, options_count, duration_minutes, min_score_pct, essay, published, structure_status, note)`,
        `select ${q(ex.slug)}, b.organization_id, b.board_id, b.position_id, b.edital_number, ${q(ex.title)}, b.situation, b.exam_date, b.registration_start, b.registration_end, ${n(ex.vacancies)}, ${n(ex.salary_cents)}, b.official_url, ${p.options_count}, ${p.duration_minutes}, ${p.min_score_pct}, ${p.essay ? `${q(JSON.stringify(p.essay))}::jsonb` : "null"}, true, 'confirmada', ${q(note)}`,
        `from public.exams b where b.slug = ${q(cfg.base_slug)}`,
        `on conflict (slug) do nothing;`,
      );
    }
    // Partes (só se o concurso ainda não tiver) e assuntos de cada parte.
    p.parts.forEach((part, i) => {
      out.push(
        `insert into public.exam_parts (exam_id, name, questions_count, weight, sort)`,
        `select e.id, ${q(part.name)}, ${part.questions}, ${part.weight}, ${i + 1} from public.exams e where e.slug = ${q(ex.slug)}`,
        `  and not exists (select 1 from public.exam_parts x where x.exam_id = e.id and x.name = ${q(part.name)});`,
      );
      const topics = part.sections.flatMap((s) => topicsBySection.get(s === "$especifico" ? ex.especifico : s) ?? []);
      if (!topics.length) throw new Error(`parte sem assuntos: ${ex.slug} / ${part.name}`);
      out.push(
        `insert into public.exam_topics (exam_id, part_id, topic_id, default_priority)`,
        `select e.id, ep.id, t.id, v.prio::public.priority_level from (values`,
        topics.map(({ slug, t }) => `  (${q(slug)}, ${q(t.prioridade)})`).join(",\n"),
        `) as v(topic_slug, prio)`,
        `join public.exams e on e.slug = ${q(ex.slug)}`,
        `join public.exam_parts ep on ep.exam_id = e.id and ep.name = ${q(part.name)}`,
        `join public.topics t on t.slug = v.topic_slug`,
        `on conflict do nothing;`,
      );
    });
    out.push("");
  }
  if (cfg.base_unpublish && !cfg.exams.some((e) => e.slug === cfg.base_slug)) {
    out.push(
      `-- O concurso genérico (sem componente) sai da lista; quem já estuda por ele continua com o seu edital.`,
      `update public.exams set published = false, note = ${q(`Substituído pelas opções por componente (${cfg.exams.length}). ${cfg.nota}`)} where slug = ${q(cfg.base_slug)};`,
      "",
    );
  }
}
console.log(out.join("\n"));
