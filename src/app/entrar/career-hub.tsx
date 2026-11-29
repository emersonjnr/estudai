import { CAREERS, STATUS_LABEL } from "@/content/careers";

export function CareerHub() {
  return (
    <section aria-labelledby="hub-t" className="flex flex-col gap-3">
      <h2 id="hub-t" className="text-lg font-bold">
        Escolha sua carreira
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CAREERS.map((c) => {
          const available = c.status === "disponivel";
          return (
            <li key={c.slug}>
              {available ? (
                <a
                  href="#entrar"
                  className="paper-card flex h-full flex-col gap-1 ring-2 ring-[var(--ink)] transition hover:-translate-y-0.5"
                >
                  <CardBody {...c} />
                  <span className="mt-auto pt-2 text-sm font-bold text-ink">Começar →</span>
                </a>
              ) : (
                <div
                  aria-disabled="true"
                  className="paper-card flex h-full cursor-not-allowed flex-col gap-1 opacity-55 grayscale"
                >
                  <CardBody {...c} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-muted">
        Começamos pelos concursos de professor. As outras carreiras vão sendo liberadas aos poucos, com o mesmo método.
      </p>
    </section>
  );
}

function CardBody(c: (typeof CAREERS)[number]) {
  const available = c.status === "disponivel";
  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <span aria-hidden className="text-3xl">
          {c.icon}
        </span>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-bold ${available ? "bg-[color-mix(in_srgb,var(--good)_18%,transparent)] text-good" : "bg-[var(--rule)] text-muted"}`}
        >
          {STATUS_LABEL[c.status]}
        </span>
      </div>
      <b className="text-lg leading-tight">{c.name}</b>
      <span className="text-sm text-muted">{c.examples}</span>
      {c.region && <span className="text-xs font-semibold text-muted">📍 {c.region}</span>}
    </>
  );
}
