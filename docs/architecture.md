# Arquitetura — SQL Mistério

## Visão geral

Jogo educativo 100% estático: TypeScript + sql.js (SQLite em WebAssembly) +
Vite + Vitest, publicado no GitHub Pages. Não há back-end, banco gerenciado,
conta nem rede em tempo de execução — o jogo inteiro roda no navegador do
jogador.

```
┌─────────────────────────────────────────────────────────┐
│ Navegador do jogador (tudo local)                       │
│                                                         │
│  index.html (CSP via meta)                              │
│    └─ src/main.ts                                       │
│         └─ src/ui/app.ts        interface (DOM puro)    │
│              ├─ src/engine/game.ts    máquina de estados│
│              ├─ src/engine/query.ts    validação + exec │
│              ├─ src/engine/verify.ts   confere a pista  │
│              ├─ src/engine/scoring.ts  pontos + recordes│
│              ├─ src/cases/*.ts        3 casos (DDL+seed)│
│              └─ src/sqljs.ts          carrega o sql.js  │
│                   └─ sql-wasm.wasm (empacotado, mesma  │
│                      origem — nada de CDN)              │
└─────────────────────────────────────────────────────────┘
```

## Decisões (ADRs curtas)

### ADR-1 — Vanilla TS + DOM, sem React

O jogo é uma página com três telas e estado simples. React adicionaria
dependência, bundle e superfície de ataque sem benefício proporcional. DOM
puro com `textContent` ainda elimina uma classe inteira de XSS por
construção. Reversível: se a UI crescer para algo que justifique um
framework, a engine (pura e testada) não muda.

### ADR-2 — sql.js (SQLite em WebAssembly) no navegador

A consulta do jogador precisa executar de verdade — não basta simular. O
sql.js roda o SQLite real no navegador, sem servidor e sem custo. O `.wasm`
é empacotado pelo Vite (`import ... ?url`) e servido da mesma origem: zero
dependência externa em tempo de execução (o que também resolve o SRI da
baseline — não há o que assinar).

### ADR-3 — Engine pura, separada da UI

`src/engine/` não toca em DOM nem em `localStorage` diretamente (os
recordes recebem o `Storage` como parâmetro). Isso permite testar a máquina
de estados, a validação de consultas, a verificação de pistas e a pontuação
com Vitest puro, sem jsdom — 74 testes, incluindo o teste adversário e o
teste de solubilidade de ponta a ponta de cada caso.

### ADR-4 — Validação de leitura antes de executar

O SQL do jogador passa por `validateQuery` antes de chegar ao SQLite: só
`SELECT`/`WITH`, uma instrução, palavras de escrita rejeitadas fora de
literais, limite de tamanho e de linhas. O banco é em memória e descartável,
mas a regra é explícita e testada — o jogador aprende que, numa
investigação, evidência se lê, não se altera.

### ADR-5 — Pistas verificadas por multiconjunto, não por string

A pista é resolvida quando o resultado contém as colunas esperadas com os
valores esperados (ordem de linhas e colunas não importa). O jogador escreve
a consulta do jeito dele (alias, `SELECT *`, ordem diferente) — o que
importa é a resposta estar certa. A consulta de referência existe nos testes
e é revelada ao resolver, como material de estudo.

### ADR-6 — Recordes só no navegador

Pontuação por caso em `localStorage`, sem dado pessoal e com leitura
tolerante a corrupção. Não há ranking global porque não há servidor — e não
haverá sem uma decisão explícita de privacidade antes.

## Fluxo do jogo (máquina de estados)

```
briefing → pista 1 → pista 2 → pista 3 → pista 4 (decisiva)
   → acusação liberada → veredito (relatório final)
```

- Estados por pista: bloqueada → atual → resolvida. A próxima só aparece
  quando a anterior é resolvida.
- Acusar antes da pista decisiva retorna `bloqueada`. Acusar errado desconta
  25 pontos e marca o suspeito; acusar certo conclui o caso e gera o
  relatório (`gerarRelatorio` retorna `null` se o caso não está concluído —
  fail-closed).
- Pontuação: pista 100 (piso 25), dica −10/−20/−30 acumulados, tentativa
  errada −5 (teto −25/pista), acusação +150 (piso 50, −25 por erro anterior).

## Dados dos casos

Cada caso (`src/cases/casoN.ts`) é um objeto `Caso`: metadados, briefing,
DDL, seed (INSERTs fictícios), metadados das tabelas para o explorador de
esquema, 4 pistas (narrativa, pergunta, conceito, colunas esperadas,
solução de referência, 3 dicas, flag `decisiva`), suspeitos com depoimentos,
`culpadoId`, resolução e prova. Os testes de integridade (`cases.test.ts`)
executam a solução de referência de cada pista no SQLite real e conferem o
resultado — se um dado do seed mudar e quebrar uma pista, o CI fica
vermelho antes de qualquer jogador perceber.

## Segurança (resumo — detalhe em THREAT-MODEL.md)

- SQL do jogador: validação de leitura + banco em memória descartável.
- Renderização: só `textContent`; nenhum `innerHTML` com dado.
- CSP via meta tag; `wasm-unsafe-eval` justificado (compilação do Wasm).
- CI: lint + typecheck + testes + build, audit, Gitleaks, Trivy, Semgrep +
  SARIF, dependency-review, Scorecard, SBOM, actions.lock + zizmor.
- Sem segredo, sem dado pessoal, sem servidor.

## Como estender

- **Novo caso:** copiar `caso1.ts`, preencher o objeto `Caso` e adicionar ao
  array em `src/cases/index.ts`. O teste de integridade cobre o caso novo
  automaticamente (incluindo solubilidade de ponta a ponta).
- **Nova regra de pontuação:** mudar `src/engine/scoring.ts` + testes; a UI
  lê os valores da engine, não os fixa.
- **Nova palavra proibida:** adicionar a `PALAVRAS_PROIBIDAS` em
  `src/engine/query.ts` + teste adversário correspondente.
