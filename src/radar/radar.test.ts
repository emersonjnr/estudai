import { describe, expect, it } from "vitest";
import { parseIbamDetail, parseIbamList, decodeIbam } from "./ibam";
import { documentKind, regionMatch, teacherMatch } from "./classify";

// HTML de exemplo no MESMO formato do site do IBAM (conferido em 29/11/2026), reduzido.
const LIST = `
<ul>
<li class="item"><table><tr><td class="col-1"><a href="/informacoes/213/"><img/></a></td>
<td class="col-2"><div class="dados"><p class="tipo">Concurso Público </p>
<a href="/informacoes/213/" ><h3><span style="color: rgb(0, 0, 0);">PRAIA GRANDE - CONCURSO PÚBLICO Nº 004/2026</span></h3></a>
<p class="edital"><span class="editaln">Edital nº</span> 004/2026</p>
<p class="inscricoes-info-mobile-only">Inscrições de <b>20/11/2026</b> a <b>21/12/2026</b></p></div></td>
<td><div class="vagas"><a href="/informacoes/213/" class="qtde"><span>Quantidade de Vagas</span> <b>45</b></a></div></td></tr></table></li>
<li class="item"><table><tr><td><a href="/informacoes/214/"><h3>RIO GRANDE DA SERRA - CONCURSO PÚBLICO - 01/2026 - EDITAL 01</h3></a>
<p class="tipo">Concurso Público</p></td></tr></table></li>
</ul>`;

const DETAIL = `
<h3 class="menu-title">Menu:</h3>
<h3>PRAIA GRANDE - CONCURSO PÚBLICO Nº 003/2026</h3>
<p class="situacaoConcurso"><b>Situação:</b> Em andamento</p>
<table><thead><tr><th>Cód.</th><th>Cargo</th></tr></thead><tbody>
<tr><td>301</td><td>PROFESSOR ADJUNTO I - EDUCAÇÃO INFANTIL E ANOS INICIAIS DO ENSINO FUNDAMENTAL</td><td>Ensino Superior</td><td>R$ 96,00</td></tr>
<tr><td>302</td><td>PROFESSOR III - HISTÓRIA</td><td>Ensino Superior</td></tr>
</tbody></table>
<ul><li class="pdf"><a style="flex:1" data-astv="01- Edital de Abertura" href="https://anexos-r2.selecao.net.br/uploads/810/concursos/212/anexos/7f2b.pdf" target="_blank"> 01- Edital de Abertura </a></li>
<li class="pdf"><a data-astv="2- RETIFICAÇÃO DO EDITAL DE ABERTURA" href="https://anexos-r2.selecao.net.br/uploads/810/concursos/212/anexos/2add.pdf"> 2- RETIFICAÇÃO </a></li></ul>`;

describe("leitor do IBAM", () => {
  it("lista: id, título, edital, inscrições e vagas", () => {
    const items = parseIbamList(LIST);
    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      externalId: "213",
      title: "PRAIA GRANDE - CONCURSO PÚBLICO Nº 004/2026",
      category: "Concurso Público",
      edital: "004/2026",
      registrationStart: "2026-11-20",
      registrationEnd: "2026-12-21",
      vacancies: 45,
    });
    expect(items[1].registrationStart).toBeNull();
  });

  it("detalhe: título, situação, cargos e documentos", () => {
    const d = parseIbamDetail(DETAIL);
    expect(d.title).toBe("PRAIA GRANDE - CONCURSO PÚBLICO Nº 003/2026");
    expect(d.situation).toBe("Em andamento");
    expect(d.cargos).toEqual(["PROFESSOR ADJUNTO I - EDUCAÇÃO INFANTIL E ANOS INICIAIS DO ENSINO FUNDAMENTAL", "PROFESSOR III - HISTÓRIA"]);
    expect(d.documents.map((x) => x.label)).toEqual(["01- Edital de Abertura", "2- RETIFICAÇÃO DO EDITAL DE ABERTURA"]);
  });

  it("decodifica Latin-1 (acentos)", () => {
    expect(decodeIbam(new Uint8Array([0x50, 0xfa, 0x62, 0x6c, 0x69, 0x63, 0x6f]))).toBe("Público");
  });
});

describe("classificação", () => {
  it("Baixada pelo começo do título, sem falso positivo", () => {
    expect(regionMatch("PRAIA GRANDE - CONCURSO PÚBLICO Nº 003/2026")).toBe(true);
    expect(regionMatch("CUBATÃO - CONCURSO PÚBLICO Nº 05/2026")).toBe(true);
    expect(regionMatch("PREFEITURA MUNICIPAL DE MATÃO - CONCURSO PÚBLICO - 02/2026")).toBe(false);
    expect(regionMatch("VESTIBULAR - FACULDADE DE CIÊNCIAS MÉDICAS DA SANTA CASA DE SÃO PAULO")).toBe(false);
  });
  it("professor pelos cargos", () => {
    expect(teacherMatch(["PROFESSOR III - HISTÓRIA"])).toBe(true);
    expect(teacherMatch(["AGENTE ADMINISTRATIVO", "COVEIRO"])).toBe(false);
    // Caso real (Cubatão 04/2026): "educador social" não é cargo de professor.
    expect(teacherMatch(["AGENTE DE CULTURA", "EDUCADOR SOCIAL", "ANALISTA CONTÁBIL"])).toBe(false);
    expect(teacherMatch(["EDUCADOR INFANTIL"])).toBe(true);
  });
  it("tipo de documento pelo nome", () => {
    expect(documentKind("01- Edital de Abertura")).toBe("edital");
    expect(documentKind("2- RETIFICAÇÃO DO EDITAL DE ABERTURA")).toBe("retificacao");
    expect(documentKind("Edital de Divulgação do Gabarito")).toBe("gabarito");
    expect(documentKind("03- Edital De Divulgação Do Resultado Das Solicitações De Isenção")).toBe("resultado");
  });
});

