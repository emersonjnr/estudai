import { ArrowDown, ArrowRight, RefreshCw } from "lucide-react";
import type { Figure, FigureIcon, FigureItem } from "@/domain/figure";
import { FIGURE_ICON } from "./figure-icons";

/**
 * Desenha uma figura da aula a partir da descrição (src/domain/figure.ts). Só HTML/CSS: texto sempre fiel, nítido em
 * qualquer tela, no tema claro e no escuro, e legível por leitor de tela.
 */
const TINTS = ["#2f6fdf", "#16a37b", "#d9822b", "#8a5cd6", "#d6457a", "#1aa3b8", "#7a8a14"];

function Icon({ name, color, size = "size-7" }: { name: FigureIcon; color: string; size?: string }) {
  if (name === "nenhum") return null;
  const I = FIGURE_ICON[name];
  return (
    <span
      className="grid shrink-0 place-items-center rounded-2xl p-2.5"
      style={{ background: `color-mix(in srgb, ${color} 16%, transparent)`, color }}
    >
      <I aria-hidden className={size} />
    </span>
  );
}

function Comparacao({ itens }: { itens: FigureItem[] }) {
  return (
    <div className={`grid gap-3 ${itens.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {itens.map((it, i) => (
        <div key={i} className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--rule)] bg-card p-4 text-center">
          <Icon name={it.icone} color={TINTS[i]} size="size-12" />
          <b className="text-lg leading-tight">{it.rotulo}</b>
          {it.detalhe && <span className="text-sm text-muted">{it.detalhe}</span>}
          {it.sub.length > 0 && (
            <ul className="mt-1 flex w-full flex-col gap-1 text-left text-sm">
              {it.sub.map((s, k) => (
                <li key={k} className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full" style={{ background: TINTS[i] }} aria-hidden />
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

function Fluxo({ itens }: { itens: FigureItem[] }) {
  return (
    <ol className="flex flex-col items-stretch gap-1 md:flex-row md:items-stretch">
      {itens.map((it, i) => (
        <li key={i} className="flex flex-col items-center gap-1 md:flex-1 md:flex-row">
          <div className="flex w-full flex-1 flex-col items-center gap-1.5 rounded-2xl border border-[var(--rule)] bg-card p-3 text-center">
            <span
              className="grid size-7 place-items-center rounded-full text-sm font-bold text-white"
              style={{ background: TINTS[i % TINTS.length] }}
            >
              {i + 1}
            </span>
            <Icon name={it.icone} color={TINTS[i % TINTS.length]} size="size-6" />
            <b className="leading-tight">{it.rotulo}</b>
            {it.detalhe && <span className="text-xs text-muted">{it.detalhe}</span>}
          </div>
          {i < itens.length - 1 && (
            <>
              <ArrowDown aria-hidden className="size-5 shrink-0 text-muted md:hidden" />
              <ArrowRight aria-hidden className="hidden size-5 shrink-0 text-muted md:block" />
            </>
          )}
        </li>
      ))}
    </ol>
  );
}

function Ciclo({ itens }: { itens: FigureItem[] }) {
  const n = itens.length;
  return (
    <>
      {/* Telas largas: os passos em volta de um círculo. */}
      <div className="relative mx-auto hidden aspect-square w-full max-w-md sm:block">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
          <circle cx="50" cy="50" r="34" fill="none" stroke="var(--rule)" strokeWidth="1.2" strokeDasharray="3 2" />
        </svg>
        <RefreshCw aria-hidden className="absolute top-1/2 left-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-muted" />
        <ol>
          {itens.map((it, i) => {
            const a = (2 * Math.PI * i) / n - Math.PI / 2;
            return (
              <li
                key={i}
                className="absolute flex w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-2xl border border-[var(--rule)] bg-card p-2 text-center text-sm shadow-sm"
                style={{ left: `${50 + 36 * Math.cos(a)}%`, top: `${50 + 36 * Math.sin(a)}%` }}
              >
                <span className="text-xs font-bold" style={{ color: TINTS[i % TINTS.length] }}>
                  {i + 1}
                </span>
                <b className="leading-tight">{it.rotulo}</b>
              </li>
            );
          })}
        </ol>
      </div>
      {/* Celular: lista que volta ao início. */}
      <ol className="flex flex-col gap-1 sm:hidden">
        {itens.map((it, i) => (
          <li key={i} className="flex items-center gap-2 rounded-xl border border-[var(--rule)] bg-card px-3 py-2">
            <span
              className="grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
              style={{ background: TINTS[i % TINTS.length] }}
            >
              {i + 1}
            </span>
            <span>
              <b>{it.rotulo}</b>
              {it.detalhe && <span className="block text-xs text-muted">{it.detalhe}</span>}
            </span>
          </li>
        ))}
        <li className="flex items-center gap-2 px-3 text-xs text-muted">
          <RefreshCw aria-hidden className="size-4" /> e volta ao passo 1
        </li>
      </ol>
    </>
  );
}

function Camadas({ itens }: { itens: FigureItem[] }) {
  return (
    <ol className="flex flex-col items-center gap-1.5">
      {itens.map((it, i) => (
        <li
          key={i}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-white"
          style={{ maxWidth: `${100 - i * (40 / Math.max(1, itens.length))}%`, background: TINTS[i % TINTS.length] }}
        >
          <span className="text-sm font-bold opacity-80">{i + 1}</span>
          <span className="flex-1">
            <b>{it.rotulo}</b>
            {it.detalhe && <span className="block text-xs opacity-90">{it.detalhe}</span>}
          </span>
          {it.icone !== "nenhum" &&
            (() => {
              const I = FIGURE_ICON[it.icone as Exclude<FigureIcon, "nenhum">];
              return <I aria-hidden className="size-5 opacity-90" />;
            })()}
        </li>
      ))}
    </ol>
  );
}

function Hierarquia({ itens }: { itens: FigureItem[] }) {
  const [root, ...kids] = itens;
  return (
    <div className="flex flex-col items-center gap-0">
      <div className="flex items-center gap-2 rounded-2xl px-4 py-2.5 font-bold text-white" style={{ background: TINTS[0] }}>
        {root.icone !== "nenhum" &&
          (() => {
            const I = FIGURE_ICON[root.icone as Exclude<FigureIcon, "nenhum">];
            return <I aria-hidden className="size-5" />;
          })()}
        {root.rotulo}
      </div>
      <div className="h-4 w-px bg-[var(--rule)]" aria-hidden />
      <div className="h-px w-[80%] bg-[var(--rule)]" aria-hidden />
      <ul className={`grid w-full gap-3 pt-0 ${kids.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {kids.map((k, i) => (
          <li key={i} className="flex flex-col items-center">
            <div className="h-4 w-px bg-[var(--rule)]" aria-hidden />
            <div
              className="flex w-full flex-col items-center gap-1.5 rounded-2xl border-2 bg-card p-3 text-center"
              style={{ borderColor: TINTS[(i + 1) % TINTS.length] }}
            >
              <Icon name={k.icone} color={TINTS[(i + 1) % TINTS.length]} size="size-6" />
              <b className="leading-tight">{k.rotulo}</b>
              {k.detalhe && <span className="text-xs text-muted">{k.detalhe}</span>}
              {k.sub.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-1">
                  {k.sub.map((s, j) => (
                    <li key={j} className="rounded-full bg-soft px-2 py-0.5 text-xs">
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Formas geométricas desenhadas (viewBox 48x32): quando a 1ª coluna nomeia uma forma, ela aparece ao lado do nome. */
const SHAPES: [RegExp, string][] = [
  [/^(oval|elipse|terminal|capsula)/, "M12 4h24a12 12 0 0 1 0 24H12a12 12 0 0 1 0-24z"],
  [/^(retangulo|processo|quadrado)/, "M4 5h40v22H4z"],
  [/^paralelogramo/, "M12 5h34l-10 22H2z"],
  [/^(losango|diamante|decisao)/, "M24 2l22 14-22 14L2 16z"],
  [/^(circulo|conector)/, "M24 3a13 13 0 1 1 0 26a13 13 0 1 1 0-26z"],
  [/^hexagono/, "M12 4h24l9 12-9 12H12L3 16z"],
  [/^trapezio/, "M2 5h44l-8 22H10z"],
  [/^triangulo/, "M24 3l21 26H3z"],
  [/^(seta|flecha)/, "M3 13h30V6l12 10-12 10v-7H3z"],
  [/^documento/, "M5 4h38v20c-6-4-13 4-19 1S11 21 5 25z"],
  [/^(cilindro|banco de dados)/, "M6 8c0-6 36-6 36 0v16c0 6-36 6-36 0zM6 8c0 6 36 6 36 0"],
];
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
function shapeOf(text: string) {
  const t = plain(text);
  return SHAPES.find(([re]) => re.test(t))?.[1];
}

function Tabela({ colunas, linhas }: { colunas: string[]; linhas: string[][] }) {
  // Só desenha se a maioria das linhas nomeia uma forma (tabela de símbolos), para não enfeitar tabela comum.
  const shapes = linhas.map((l) => shapeOf(l[0] ?? ""));
  const showShapes = shapes.filter(Boolean).length >= Math.max(2, Math.ceil(linhas.length / 2));
  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--rule)]">
      <table className="w-full text-sm">
        <thead>
          <tr style={{ background: `color-mix(in srgb, ${TINTS[0]} 14%, transparent)` }}>
            {colunas.map((c, i) => (
              <th key={i} scope="col" className="px-3 py-2 text-left font-bold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l, i) => (
            <tr key={i} className="border-t border-[var(--rule)] odd:bg-soft/40">
              {l.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="px-3 py-2 text-left font-semibold">
                    {showShapes && shapes[i] ? (
                      <span className="flex items-center gap-3">
                        <svg viewBox="0 0 48 32" className="h-8 w-12 shrink-0" aria-hidden>
                          <path
                            d={shapes[i]}
                            fill={`color-mix(in srgb, ${TINTS[i % TINTS.length]} 22%, transparent)`}
                            stroke={TINTS[i % TINTS.length]}
                            strokeWidth="2"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {c}
                      </span>
                    ) : (
                      c
                    )}
                  </th>
                ) : (
                  <td key={j} className="px-3 py-2">
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Codigo({ codigo, linguagem }: { codigo: string; linguagem: string }) {
  const lines = codigo.split("\n");
  return (
    <div className="overflow-hidden rounded-2xl bg-[#0f1726] text-[#e6edf7]">
      {linguagem && <div className="border-b border-white/10 px-4 py-1.5 text-xs font-bold tracking-wide uppercase opacity-70">{linguagem}</div>}
      <pre className="overflow-x-auto p-4 text-sm leading-6">
        <code>
          {lines.map((l, i) => (
            <span key={i} className="block">
              <span className="mr-4 inline-block w-5 text-right opacity-40 select-none" aria-hidden>
                {i + 1}
              </span>
              {l || " "}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

function Barras({ itens }: { itens: FigureItem[] }) {
  const max = Math.max(...itens.map((i) => i.valor ?? 0), 1);
  return (
    <ul className="flex flex-col gap-2">
      {itens.map((it, i) => (
        <li key={i} className="grid grid-cols-[minmax(6rem,30%)_1fr] items-center gap-3 text-sm">
          <span className="truncate font-semibold" title={it.rotulo}>
            {it.rotulo}
          </span>
          <span className="flex items-center gap-2">
            <span
              className="h-6 rounded-r-lg"
              style={{ width: `${Math.max(2, ((it.valor ?? 0) / max) * 100)}%`, background: TINTS[i % TINTS.length] }}
              aria-hidden
            />
            <b>{(it.valor ?? 0).toLocaleString("pt-BR")}</b>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function LessonFigure({ figure: f }: { figure: Figure }) {
  return (
    <figure className="flex flex-col gap-3 rounded-2xl bg-soft/50 p-4">
      {f.titulo && <p className="text-xs font-bold tracking-wide text-muted uppercase">{f.titulo}</p>}
      {f.tipo === "comparacao" && <Comparacao itens={f.itens} />}
      {f.tipo === "fluxo" && <Fluxo itens={f.itens} />}
      {f.tipo === "ciclo" && <Ciclo itens={f.itens} />}
      {f.tipo === "camadas" && <Camadas itens={f.itens} />}
      {f.tipo === "hierarquia" && f.itens.length > 0 && <Hierarquia itens={f.itens} />}
      {f.tipo === "tabela" && <Tabela colunas={f.colunas} linhas={f.linhas} />}
      {f.tipo === "codigo" && <Codigo codigo={f.codigo} linguagem={f.linguagem} />}
      {f.tipo === "barras" && <Barras itens={f.itens} />}
      {f.legenda && <figcaption className="text-sm text-muted">{f.legenda}</figcaption>}
    </figure>
  );
}
