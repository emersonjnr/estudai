import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Filter } from "lucide-react";
import { getFilterPool, myNotebooks } from "@/lib/data/question-filter";
import { applyFilter, countBy, filterQuery, parseFilter, SITUATIONS, type QFilter } from "@/domain/question-filter";
import { AREAS } from "@/domain/areas";
import { PageHero } from "@/components/page-hero";
import { NotebookItem, ResultActions } from "./filter-ui";

export const metadata: Metadata = { title: "Filtrar questões" };

export default function FiltrarPage({ searchParams }: PageProps<"/questoes/filtrar">) {
  return (
    <Suspense fallback={<p className="text-muted">Abrindo os filtros…</p>}>
      <Filtrar searchParams={searchParams} />
    </Suspense>
  );
}

const ORIGINS = [
  ["todas", "Todas", "Provas reais e inéditas juntas; as inéditas vêm marcadas como “Inédita”"],
  ["provas", "Provas anteriores", "Questões reais, com gabarito oficial"],
  ["ineditas", "Inéditas do meu edital", "Feitas para o seu concurso, revisadas"],
] as const;

/** Resumo curto de um caderno salvo. */
function summary(f: QFilter): string {
  const parts: string[] = [f.origem === "provas" ? "Provas anteriores" : f.origem === "todas" ? "Todas" : "Inéditas"];
  if (f.materias.length)
    parts.push(f.origem !== "ineditas" ? f.materias.map((m) => AREAS[m as keyof typeof AREAS] ?? m).join(", ") : `${f.materias.length} matéria(s)`);
  if (f.assunto) parts.push("1 assunto");
  if (f.bancas.length) parts.push(f.bancas.join(", "));
  if (f.anoMin) parts.push(`desde ${f.anoMin}`);
  if (f.prova) parts.push("1 prova");
  if (f.situacao !== "todas") parts.push(SITUATIONS[f.situacao].toLowerCase());
  return parts.join(" · ");
}