describe("acentos em código HTML (como vem no site real)", () => {
  it("CUBAT&Atilde;O - CONCURSO P&Uacute;BLICO N&ordm; 05/2026", () => {
    const html = `<li class="item"><a href="/informacoes/211/"><h3>CUBAT&Atilde;O - CONCURSO P&Uacute;BLICO N&ordm; 05/2026</h3></a></li>`;
    const [item] = parseIbamList(html);
    expect(item.title).toBe("CUBATÃO - CONCURSO PÚBLICO Nº 05/2026");
    expect(regionMatch(item.title)).toBe(true);
  });
  it("outros acentos e números", () => {
    const [item] = parseIbamList(`<li class="item"><a href="/informacoes/1/"><h3>PERU&Iacute;BE &ccedil;&atilde;o &ocirc; &Eacute; &#233; &#xE7;</h3></a></li>`);
    expect(item.title).toBe("PERUÍBE ção ô É é ç");
  });
});

import { cityFromTitle, editalNumber, situationFromDates, slugify } from "./catalog";
describe("do radar para o catálogo", () => {
  it("cidade, número do edital e slug", () => {
    expect(cityFromTitle("CUBATÃO - CONCURSO PÚBLICO Nº 05/2026")).toBe("Cubatão");
    expect(cityFromTitle("PRAIA GRANDE - CONCURSO PÚBLICO Nº 003/2026")).toBe("Praia Grande");
    expect(editalNumber("PRAIA GRANDE - CONCURSO PÚBLICO Nº 003/2026")).toBe("003/2026");
    expect(slugify("Cubatão")).toBe("cubatao");
  });
  it("situação pelas datas de inscrição", () => {
    expect(situationFromDates("2026-11-12", "2026-12-10", "2026-11-29")).toBe("inscricoes_abertas");
    expect(situationFromDates("2026-12-05", "2026-12-20", "2026-11-29")).toBe("previsto");
    expect(situationFromDates("2026-10-01", "2026-10-20", "2026-11-29")).toBe("inscricoes_encerradas");
  });
});

import { parsePciList } from "./pci";
describe("leitor do PCI Concursos", () => {
  const PCI = `<div class="na" onclick="myClick(event)" data-url="https://www.pciconcursos.com.br/noticias/camara-de-guaruja-sp-abre-concurso-procurador" style="cursor:pointer;"> <div class="ca"><a href="https://www.pciconcursos.com.br/noticias/camara-de-guaruja-sp-abre-concurso-procurador" title="Câmara de Guarujá - SP abre concurso com salário de R$ 17.868,00 para Procurador Legislativo" rel="bookmark">Câmara de Guarujá</a> <div class="cb"></div> <div class="cc">SP</div> <div class="cd">1 vaga até R$ 17.868,00<br><span>Procurador Legislativo<br><span>Superior</span></span> </div><div class="ce"><span>03/12/2026 a<br>04/01/2027</span></div></div>
<div class="na" data-url="https://www.pciconcursos.com.br/noticias/prefeitura-de-santos-sp-professores"> <div class="ca"><a href="x" title="Prefeitura de Santos - SP abre processo seletivo para Professores">Prefeitura de Santos</a> <div class="cc">SP</div> <div class="cd">40 vagas até R$ 5.000,00<br><span>Professor Adjunto I, Professor de Educação Especial<br><span>Superior</span></span></div><div class="ce"><span>15/12/2026</span></div></div>`;

  it("lê título, UF, vagas, cargos e datas", () => {
    const [a, b] = parsePciList(PCI);
    expect(a).toMatchObject({ uf: "SP", vacancies: 1, cargos: ["Procurador Legislativo"], registrationStart: "2026-12-03", registrationEnd: "2027-01-04" });
    expect(b.cargos).toEqual(["Professor Adjunto I", "Professor de Educação Especial"]);
    expect(b.registrationStart).toBeNull();
    expect(b.registrationEnd).toBe("2026-12-15");
  });

  it("classifica: Baixada pelo formato do título; professor pelos cargos", () => {
    const [a, b] = parsePciList(PCI);
    expect(regionMatch(a.title)).toBe(true);
    expect(teacherMatch(a.cargos, a.title)).toBe(false);
    expect(regionMatch(b.title) && teacherMatch(b.cargos, b.title)).toBe(true);
    expect(regionMatch("Prefeitura de Santos Dumont - MG abre concurso")).toBe(false);
  });
});
