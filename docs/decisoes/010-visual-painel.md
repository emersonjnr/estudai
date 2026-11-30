# 010 — Visual "painel" no lugar do caderno pautado

**Contexto.** O dono do produto pediu (30/11/2026) uma interface no estilo de painel de plataformas de concurso: menu lateral, faixa escura no topo de cada tela, cartões brancos, contagem regressiva até a prova e escolha de cargo em cartões com busca. O visual "caderno de professora" (papel pautado, letra manuscrita) parecia amador no computador.

**Decisão.**
- Tokens novos em `globals.css` (fundo cinza-azulado, cartões brancos com sombra suave, azul-marinho no topo e no menu, amarelo marca-texto na ação principal). Mantivemos os nomes das classes (`paper-card`, `btn`, `btn-primary`, `field`) para não reescrever todas as telas de uma vez.
- Tema claro/escuro: segue o sistema; o aluno pode forçar no menu ou em Acessibilidade (`data-tema`, salvo no aparelho com as outras preferências).
- Fonte Plus Jakarta Sans (títulos e texto). A Atkinson continua no modo "leitura mais fácil".
- Componentes: `PageHero`, `Countdown`, `ToolCard`, `Ring`; navegação em `src/app/(app)/nav.tsx` (menu lateral no computador, barra embaixo no celular).
- A identidade é nossa: nome, cores e artes próprias. Nada de copiar marca, mascote ou imagens de outra plataforma.
- Foco de carreira: só Professores e Bancários (BB) aparecem na escolha; as outras voltam quando forem liberadas.

**Alternativas.** Biblioteca de componentes pronta (shadcn etc.): mais peso e retrabalho agora. Manter o caderno: não atende o pedido.

**Consequências.** Alto contraste e leitura fácil continuam valendo (os tokens são sobrescritos). Telas ainda não redesenhadas herdam o visual novo pelas classes. Próximas fases: Jornada (cronograma automático), tela de questões com painel da sessão, painel de flashcards, configurações por seção.
