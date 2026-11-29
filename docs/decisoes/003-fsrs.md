# 003 — FSRS no lugar do Leitner, com os mesmos botões

**Contexto:** o protótipo usa Leitner (1, 2, 4, 7, 15 e 30 dias). O CLAUDE.md pede para avaliar o FSRS.

**Decisão:** usar FSRS (biblioteca `ts-fsrs`), mapeando Errei → Again, Quase → Hard e Acertei → Good. O card errado continua voltando no fim da sessão, como no protótipo. A interface continua mostrando "nível" e "próxima revisão".

**Alternativas:** manter o Leitner. É mais simples, mas retém pior e não se adapta à pessoa.

**Consequências:** precisamos guardar estabilidade e dificuldade por card (`card_reviews`). Os cards importados do protótipo começam com estado derivado do `box` e da `due`. Os testes unitários cobrem o mapeamento dos botões.
