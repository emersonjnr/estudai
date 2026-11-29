import { requireUser } from "@/lib/supabase/server";
import { MarkReadButton } from "./mark-read-button";

/** Avisos não lidos (ex.: saiu retificação do edital). Some quando não há nada novo. */
export async function NotificationsCard() {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("notifications")
    .select("id, title, body, link, created_at")
    .is("read_at", null)
    .order("created_at", { ascending: false })
    .limit(5);
  if (!data?.length) return null;
  return (
    <section className="paper-card flex flex-col gap-2 border-2 border-[var(--marker)]" aria-labelledby="avisos-t">
      <h2 id="avisos-t" className="text-lg font-bold">
        Novidades do seu concurso
      </h2>
      <ul className="flex flex-col gap-2">
        {data.map((n) => (
          <li key={n.id} className="flex items-start justify-between gap-2 rounded-xl border-2 border-[var(--rule)] p-2 text-sm">
            <span>
              <b>{n.title}</b>
              {n.body && <span className="block">{n.body}</span>}
              {n.link && (
                <a href={n.link} target="_blank" rel="noopener noreferrer" className="text-ink underline">
                  Abrir documento ↗
                </a>
              )}
            </span>
            <MarkReadButton id={n.id} />
          </li>
        ))}
      </ul>
    </section>
  );
}
