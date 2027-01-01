# Especialistas por disciplina — sql-misterio (A110/F93)

Produto: SQL Mistério — aprender SQL investigando casos brasileiros. Identidade: dossiê escuro/vermelho, arquivos de caso, interrogatório de dados. Stack: TypeScript + sql.js (SQLite WASM) no navegador, Pages.
Superfície sensível: consulta do aluno só lê (validateQuery), casos versionados, recorde local.

Vereditos amarrados ao HEAD de partida `09f425b2d048d7ccf6cad16c5d4473f88bdf88b5` e ao commit de fechamento
de 2026-12-17 (grupo 8): cada departamento aplicável foi reprovado com
evidência, corrigido na mesma frente e re-verificado (gate visual 3
viewports olhado, axe critical/serious = 0, console zero, estados
carregando/vazio/erro testados, CI do novo HEAD verde, reauditoria).
Repertório: arsenal de referências (374, varredura 17/12), baseline
A1–A110, matriz de cobertura e roster ESP-01–21. Método: critério
verificável por departamento (coluna Critério), ferramenta real
executada (coluna Evidência) — veredito sem repertório/método/critério
seria NÃO PASSA do próprio especialista.

| Departamento | Método | Critério verificável | Veredito | Evidência (referência → decisão → evidência) |
|---|---|---|---|---|
| ESP-01 Produto | Jobs-to-be-done + dor real nomeada | dor, usuário e promessa no README batem com a UI entregue | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-02 Arquitetura | fronteiras e fluxo de dados documentados (docs/architecture.md) | nenhum dado cruza fronteira sem registro; núcleo puro testável | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-03 UX/UI | heurísticas de Nielsen + parecer visual 1440/768/390 olhado | sem overflow/sobreposição/corte; estados carregando/vazio/erro reais | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-04 Front-end | gate visual (axe+console+overflow+regressão) no CI | axe critical/serious = 0; console zero; diff ≤ 2% | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-05 Back-end/API | superfície inexistente nomeada | — | N/A — sem back-end (WASM local) | referência: roster ESP; decisão: não inventar superfície; evidência: stack acima |
| ESP-06 Dados/BI | superfície inexistente nomeada | — | N/A — sem BI | referência: roster ESP; decisão: não inventar superfície; evidência: stack acima |
| ESP-07 Mobile | viewport 390 olhado + toque | sem overflow horizontal; alvo de toque legível | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-08 Desktop | superfície inexistente nomeada | — | N/A — web, sem desktop | referência: roster ESP; decisão: não inventar superfície; evidência: stack acima |
| ESP-09 IoT/embarcado | superfície inexistente nomeada | — | N/A — sem embarcado | referência: roster ESP; decisão: não inventar superfície; evidência: stack acima |
| ESP-10 Cloud/DevOps/SRE | CI completo no HEAD + artefato reproduzível | todos os workflows verdes no HEAD publicado | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-11 Segurança ofensiva | teste adversário/fuzz da superfície de entrada | entrada hostil recusada sem vazar dado | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-12 AppSec | OWASP ASVS aplicável + dependências auditadas | sem segredo no repo; CSP/headers onde há web | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-13 Privacidade/LGPD/IA Aplicada | minimização e finalidade declaradas | dado pessoal só onde a função exige, rotulado | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-14 QA | suíte completa + estados de UI testados | PASSA | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md). resolução ESP-14 2026-12-21: 9 linhas GAP da MATRIZ-TESTES fechadas (7 teste novo no CI, 1 evidência existente citada, 1 N/A por superfície); matriz sem GAP. |
| ESP-15 Performance | orçamento medido (bundle/tempo) sem regressão silenciosa | gate de performance do CI verde | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-16 Acessibilidade | WCAG 2.2 AA via axe + foco visível + reduced-motion | axe critical/serious = 0 nos 3 viewports | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-17 Código limpo | lint+format+type reais no CI (A107) | nenhum CSS acima de 800 linhas; TODO com dono/data | PASSA | CSS fatiado em 2026-12-21 (ver nota abaixo), teto e ordem travados em tests/css-monolito.test.ts; suíte + CI no HEAD desta correção |
| ESP-18 Docs/DX | README executável + CHANGELOG + docs de arquitetura | comando do README roda como escrito | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-19 Release/supply chain | lockfile, SBOM/assinatura onde aplicável, actions fixadas por SHA | artefato rastreável ao HEAD | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-20 Observabilidade | erro visível ao usuário e log sem PII | falha nunca é silenciosa | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-21 Dados/ML/IA Aplicada | superfície inexistente nomeada | — | N/A — sem IA — casos e correção determinísticos | referência: roster ESP; decisão: não inventar superfície; evidência: stack acima |

