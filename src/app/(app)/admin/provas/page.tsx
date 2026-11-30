import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { ExtractButton, UploadForm } from "./provas-ui";

export default function ProvasPage() {
  return (
    <Suspense fallback={<p className="text-muted">Carregando…</p>}>
      <Provas />
    </Suspense>
  );
}

const STATUS: Record<string, string> = {
  pendente: "⏳ falta organizar as questões",
  extraida: "✅ questões organizadas",
  escaneado: "🖼️ PDF escaneado (sem texto): precisa de leitura por imagem, que é paga",
  erro: "⚠️ erro",
};

async function Provas() {
  const { db } = await requireAdmin();
  const [{ data: boards }, { data: exams }] = await Promise.all([
    db.from("exam_boards").select("slug, name").order("name"),
    db
      .from("source_exams")
      .select("id, title, year, kind, org_label, extraction_status, chunks_total, chunks_done, text_chars, created_at, exam_boards(name), source_questions(count)")
      .order("created_at", { ascending: false })
      .limit(60),
  ]);

  return (
    <>
      <nav>
        <Link href="/admin" className="font-semibold text-ink underline">
          ← Admin
        </Link>
      </nav>
      <h1 className="font-hand text-3xl text-ink">Provas e editais</h1>
      <p className="text-sm text-muted">
        Suba provas anteriores e editais em PDF, baixados dos sites oficiais das bancas e prefeituras. Eles ficam <b>só para uso
        interno</b>: mostram o estilo de cada banca e o que mais cai. O aluno nunca vê a prova original, só questões inéditas.
      </p>
      <UploadForm boards={boards ?? []} />

      <section className="paper-card flex flex-col gap-2">
        <h2 className="text-lg font-bold">Enviados</h2>
        {!exams?.length && <p className="text-sm text-muted">Nenhum ainda.</p>}
        <ul className="flex flex-col gap-2">
          {exams?.map((e) => {
            const n = (e.source_questions as unknown as { count: number }[] | null)?.[0]?.count ?? 0;
            const status = String(e.extraction_status);
            return (
              <li key={e.id} className="flex flex-col gap-1 rounded-xl border-2 border-[var(--rule)] p-2 text-sm">
                <b>{e.title}</b>
                <span className="text-muted">
                  {(e.exam_boards as unknown as { name: string } | null)?.name ?? "banca ?"} · {e.org_label ?? ""} · {e.year} · {e.kind} ·{" "}
                  {n} questões organizadas
                </span>
                <span>{STATUS[status] ?? (status.startsWith("nao_aplica") ? "📄 guardado (edital/gabarito)" : status)}</span>
                {status === "pendente" && (
                  <ExtractButton id={e.id} done={e.chunks_done} total={e.chunks_total} />
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
