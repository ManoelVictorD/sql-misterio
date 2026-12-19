# SQL Mistério — Aprenda SQL investigando

> Um crime. Um banco de dados. Só o SQL certo resolve.

**SQL Mistério** é um jogo educativo em pt-BR: você é o detetive de um
departamento de investigações e resolve crimes escrevendo consultas SQL de
verdade — no navegador, contra um banco SQLite real (sql.js), sem servidor e
sem conta. Cada consulta revela uma pista; só a consulta certa libera a
próxima. No fim, você acusa o culpado e lê o veredito.

A dor que ele resolve: **aprender SQL é chato e curso não fixa.** O aluno
decora sintaxe, faz exercício solto e esquece na semana seguinte. Aqui o SQL
é o meio da investigação — a consulta existe para responder a uma pergunta
que importa ("quem entrou no Cofre naquela noite?"), e a resposta vem dos
dados. Quem investiga, aprende.

## Captura de tela

![Captura de tela da interface do projeto](tests/visual/baselines/desktop-1440.png)

## Os 3 casos (sem spoiler da solução)

Todos os casos são **fictícios** — pessoas, empresas e situações inventadas.
Qualquer semelhança com a realidade é coincidência.

| Nº | Caso | Local | Dificuldade | Tempo | Você vai treinar |
|----|------|-------|-------------|-------|------------------|
| 01 | **O sumiço do crachá** | Startup Vetor Labs — Belo Horizonte/MG | Iniciante | 15–20 min | SELECT, WHERE, LIKE, ORDER BY, LIMIT, JOIN |
| 02 | **O roubo na feira** | Feira livre de Santa Tereza — Belo Horizonte/MG | Intermediário | 20–30 min | GROUP BY, SUM, HAVING, JOIN, DISTINCT, LIKE |
| 03 | **O golpe no condomínio** | Edifício Vista Alegre — Belo Horizonte/MG | Avançado | 25–35 min | `<>`, JOIN duplo, GROUP BY, HAVING, COUNT, Subconsulta |

Cada caso tem 4 pistas em ordem (a última é a **decisiva** — sem ela, ninguém
pode ser acusado), suspeitos com depoimentos, esquema do banco para consultar
e amostras das tabelas.

## Como jogar

1. **Leia o briefing** — o crime, o local e o que se sabe até aqui.
2. **Interrogue os dados** — escreva SQL no editor e execute (ou `Ctrl+Enter`).
   O banco responde na hora, numa tabela de resultados.
3. **Resolva as pistas** — se o resultado responder à pergunta da pista
   atual, ela é marcada como resolvida e a próxima é liberada. A consulta de
   referência é revelada quando você resolve — para aprender o jeito certo.
4. **Peça dica se travar** — cada pista tem 3 dicas graduais, mas cada nível
   custa pontos (1ª: −10, 2ª: −20, 3ª: −30).
5. **Acuse o culpado** — com a pista decisiva em mãos, aponte um suspeito.
   Acusação errada custa 25 pontos e não trava o jogo: revise as pistas e
   tente de novo.
6. **Leia o veredito** — resolução completa, a prova que condena, pontos,
   tempo e o seu recorde (salvo só no seu navegador).

### Regras de pontuação

- Cada pista vale 100 pontos (piso de 25, depois dos descontos).
- Tentativa errada numa pista: −5 (teto de −25 por pista).
- Acusação correta: +150; cada acusação errada antes dela: −25 (piso de 50).
- Recordes ficam em `localStorage` — só pontuação por caso, nenhum dado pessoal.

### O que o editor permite (e o que ele bloqueia)

- **Permitido:** uma única consulta de leitura — `SELECT` ou `WITH` — até
  2.000 caracteres, com no máximo 100 linhas devolvidas.
- **Bloqueado antes de executar:** `INSERT`, `UPDATE`, `DELETE`, `DROP`,
  `CREATE`, `ALTER`, `PRAGMA`, `ATTACH` e qualquer outra palavra de escrita
  ou administração, múltiplas instruções e comentários que escondam o início
  da consulta. O banco é em memória e descartável, mas a regra é explícita:
  aqui só se investiga lendo — nunca se altera a evidência.

## Como rodar

Pré-requisitos: **Node.js ≥ 24.24.0** (versão com o patch de segurança
vigente — ver `THREAT-MODEL.md`).

```bash
npm ci
npm test        # 74 testes (Vitest) — engine, casos solucionáveis, adversarial
npm run lint    # ESLint
npm run build   # tsc + Vite → dist/
npm run preview # serve o build em https://localhost (ou http://127.0.0.1)
npm run dev     # desenvolvimento com hot reload
```

O jogo é 100% estático: depois do build, basta servir `dist/` em qualquer
host estático. A versão publicada fica no GitHub Pages:

**https://manoelvictord.github.io/sql-misterio/**

(O deploy é automático a cada push no `main` pelo workflow `pages.yml`,
depois de habilitar o Pages nas configurações do repositório em
Settings → Pages → Build and deployment → GitHub Actions.)

## Arquitetura (resumo)

```
src/
  cases/        3 casos completos (DDL + seed + pistas + suspeitos + solução)
  engine/       máquina de estados do jogo, execução de consultas,
                verificação de pistas, pontuação/recordes
  ui/app.ts     interface jogável (DOM puro, textContent — nunca innerHTML
                com dado)
  sqljs.ts      carregamento do sql.js (wasm empacotado, mesma origem)
```

Detalhes e decisões em [`docs/architecture.md`](docs/architecture.md).
Modelo de ameaças em [`THREAT-MODEL.md`](THREAT-MODEL.md).

## Segurança e privacidade

- **Nada sai do navegador.** Não há servidor, conta, cookie de rastreio ou
  telemetria. O SQL roda no sql.js local, num banco em memória criado a
  partir dos dados fictícios do caso.
- **Nenhum segredo no código** — Gitleaks bloqueante no CI e secret scanning
  com push protection no repositório.
- **Dependências auditadas** — `npm audit --audit-level=high` bloqueante no CI.
- **SAST bloqueante** — Semgrep com envio de SARIF ao code scanning.
- **CSP via meta tag** no `index.html` (GitHub Pages não permite headers
  customizados) e **nenhuma dependência externa** — o `.wasm` é empacotado
  pelo Vite e servido da mesma origem.
- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/terms/stuff/static/bdl3cckwdk1o8krknj0ikn3gv/submit.aspx — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor.
- Encontrou uma vulnerabilidade? Veja [`SECURITY.md`](SECURITY.md).

## Roadmap

- [ ] Mais casos (golpe do boleto, vazamento de dados, fraude em licitação)
- [ ] Modo "treino livre": banco aberto para consultas sem pista atrelada
- [ ] Estatísticas de progresso por conceito SQL
- [ ] Tradução do jogo (a lógica já separa os textos dos casos)
- [ ] Exportar o relatório final como texto para compartilhar

## Licença

MIT — veja [`LICENSE`](LICENSE).


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