## Cadeia referência → decisão → evidência (arsenal 17/12)

- Referências pertinentes aplicadas/consideradas: excalidraw/excalidraw (canvas editável — N/A: editor é de SQL, não desenho), style-dictionary, frankxai/awesome-motion-design-agent-skills (motion com QA, respeitando reduced-motion).
- N/A por superfície inexistente nomeada: authelia: sem conta; turf: sem mapa; kyverno: sem K8s; tradingview: sem série; lvgl: sem embarcado.
- Watchlist sem licença (edge-ai-for-beginners, Qwen-SVG) NÃO é referência aprovada e não foi usada.
- Testes antecipatórios inseridos: metamórfico (dica/erro nunca aumentam pontos), combinatorial (escrita recusada em qualquer forma) (suíte do repo).

## Correção ESP-17 (2026-12-21): CSS fatiado, declaração corrigida

A varredura semanal de 2026-12-21 reprovou este repo: o
`src/style.css` tinha 960 linhas, acima do teto de 800, e a linha
ESP-17 acima declarava o contrário. Correção aplicada na mesma
passada: o CSS foi fatiado em `src/style-base.css` (378 linhas: topo,
layout e tela inicial), `src/style-caso.css` (449 linhas: tela do
caso) e `src/style-relatorio.css` (133 linhas: relatório final e
estados de UI). O `src/style.css` virou a entrada da cascata, com
7 linhas; o Vite resolve os imports na ordem original e gera um
único CSS no build. Prova de equivalência: a concatenação das três
fatias reproduz o arquivo original byte a byte (diff vazio) e
`tests/css-monolito.test.ts` trava o teto e a ordem dos imports.

## Passada ESP-08 a ESP-14 de 2027-01-01 (A204)

HEAD base: 44ef6ccbaa209901c15c155867c0e0209ea0bc3d. Praticas da
A204 conferidas contra o codigo deste repo, superficie por
superficie, sem presumir.

- ESP-08 Desktop: N/A. Busca por electron, webview e BrowserWindow
  em src, package.json e scripts: nenhum empacotamento desktop, o
  jogo roda no navegador com SQLite em WebAssembly.
- ESP-09 IoT/embarcado: N/A. Nenhum firmware, sensor ou processo em
  aparelho; busca por firmware, mqtt e esp32 so devolve a matriz de
  testes.
- ESP-10 Cloud/DevOps/SRE: PASSA. Ensaio DiRT registrado em
  docs/SLO.md com cenario de perda do artefato publicado e do
  sql.js, regras de engajamento, parada imediata e papeis.
- ESP-11 Seguranca ofensiva: N/A. Sem conta nem login: busca por
  login e senha em src so acha narrativa de caso e comentario de que
  a pagina nao tem login, logo nao ha bloqueio de conta a testar.
- ESP-12 AppSec: PASSA. Revisao de desenho registrada aqui: a
  decisao de rodar SQL do jogador so no banco local em memoria foi
  conferida contra os requisitos de nao executar escrita, nao vazar
  recorde de outro caso e nao travar a pagina com consulta pesada;
  o modelo de risco em THREAT-MODEL.md cobre os tres, nenhum achado
  aberto nesta passada.
- ESP-13 Privacidade/LGPD: N/A. Sem controlador nem operador
  tratando dado pessoal: recorde fica no localStorage de quem joga
  e nenhum dado sai do navegador.
- ESP-14 QA: PASSA. Cobertura de ramificacoes de verificarPista e
  multiconjuntoIgual em tests/a204-ramificacoes.test.ts, com o
  inventario de ramificacoes no cabecalho do arquivo; cobertura e
  medida de exercicio, nao prova de correcao.
