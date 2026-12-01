"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { getFilterPool } from "@/lib/data/question-filter";
import { applyFilter, filterQuery, groupByMateria, parseFilter, pickFiltered } from "@/domain/question-filter";
import { encodeMixed, mixBlock } from "@/domain/question-block";
import { log } from "@/lib/log";

type R = { ok: false; message: string } | { ok: true };

function fromQuery(query: string) {
  const sp: Record<string, string[]> = {};
  for (const [k, v] of new URLSearchParams(query.slice(0, 2000))) (sp[k] ??= []).push(v);
  return parseFilter(sp);
}

/** Sorteia um bloco do resultado do filtro (não resolvidas primeiro) e abre a tela de resolver. */
export async function startFiltered(query: string, size: number): Promise<R> {
  const f = fromQuery(String(query));
  const pool = await getFilterPool(f.origem, { todas: f.todas });
  const max = f.origem === "ineditas" ? 20 : 30;
  const n = Math.min(Math.max(1, Math.trunc(size) || 10), max);
  const found = applyFilter(pool.items, f, pool.last);
  // "Todas": ~60% de provas reais e 40% de inéditas (no máximo 20 inéditas por bloco).
  const kindOf = new Map(found.map((q) => [q.id, q.kind ?? (f.origem === "ineditas" ? "banco" : "provas")]));
  const picked =
    f.origem === "todas"
      ? mixBlock(
          pickFiltered(
            found.filter((q) => q.kind === "provas"),
            pool.last,
            n,
          ),
          pickFiltered(
            found.filter((q) => q.kind === "banco"),
            pool.last,
            Math.min(n, 20),
          ),
          n,
        ).map((x) => x.id)
      : pickFiltered(found, pool.last, n);
  // Vem agrupado por matéria e assunto, não misturado.
  const ids = groupByMateria(
    picked,
    pool.items,
    [...pool.materiaLabel.keys()],
    pool.assuntos.map((x) => x.id),
  );
  if (!ids.length) return { ok: false, message: "Nenhuma questão com esses filtros. Tire algum filtro e tente de novo." };
  if (f.origem === "todas") redirect(`/questoes/bloco?ids=${encodeMixed(ids.map((id) => ({ id, kind: kindOf.get(id) ?? "provas" })))}`);
  redirect(`${f.origem === "provas" ? "/provas/bloco" : "/questoes/bloco"}?ids=${ids.join(",")}`);
}

/** Guarda o filtro atual com um nome ("caderno"). */
export async function saveNotebook(name: string, query: string): Promise<R> {
  const v = z.object({ name: z.string().trim().min(1).max(60) }).safeParse({ name });
  if (!v.success) return { ok: false, message: "Dê um nome de até 60 letras ao caderno." };
  const { supabase, userId } = await requireUser();
  const { count } = await supabase.from("question_notebooks").select("id", { count: "exact", head: true });
  if ((count ?? 0) >= 50) return { ok: false, message: "Você já tem 50 cadernos. Apague algum para criar outro." };
  const { error } = await supabase.from("question_notebooks").insert({ name: v.data.name, query: filterQuery(fromQuery(String(query))) });
  if (error) {
    log.error("cadernos.save", { user: userId, code: error.code });
    return { ok: false, message: "Não consegui salvar o caderno." };
  }
  revalidatePath("/questoes/filtrar");
  return { ok: true };
}

export async function deleteNotebook(id: string): Promise<R> {
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "Caderno inválido." };
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("question_notebooks").delete().eq("id", id);
  if (error) {
    log.error("cadernos.delete", { user: userId, code: error.code });
    return { ok: false, message: "Não consegui apagar." };
  }
  revalidatePath("/questoes/filtrar");
  return { ok: true };
}
