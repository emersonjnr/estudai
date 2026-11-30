import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { ItemActions, RunButton } from "./radar-ui";

export default function RadarPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando o radar…</p>}>
      <Radar />
    </Suspense>
  );
}

const br = (iso: string | null) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "—");

async function Radar() {
  const { db } = await requireAdmin();
  const [{ data: sources }, { data: items }, { data: exams }, { data: docs }] = await Promise.all([
    db.from("radar_sources").select("id, slug, name, last_run_at, last_error"),
    db.from("radar_items").select("*").order("first_seen_at", { ascending: false }).limit(200),
    db.from("exams").select("id, title").order("title"),
    db.from("exam_documents").select("radar_item_id, label, kind, url, first_seen_at").order("first_seen_at", { ascending: false }),
  ]);
  const sourceName = new Map((sources ?? []).map((s) => [s.id, s.name]));
  const docsBy = new Map<string, typeof docs>();
  (docs ?? []).forEach((d) => docsBy.set(d.radar_item_id, [...(docsBy.get(d.radar_item_id) ?? []), d]));

  const groups = [
    { title: "Baixada · professor · novos", list: (items ?? []).filter((i) => i.region_match && i.teacher_match && i.status === "novo") },
    {
      title: "Baixada · outras carreiras (para quando abrirem)",
      list: (items ?? []).filter((i) => i.region_match && !i.teacher_match && i.status === "novo"),
    },
    { title: "Já no catálogo", list: (items ?? []).filter((i) => i.status === "cadastrado") },
    { title: "Fora da Baixada", list: (items ?? []).filter((i) => !i.region_match && i.status === "novo") },
  ];

  return (
    <>
      <nav>
        <Link href="/admin" className="font-semibold text-ink underline">
          ← Admin
        </Link>
      </nav>
      <h1 className="font-hand text-3xl text-ink">Radar de editais</h1>
      <section className="paper-card flex flex-col gap-2 text-sm">
        {(sources ?? []).map((s) => (
          <p key={s.slug}>
            <b>{s.name}</b>: última leitura{" "}
            {s.last_run_at ? new Date(s.last_run_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "nunca"}
            {s.last_error && <span className="block text-bad">⚠️ {s.last_error}</span>}
          </p>
        ))}
        <p className="text-muted">
          Roda sozinho todo dia às 6h. IBAM: concursos, cargos e documentos oficiais. PCI: detecta concursos de todas as bancas em SP (só a lista e o
          link). Documento novo de concurso do catálogo avisa os alunos automaticamente.
        </p>
        <RunButton />
      </section>

      {groups.map((g) => (
        <details key={g.title} open={g.title.includes("professor")} className="paper-card">
          <summary className="cursor-pointer text-lg font-bold">
            {g.title} ({g.list.length})
          </summary>
          <div className="mt-3 flex flex-col gap-3">
            {g.list.map((i) => (
              <article key={i.id} className="flex flex-col gap-1 rounded-xl border-2 border-[var(--rule)] p-3 text-sm">
                <a href={i.url} target="_blank" rel="noopener noreferrer" className="font-bold text-ink underline">
                  {i.title} ↗
                </a>
                <span className="text-xs font-semibold text-muted">Fonte: {sourceName.get(i.source_id) ?? "?"}</span>
                <span className="text-muted">
                  {i.situation ?? "situação ?"} · inscrições {br(i.registration_start)} a {br(i.registration_end)} · {i.vacancies ?? "?"} vagas
                  {i.changed_at ? ` · mudou em ${br(i.changed_at)}` : ""}
                </span>
                {(i.cargos as string[]).length > 0 && (
                  <span className="text-xs">
                    Cargos: {(i.cargos as string[]).slice(0, 6).join(" · ")}
                    {(i.cargos as string[]).length > 6 ? " …" : ""}
                  </span>
                )}
                {(docsBy.get(i.id) ?? []).length > 0 && (
                  <ul className="text-xs">
                    {docsBy.get(i.id)!.map((d) => (
                      <li key={d.url}>
                        📄{" "}
                        <a href={d.url} target="_blank" rel="noopener noreferrer" className="underline">
                          {d.label}
                        </a>{" "}
                        <span className="text-muted">({d.kind})</span>
                      </li>
                    ))}
                  </ul>
                )}
                {i.status === "novo" && <ItemActions itemId={i.id} teacher={i.teacher_match} exams={exams ?? []} />}
              </article>
            ))}
            {g.list.length === 0 && <p className="text-sm text-muted">Nada aqui.</p>}
          </div>
        </details>
      ))}
    </>
  );
}
