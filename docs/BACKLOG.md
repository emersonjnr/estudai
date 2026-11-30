# Pendências (backlog)

Ordem = prioridade combinada com o dono do produto. Atualize ao concluir.

## Radar de editais — outras bancas
Hoje o radar lê o **IBAM** (`src/radar/ibam.ts`: cargos e documentos) e o **PCI Concursos** (`src/radar/pci.ts`: detecção de todas as bancas em SP, só a lista). Cada banca precisa de um leitor próprio, com testes, no mesmo formato (lista → página do concurso → documentos).
1. **FGV** — SEDUC-SP 01/2026 (5 mil vagas, inscrições até 15/02/2027).
2. **VUNESP** — muitos concursos de professor no estado.
3. **Instituto Nosso Rumo** — Itanhaém.
4. **Instituto Mais** — região metropolitana / interior.

Para cada uma: conferir o `robots.txt` antes, identificação honesta, uma página por vez com pausa.

**Frequência:** diária hoje. O radar **não usa IA** (só lê páginas), então o custo é praticamente zero, cerca de 1 minuto de função na Vercel por dia. Se somar muitas bancas e passar do tempo-limite da função, dividir as fontes em dias alternados (ex.: IBAM todo dia, outras a cada 3 dias). **Avisar o dono do produto se surgir qualquer custo.**

## Outros
- Leitura do PDF do edital com IA (partes, pesos, assuntos, bibliografia), com revisão no admin. Pago: ~R$ 2 por edital.
- Aluno enviar o PDF do edital dele (entra na fila de revisão).
- Estruturar Praia Grande 003/2026 com o edital oficial (hoje usa o modelo de Santos).
- Leitura automática de edital (partes, pesos, assuntos) para os concursos que entram pelo radar sem estrutura.
- Carreira Bancários: aberta com BB (edital 2022). Conferir os **assuntos** no PDF oficial e criar referências (Lei 9.613, Lei 4.595/SFN, CDC, LGPD) para o mutirão de questões do BB.
- Groq grátis: limite diário de tokens por modelo (`gpt-oss-120b` gera questões; `gpt-oss-20b` organiza provas). Mutirões grandes: espalhar por dias.
- Correção de redação (IA+), plano de estudos automático até a prova, importador do protótipo.
- Domínio próprio + e-mail pelo Resend.
- Vercel Pro e Supabase Pro quando começar a cobrar.
