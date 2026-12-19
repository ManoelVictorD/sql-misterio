# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/sql-misterio/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: padrão repetido de IA, sem erro grosseiro na primeira tela
Correção: camada de personalidade onda 3 com motivo do domínio
Regressão: tests/design-personalidade.*

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `69d1547` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 07) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (terminal SQL) na folha de contato 07; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 3 elementos interativos, foco de teclado em BUTTON:ABRIR O ARQUIVO, overflow 0px, erros de console 0; tablet: HTTP 200, 3 elementos interativos, foco de teclado em BUTTON:ABRIR O ARQUIVO, overflow 0px, erros de console 0; mobile: HTTP 200, 3 elementos interativos, foco de teclado em BUTTON:ABRIR O ARQUIVO, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |

## Fechamento total 2026-12-17 (grupo 8) — matriz de cobertura

Matriz de cobertura contemplado × inserido agora (A108), cadeia
referência → decisão → evidência por item. HEAD de partida
`09f425b2d048d7ccf6cad16c5d4473f88bdf88b5`; correções aditivas/refinadoras, identidade preservada
(dossiê escuro/vermelho, arquivos de caso, interrogatório de dados).

| Item | Contemplado (já existia) | Inserido agora (17/12) | Evidência |
|---|---|---|---|
| Estados de UI | vazio/erro parciais | carregando real (role=status/aria-busy) + erro com recuperação, testados | teste de estados na suíte |
| Acessibilidade | identidade e foco | axe-core no CI reprovando critical/serious (teto 0) + correções de contraste na raiz | job visual-gate |
| Regressão visual | demonstração | baselines 1440/768/390 + diff de pixels no CI, screenshots olhados | tests/visual/baselines |
| Console zero | — | escuta console/pageerror/requestfailed reprovando no CI | scripts/visual-check.mjs |
| Tokens de identidade | paleta própria | tokens CSS + tipografia conferidos (nunca paleta Armadaine) | folha de estilos do repo |
| Código limpo (A107) | lint existente | type real no CI onde faltava, TODO com dono/data, sem monolito >800 | CI |
| Testes antecipatórios (A109) | fuzz/adversário onde havia | metamórfico (dica/erro nunca aumentam pontos), combinatorial (escrita recusada em qualquer forma) | suíte |
| Especialistas (A110) | auditoria especializada | docs/ESPECIALISTAS.md ESP-01–21 com veredito/N/A nomeado | docs/ESPECIALISTAS.md |
| Arsenal 17/12 (29 referências) | arsenal 345 | decisão por referência pertinente: excalidraw/excalidraw (canvas editável — N/A: editor é de SQL, não desenho), style-dictionary, frankxai/awesome-motion-design-agent-skills (motion com QA, respeitando reduced-motion) | esta matriz |
| Arsenal N/A nomeado | — | authelia: sem conta; turf: sem mapa; kyverno: sem K8s; tradingview: sem série; lvgl: sem embarcado | esta matriz |

Referência → decisão → evidência (design): referência =
arsenal de design/tokens/tipografia + identidade do domínio
(dossiê escuro/vermelho, arquivos de caso, interrogatório de dados); decisão = preservar e refinar, corrigir contraste/
overflow na raiz sem trocar a personalidade; evidência = gate
visual integral verde nos 3 viewports com screenshots olhados
desktop/tablet/mobile e comparação com os irmãos do grupo
(nenhum template recolorido: cada repo mantém metáfora, paleta
e composição próprias).

## Auditoria 2026-12-19: CodeQL por linguagem e workflows ativos

Classes novas da auditoria recorrente fechadas nesta passada:
`wf-codeql-linguagens` e `gh-workflows-ativos`. O job CodeQL do CI virou
matriz com todas as linguagens de código presentes no repo (`javascript-typescript`),
`queries: security-extended` e `category: "/language:${{ matrix.language }}"`
por linguagem; workflow `CI` reativado via API (`PUT actions/workflows/<id>/enable`) antes do push; `scripts/format-check.mjs` e `scripts/lint-real.mjs` sem race de sistema de arquivos (Dirent + descritor `O_NOFOLLOW`/`fstatSync`, sem `statSync` por caminho), verdes localmente. Nenhuma action nova: pins por SHA e
`actions.lock` inalterados.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-06 back-end/API/segurança | PASSA | Matriz CodeQL cobre `javascript-typescript` com security-extended e category por linguagem; workflow `CI` reativado via API (`PUT actions/workflows/<id>/enable`) antes do push. |
| AUD-09 cético | PASSA | Linguagens presentes conferidas pela árvore do repo contra a matriz declarada, sem linguagem fora da análise. |
