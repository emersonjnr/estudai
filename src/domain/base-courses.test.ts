import { describe, expect, it } from "vitest";
import { PAST_TOPICS } from "./past-topics";
import { BASE_COURSES, coursesFor, coursesNeeded, courseOfSlug, lessonSlug, requiresMap } from "./base-courses";

describe("cursos base", () => {
  it("lições com n único em cada curso e slug estável", () => {
    for (const c of BASE_COURSES) expect(new Set(c.lessons.map((l) => l.n)).size).toBe(c.lessons.length);
    expect(lessonSlug("logica", 3)).toBe("base-logica-03");
    expect(courseOfSlug("base-logica-03")).toBe("logica");
    expect(courseOfSlug("bb22-ti-java")).toBeNull();
  });
  it("cada lição aponta para um assunto de prova que existe na matéria do curso", () => {
    for (const c of BASE_COURSES)
      for (const l of c.lessons) expect(PAST_TOPICS[c.area as keyof typeof PAST_TOPICS], `${c.slug} ${l.n}`).toContain(l.sub);
  });
  it("Java pede lógica; probabilidade pede estatística e matemática; inglês pede inglês instrumental", () => {
    expect(coursesFor("informatica", ["Java"])).toEqual(["logica"]);
    expect(coursesFor("matematica", ["Probabilidade e análise combinatória"])).toEqual(["matematica", "estatistica"]);
    expect(coursesFor("ingles", null)).toEqual(["ingles"]);
    expect(coursesFor(null, null)).toEqual([]);
  });
  it("curso só entra com pelo menos 2 assuntos dependentes", () => {
    expect(coursesNeeded([{ area: "informatica", subtopics: ["Java"] }])).toEqual([]);
    expect(
      coursesNeeded([
        { area: "informatica", subtopics: ["Java"] },
        { area: "informatica", subtopics: ["Python"] },
      ]),
    ).toEqual(["logica"]);
    expect(coursesNeeded([{ area: "ingles", subtopics: null }])).toEqual(["ingles"]);
  });
  it("cada assunto do edital aponta para as lições base do curso, na ordem", () => {
    const m = requiresMap([
      { id: "b2", isBase: true, slug: "base-logica-02", area: null, subtopics: null, sort: 1 },
      { id: "b1", isBase: true, slug: "base-logica-01", area: null, subtopics: null, sort: 0 },
      { id: "java", isBase: false, slug: "bb22-ti-java", area: "informatica", subtopics: ["Java"], sort: 0 },
      { id: "lp", isBase: false, slug: "bb22-lp-crase", area: "portugues", subtopics: ["Regência e crase"], sort: 0 },
    ]);
    expect(m.get("java")).toEqual(["b1", "b2"]);
    expect(m.has("lp")).toBe(false);
  });
});
