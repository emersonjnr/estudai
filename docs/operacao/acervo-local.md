# Acervo local de PDFs (no PC do dono)

Para buscar em muitos PDFs de concursos (provas, gabaritos, editais, retificações) **sem subir tudo para a nuvem**.
O texto de cada PDF fica em `acervo-local/` (fora do Git). Só o que você escolher vai para o app.

## 1. Indexar (ler os PDFs)
```
npm run acervo:indexar -- "E:\insumos\downloads"
```
- Lê o texto de cada PDF. Páginas escaneadas (sem texto) passam por **OCR grátis** (tesseract.js, português; ~7 s por página; o 1º uso baixa o modelo de ~15 MB).
- Cargo, ano, banca e órgão vêm do **nome do arquivo** (`Cargo_Ano_Banca_Órgão[_prova|_gabarito|_edital][_N].pdf`); o que faltar vem do texto (`src/corpus/detect-meta.ts`).
- Pode rodar de novo: só lê o que é novo ou mudou. `--sem-ocr` pula as páginas escaneadas (mais rápido).

## 2. Buscar
```
npm run acervo
```
Abre em http://localhost:4321 (só neste computador). Procura no texto de todos os PDFs, sem acento e sem diferenciar maiúsculas, com filtros de banca, tipo, ano e cargo. Mostra o trecho, abre o PDF e o texto extraído.

## 3. Enviar ao app (só o que for usar)
O botão **Enviar ao app** sobe aquele PDF para o armazenamento privado e registra em **Admin → Provas e editais**, já com o texto do OCR (o site não consegue ler PDF escaneado). Banca nova é criada sozinha. Duplicados são recusados.

## Por que o OCR não roda no site
Na Vercel cada ação tem limite de tempo (uma prova de 20 páginas leva minutos no OCR) e o OCR precisa de bibliotecas nativas pesadas. No PC é grátis e sem limite.

## Origem dos arquivos
Os PDFs de `E:\insumos\downloads` foram baixados pelo dono. Uso interno (estilo de banca, incidência de assuntos); o aluno nunca recebe a prova original.
