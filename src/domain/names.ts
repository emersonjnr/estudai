/**
 * Nome para cumprimentar: "Emerson Oliveira" (nome e sobrenome; pula "de/da/do/dos/das/e").
 * Não usa o que parece usuário de e-mail ("emerson.oliveira.junior.2001"): devolve null e a tela pede o nome.
 */
const PARTICLES = new Set(["de", "da", "do", "dos", "das", "e"]);
const cap = (w: string) => (w === w.toLowerCase() || w === w.toUpperCase() ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w);

export function greetingName(displayName: string | null | undefined): string | null {
  const raw = (displayName ?? "").trim().replace(/\s+/g, " ");
  if (!raw || /[@._\d]/.test(raw) || raw.length > 60) return null;
  const [first, ...rest] = raw.split(" ");
  const surname = rest.find((w) => !PARTICLES.has(w.toLowerCase()));
  return [first, surname]
    .filter(Boolean)
    .map((w) => cap(w!))
    .join(" ");
}