async function Filtrar({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseFilter(await searchParams);
  const [pool, notebooks] = await Promise.all([getFilterPool(f.origem, { todas: f.todas }), myNotebooks()]);
  const result = applyFilter(pool.items, f, pool.last);
  // Contagem de cada opção com os OUTROS filtros aplicados (quanto sobra se eu marcar esta).
  const byMateria = countBy(applyFilter(pool.items, { ...f, materias: [], assunto: null }, pool.last), "materia");
  const byAssunto = countBy(applyFilter(pool.items, { ...f, assunto: null }, pool.last), "assunto");
  const byBanca = countBy(applyFilter(pool.items, { ...f, bancas: [] }, pool.last), "banca");
  const byAno = countBy(applyFilter(pool.items, { ...f, anoMin: null }, pool.last), "ano");
  const materias = [...pool.materiaLabel].filter(([id]) => byMateria.has(id) || f.materias.includes(id));
  const bancas = [...new Set(pool.items.map((q) => q.banca).filter(Boolean) as string[])].sort();
  const anos = [...byAno.keys()].sort((a, b) => b - a);
  const query = filterQuery(f);
  const unseen = result.filter((q) => !pool.last.has(q.id)).length;
  const max = f.origem === "ineditas" ? 20 : 30;

  return (
    <>
      <PageHero
        overlap
        eyebrow="Questões · filtrar e resolver"
        icon={Filter}
        title="Filtrar questões"
        subtitle="Escolha matéria, banca, ano e situação. Resolva o resultado na hora ou salve como caderno para voltar depois."
      >
        <nav aria-label="Origem das questões" className="mt-3 flex flex-wrap gap-1 rounded-2xl bg-white/10 p-1">
          {ORIGINS.map(([id, label]) => (
            <Link
              key={id}
              href={`/questoes/filtrar?origem=${id}`}
              aria-current={f.origem === id ? "page" : undefined}
              className={`rounded-xl px-4 py-2 text-sm font-bold ${f.origem === id ? "bg-white text-[#0b1626]" : "text-white"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </PageHero>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form method="get" action="/questoes/filtrar" className="paper-card flex min-w-0 flex-col gap-5">
          <input type="hidden" name="origem" value={f.origem} />
          <p className="text-sm text-muted">{ORIGINS.find(([id]) => id === f.origem)?.[2]}.</p>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 font-bold">{f.origem !== "ineditas" ? "Matéria" : "Parte do edital"}</legend>
            {materias.length === 0 && <p className="text-sm text-muted">Ainda não há questões nesta origem.</p>}
            <div className="grid gap-1.5 sm:grid-cols-2">
              {materias.map(([id, label]) => (
                <label key={id} className="flex items-center gap-2 rounded-lg bg-soft px-3 py-2 text-sm">
                  <input type="checkbox" name="materia" value={id} defaultChecked={f.materias.includes(id)} className="size-4" />
                  <span className="flex-1">{label}</span>
                  <span className="text-xs text-muted">{byMateria.get(id) ?? 0}</span>
                </label>
              ))}
            </div>
            {f.origem !== "ineditas" && (
              <label className="flex items-center gap-2 text-sm text-muted">
                <input type="checkbox" name="todas" value="1" defaultChecked={f.todas} className="size-4" />
                Mostrar também matérias de outros cargos (saúde, direito, engenharia…)
              </label>
            )}
          </fieldset>

          {pool.assuntos.length > 0 && (
            <label className="flex flex-col gap-1">
              <span className="font-bold">Assunto</span>
              <select name="assunto" defaultValue={f.assunto ?? ""} className="field py-2 text-base">
                <option value="">Todos os assuntos</option>
                {[...pool.materiaLabel]
                  // Só as matérias com assunto (e, se o aluno marcou matérias, só as marcadas).
                  .filter(([pid]) => pool.assuntos.some((a) => a.materia === pid) && (!f.materias.length || f.materias.includes(pid)))
                  .map(([pid, pname]) => (
                    <optgroup key={pid} label={pname}>
                      {pool.assuntos
                        .filter((a) => a.materia === pid)
                        .map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.title} ({byAssunto.get(a.id) ?? 0})
                          </option>
                        ))}
                    </optgroup>
                  ))}
              </select>
            </label>
          )}

          {bancas.length > 0 && (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 font-bold">Banca</legend>
              <div className="flex flex-wrap gap-1.5">
                {bancas.map((b) => (
                  <label key={b} className="flex items-center gap-2 rounded-full bg-soft px-3 py-1.5 text-sm">
                    <input type="checkbox" name="banca" value={b} defaultChecked={f.bancas.includes(b)} className="size-4" />
                    {b} <span className="text-xs text-muted">{byBanca.get(b) ?? 0}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {f.origem !== "ineditas" && (
              <label className="flex flex-col gap-1">
                <span className="font-bold">Ano</span>
                <select name="ano" defaultValue={f.anoMin ?? ""} className="field py-2 text-base">
                  <option value="">Qualquer ano</option>
                  {anos.map((a) => (
                    <option key={a} value={a}>
                      De {a} em diante
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className="font-bold">Situação</span>
              <select name="situacao" defaultValue={f.situacao} className="field py-2 text-base">
                {Object.entries(SITUATIONS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {f.origem !== "ineditas" && pool.provas.length > 0 && (
            <label className="flex flex-col gap-1">
              <span className="font-bold">Prova específica (opcional)</span>
              <select name="prova" defaultValue={f.prova ?? ""} className="field py-2 text-base">
                <option value="">Todas as provas</option>
                {pool.provas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="flex flex-wrap gap-2">
            <button type="submit" className="btn-primary">
              <Filter aria-hidden className="size-4" /> Filtrar
            </button>
            <Link href={`/questoes/filtrar?origem=${f.origem}`} className="btn">
              Limpar filtros
            </Link>
          </div>
        </form>

        <aside className="flex flex-col gap-4">
          <section className="paper-card flex flex-col gap-3" aria-labelledby="res-t">
            <p className="eyebrow text-ink">Resultado</p>
            <h2 id="res-t" className="text-2xl font-extrabold">
              {result.length.toLocaleString("pt-BR")} {result.length === 1 ? "questão" : "questões"}
            </h2>
            <p className="text-sm text-muted">
              {unseen.toLocaleString("pt-BR")} você ainda não fez. O bloco começa por elas, depois as que você errou.
            </p>
            <ResultActions query={query} total={result.length} max={max} />
          </section>

          <section className="paper-card flex flex-col gap-2" aria-labelledby="cad-t">
            <h2 id="cad-t" className="font-bold">
              Meus cadernos
            </h2>
            {notebooks.length === 0 ? (
              <p className="text-sm text-muted">Monte um filtro e salve com um nome para voltar a ele com um toque.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-[var(--rule)]">
                {notebooks.map((n) => {
                  const nf = parseFilter(
                    Object.fromEntries([...new URLSearchParams(n.query).keys()].map((k) => [k, new URLSearchParams(n.query).getAll(k)])),
                  );
                  return <NotebookItem key={n.id} id={n.id} name={n.name} query={n.query} summary={summary(nf)} />;
                })}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
