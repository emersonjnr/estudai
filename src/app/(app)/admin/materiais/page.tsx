import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookMarked } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { resolveModel } from "@/ai/models";
import { chunkText } from "@/corpus/material";
import { PageHero } from "@/components/page-hero";
import { MaterialCard, NewMaterial, type MaterialRow, type TopicOpt } from "./materials-ui";

export const metadata: Metadata = { title: "Materiais" };
// Gerar questões de um trecho leva ~20–40 s no modelo grátis.
export const maxDuration = 90;

export default function MateriaisPage({ searchParams }: PageProps<"/admin/materiais">) {
  return (
    <>
      <Link href="/admin" className="font-semibold text-ink underline">
        ← Admin
      </Link>
      <PageHero
        overlap
        eyebrow="Administração"
        icon={BookMarked}
        title="Materiais"
        subtitle="Leis, resumos de autores e conteúdos que servem de fonte para as questões. A IA só pode usar o que está aqui."
      />
      <Suspense fallback={<p className="paper-card text-muted">Carregando…</p>}>
        <Materiais searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const FILTERS = [
  { id: "todos", label: "Todos" },
  { id: "rascunho", label: "Rascunhos" },
  { id: "validado", label: "Validados" },
  { id: "sem-assunto", label: "Sem assunto" },
] as const;

async function Materiais({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.id === sp.filtro)?.id ?? "todos";
  const { db } = await requireAdmin();
  const [{ data: mats }, { data: topics }, { data: boards }] = await Promise.all([
    db
      .from("materials")
      .select("id, title, kind, status, topic_id, board_slug, source_url, source_file, text, topics(title)")
      .order("created_at", { ascending: false }),
    db.from("topics").select("id, slug, title").order("title"),
    db.from("exam_boards").select("slug, name").neq("slug", "a-definir").order("name"),
  ]);
  const topicOpts: TopicOpt[] = (topics ?? []).map((t) => ({
    id: t.id as string,
    title: t.title as string,
    group: (t.slug as string).startsWith("bb-") ? "Banco do Brasil" : "Professores",
  }));
  const rows: MaterialRow[] = (mats ?? []).map((m) => ({
    id: m.id as string,
    title: m.title as string,
    kind: m.kind as MaterialRow["kind"],
    status: m.status as MaterialRow["status"],
    topicId: (m.topic_id as string | null) ?? null,
    topicTitle: (m.topics as unknown as { title: string } | null)?.title ?? null,
    boardSlug: (m.board_slug as string | null) ?? null,
    chars: (m.text as string).length,
    chunks: chunkText(m.text as string).length,
    sourceUrl: (m.source_url as string | null) ?? null,
    sourceFile: (m.source_file as string | null) ?? null,
    preview: (m.text as string).slice(0, 1500),
  }));
  const shown = rows.filter((r) => (filter === "todos" ? true : filter === "sem-assunto" ? !r.topicId : r.status === filter));
  const model = resolveModel("gerar_questoes");
  const aiLabel = model.provider === "groq" ? "IA grátis (Groq), custo zero" : `IA paga (${model.deployment}) — poucos centavos por trecho`;

  return (
    <div className="flex flex-col gap-4">
      <NewMaterial topics={topicOpts} boards={(boards ?? []) as { slug: string; name: string }[]} />
      <nav aria-label="Filtrar materiais" className="flex flex-wrap gap-1">
        {FILTERS.map((f) => {
          const n =
            f.id === "todos"
              ? rows.length
              : f.id === "sem-assunto"
                ? rows.filter((r) => !r.topicId).length
                : rows.filter((r) => r.status === f.id).length;
          return (
            <Link
              key={f.id}
              href={f.id === "todos" ? "/admin/materiais" : `/admin/materiais?filtro=${f.id}`}
              aria-current={filter === f.id ? "page" : undefined}
              className={`rounded-full px-3 py-1 text-sm font-semibold ${filter === f.id ? "bg-[var(--btn-dark)] text-white" : "bg-soft"}`}
            >
              {f.label} ({n})
            </Link>
          );
        })}
      </nav>
      {shown.length === 0 && <p className="paper-card text-sm text-muted">Nenhum material aqui.</p>}
      <ul className="flex flex-col gap-3">
        {shown.map((m) => (
          <MaterialCard key={m.id} m={m} topics={topicOpts} boards={(boards ?? []) as { slug: string; name: string }[]} aiLabel={aiLabel} />
        ))}
      </ul>
    </div>
  );
}
