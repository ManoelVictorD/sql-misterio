# Modelo de Ameaças — SQL Mistério

> Documento vivo. Criado em 2026-12-08 (v1.0.0). Revisado a cada release.
> Base: baseline de segurança v2.3 (`~/workspace/seguranca-baseline-projetos.md`).

## 1. O que é o sistema

Jogo educativo estático (TypeScript + sql.js + Vite), publicado no GitHub
Pages. **Não há back-end, conta, login, pagamento, upload nem banco de
dados real.** O "banco" de cada caso é um SQLite em memória, criado no
navegador do jogador a partir de DDL + seed fictícios versionados no repo.
Nada sai do navegador; não há telemetria.

**Ativos:** o código-fonte e a reputação do autor; a integridade do jogo
(os casos precisam continuar solucionáveis); o navegador do jogador
(superfície de execução do SQL digitado por ele mesmo).

**Não-ativos (por desenho):** não existe dado pessoal, segredo, credencial,
pagamento ou dado de terceiros neste projeto. Não há nada para vazar além
do próprio código — que já é público por decisão.

## 2. Ameaças e controles

| # | Ameaça | Controle | Verificação |
|---|--------|----------|-------------|
| T1 | O SQL do jogador destrói ou altera o banco do caso | Só `SELECT`/`WITH` passa na validação (`src/engine/query.ts`): palavras de escrita/administração (`INSERT`, `UPDATE`, `DELETE`, `DROP`, `CREATE`, `PRAGMA`, `ATTACH`, …) são rejeitadas **antes** de executar; uma única instrução por vez; literais de string removidos antes da checagem (nada de esconder `DROP` dentro de `'...'`); limite de 2.000 caracteres e 100 linhas | Teste adversário: `src/engine/__tests__/adversarial.test.ts` (17 testes — DROP/DELETE/UPDATE, consultas empilhadas, comentário escondendo o início, `PRAGMA`/`ATTACH`, `sqlite_master`, palavra proibida dentro de literal) |
| T2 | O SQL do jogador atinge algo fora do jogo (outro site, outro dado) | O banco é em memória, sem servidor e sem rede: `sql.js` não tem `fetch`, não há endpoint, não há `connect-src` além de `'self'` no CSP. O pior caso é o jogador estragar o próprio banco descartável — que é recriado ao reabrir o caso | Revisão de código + teste de integração dos casos |
| T3 | XSS via texto do caso ou do jogador renderizado na página | Toda renderização usa `textContent` / `createElement` (`src/ui/app.ts`). Não há `innerHTML` com dado em lugar nenhum do projeto; o resultado da consulta também é renderizado por `textContent` | `grep -r innerHTML src/` retorna vazio; Semgrep SAST no CI |
| T4 | Erro do motor vaza detalhe interno | Erros do sql.js são sanitizados (`sanitizarErro`): no máximo 200 caracteres, sem caminho de arquivo; mensagem genérica ao jogador | Teste em `query.test.ts` |
| T5 | Dependência vulnerável (sql.js, Vite, Vitest, toolchain) | `npm audit --audit-level=high` bloqueante no CI; Dependabot alerts + security updates; `package-lock.json` versionado; Trivy fs scan (CRITICAL/HIGH bloqueia) | Checagem OSV/GHSA do lockfile inteiro em 2026-12-08: 0 HIGH/CRITICAL (1 LOW + 5 MODERATE, todas dev-only — seção 7); `npm audit --audit-level=high` local completou na 3ª tentativa com exit 0; job `audit` do CI como verificação autoritativa |
| T6 | Cadeia de suprimentos do CI (Action comprometida, tag movida) | Todas as Actions fixadas por **SHA completo** (A17); `.github/workflows/actions.lock` + job de verificação no CI (A34); zizmor auditando os workflows; `persist-credentials: false` nos checkouts; nenhum workflow passa texto não confiável (issue/PR) para shell ou agente | `grep uses: .github/workflows/` — só SHAs; job `lockfile` verde |
| T7 | Segredo commitado | Gitleaks bloqueante no CI com `fetch-depth: 0` (histórico completo); secret scanning + push protection habilitados no repositório; não há segredo nenhum neste projeto por desenho | `gitleaks detect --source . --no-git` limpo em 2026-12-08; verificação via API |
| T8 | Site servido sem CSP / com dependência externa sem SRI (Pages) | CSP restritiva via `<meta http-equiv>` no `index.html` (o Pages não permite headers customizados — compensação A7); **zero dependência externa em tempo de execução**: o `.wasm` do sql.js é empacotado pelo Vite e servido da mesma origem, sem CDN — logo não há script/style externo para aplicar SRI | Leitura do `index.html`; `grep http://` vazio; build sem URL externa |
| T9 | Wasm bloqueado pelo CSP | `script-src 'self' 'wasm-unsafe-eval'` — o `'wasm-unsafe-eval'` existe **só** para permitir a compilação do WebAssembly do sql.js (o Chrome exige essa diretiva quando há CSP). Não há `'unsafe-inline'` nem `'unsafe-eval'` para JavaScript; nenhum script inline no HTML | `index.html` + teste funcional do jogo no preview |
| T10 | Runtime desatualizado com CVE conhecida | Node pinado em `engines: >=24.24.0` e no CI (`setup-node` com `24.24.0`, release de segurança de 09/dez/2026 — A32). O projeto **não tem runtime Python** (o Python do sistema, 3.12.3, não é usado em nada do projeto) | `node --version` no CI e local |
| T11 | Consulta do jogador trava a aba (DoS local) | Limites no motor: consulta ≤ 2.000 caracteres, resultado ≤ 100 linhas; o banco é pequeno (dezenas de linhas por tabela) | Testes de limite em `query.test.ts` |
| T12 | Dado corrompido no `localStorage` quebra o jogo | `carregarRecordes` valida o JSON e ignora dado corrompido (retorna `{}`); `salvarRecorde` engole falha de escrita (A10) | Testes em `scoring.test.ts` |
| T13 | Caso fica insolúvel após mudança no seed | Teste de integridade: para cada caso, cada pista é resolvida de ponta a ponta com a consulta de referência no SQLite real (`cases.test.ts`) | CI verde — 74 testes |

## 3. Mapa OWASP (A30)

**OWASP Top 10:2025 (web):**

| Categoria | Aplicabilidade neste projeto |
|---|---|
| A01 Broken Access Control | N/A — não há usuário, papel nem recurso protegido; não há back-end. |
| A02 Security Misconfiguration | Coberto: CSP via meta, Actions por SHA, permissões mínimas no CI, `vite.config.ts` com `base` correto. |
| A03 Software Supply Chain Failures | Coberto: T5 + T6 (audit, Trivy, Dependabot, SHA pins, actions.lock, Scorecard). |
| A04 Cryptographic Failures | N/A — não há dado sensível, senha ou segredo; Pages serve por HTTPS. |
| A05 Injection | Coberto: T1 + T2 (validação de leitura no SQL do jogador) e T3 (XSS via textContent). |
| A06 Insecure Design | Coberto: o jogo é local por desenho — não há superfície de servidor para endurecer. |
| A07 Authentication Failures | N/A — não há autenticação. |
| A08 Software or Data Integrity Failures | Coberto: T6 + SBOM (CycloneDX) gerado no CI. |
| A09 Security Logging and Alerting Failures | Parcial — sem servidor, não há log de acesso; alertas do GitHub (Dependabot, secret scanning, code scanning) são o canal. |
| A10 Mishandling of Exceptional Conditions | Coberto: T4 + T12 — erro nunca vaza detalhe e nunca quebra o jogo; falha fecha (consulta inválida é rejeitada, nunca executada). |

**OWASP API Security Top 10:2023:** N/A — não há API.

**Regra de falha fechada (fail-closed):** qualquer erro na validação da
consulta, no carregamento do sql.js ou na leitura dos recordes resulta em
negação/degradação graciosa — nunca em execução liberada.

## 4. Baseline — resultado da auditoria (2026-12-08)

| Item | Status | Nota |
|---|---|---|
| A1 Gitleaks bloqueante | PASSA | Job no CI + local limpo |
| A2 Audit HIGH/CRITICAL | PASSA | `npm audit --audit-level=high` local e job `audit` do CI (mesmo comando, rede do GitHub — verificação autoritativa). Checagem OSV/GHSA de 2026-12-08 sobre todos os 219 pacotes do lockfile: 0 advisories HIGH/CRITICAL. Os 5 MODERATE restantes da 1ª checagem (minimatch ×2, vite, @vitest/mocker ×2) foram corrigidos em 2026-12-08 (ver A2b) — Dependabot sem alertas abertos após o push. |
| A2a Upgrade de segurança (2026-12-08) | PASSA | A checagem OSV encontrou 18 advisories no vite 6.0.7 e 3 no vitest 3.0.4, incluindo HIGH/CRITICAL de dev-server — corrigido **antes do push** (regra 23): vite 6.0.7 → **6.4.4**, vitest 3.0.4 → **4.1.11** (mínimas que cobrem todos os fixes). Testes (74), lint, typecheck e build re-verificados após o upgrade. |
| A2b Upgrade de segurança 2 (2026-12-08) | PASSA | Dependabot abriu 5 alertas MODERATE (minimatch ×2, vite 6.4.4→6.4.5, @vitest/mocker ×2). Corrigido na mesma passada (regra 23): vite → **6.4.6** (PR #9 mergeado), vitest → **4.1.12** (@vitest/mocker → 4.1.12 transitivo), @typescript-eslint/eslint-plugin e parser 8.18.0 → **8.75.0** (minimatch → 11.0.11 transitivo). Os PRs #10 e #11 do Dependabot conflitaram após o merge do #9 e não puderam ser atualizados pela API — o mesmo conteúdo foi aplicado direto no main com `npm install --package-lock-only` e verificado localmente (74 testes + build OK); os PRs fecham como substituídos. |
| A3 SAST bloqueante | PASSA | Semgrep `--severity ERROR --error` + CodeQL `security-extended` (job `codeql` no CI, adicionado 2026-12-08) |
| A4 Dependabot alerts + updates | PASSA | Habilitado via API (verificado) |
| A4a Dependabot — deps do Semgrep (2026-12-08) | PASSA (arquivo removido) | O arquivo `.github/semgrep-requirements.txt` (ferramenta de CI, não código do projeto) foi criado numa tentativa de hash pinning do Semgrep e expunha 6 alertas em `mcp` 1.29.0 (1 HIGH + 4 MEDIUM) e `wcmatch` 8.5.2 (1 MEDIUM), sem correção compatível: semgrep 1.188.0 (último no PyPI) trava essas versões. **Revertido na auditoria dupla de 08/12/2026:** o arquivo foi excluído e o CI voltou ao pin de versão exato (`pipx install semgrep==1.188.0`); os 6 alertas fecham com a remoção do arquivo (verificação ao vivo após o rescan do Dependabot). O sub-item "pipCommand not pinned by hash" do Scorecard é limitação conhecida — ver seção 8. |
| A5 Secret scanning + push protection | PASSA | Habilitado via API (verificado) |
| A5a Padrões não-provedor + validity checks | NÃO DISPONÍVEL (plataforma) | Verificado em 08/12/2026 por API (PATCH 422/200 sem efeito) e pela interface web (sessão ManoelVictorD): as opções NÃO EXISTEM nas configurações do repositório — o GitHub só as oferece para repositórios de ORGANIZAÇÃO no plano Team com Secret Protection; este repo é de conta pessoal. NÃO tentar ligar por nenhuma rota. Compensação vigente: Gitleaks no CI (histórico completo) já varre segredos genéricos; secret scanning + push protection estão ativos. Ligá-las exigiria transferir o repo para uma organização no GitHub Team (plano pago — decisão do Manoel). |
| A6 HTTPS em tudo | PASSA | `grep http://` vazio (exceto localhost) |
| A7 Headers / CSP Pages | PASSA | CSP via meta; zero dependência externa (SRI N/A com motivo). `style-src 'self'` sem `'unsafe-inline'` desde 2026-12-08 (verificado: nenhum `<style>` nem `style=` no src; só `element.style` via JS, que é CSSOM e não depende de `style-src`). `script-src` mantém `'wasm-unsafe-eval'` — obrigatório para o sql.js (WebAssembly); justificativa registrada: sem ele o motor SQL não carrega. |
| A8 Erro sem vazar informação | PASSA | `sanitizarErro` + testes |
| A9 Validação de entrada | PASSA | `validateQuery` + testes adversariais |
| A10 Resiliência a inconsistência | PASSA | Recordes corrompidos, sql.js indisponível |
| A11 Logs sem dados sensíveis | PASSA | Não há log com dado de jogador |
| A12 CI verde no main | PASSA | Verificado via API (run mais recente) |
| A13 README + SECURITY.md | PASSA | Ambos na raiz |
| A14 Dependências atualizadas | PASSA | Nada EOL; Node 24.24.0 pinado |
| A15 Branch protection | PASSA | Ativa no `main` (verificado via API em 2026-12-08): exige os jobs do CI como status checks, sem exigir PR, `enforce_admins=false`. A linha anterior ("não habilitada") estava desatualizada — a proteção foi ativada após a auditoria da noite. |
| A16 Dependency review em PRs | PASSA | Job no CI |
| A17 Actions fixadas por SHA | PASSA | Só SHAs; SHAs de Pages verificados via API em 2026-12-08 |
| A18 OSSF Scorecard | PASSA | Workflow `scorecard.yml` |
| A19 SAST + SARIF | PASSA | Upload de SARIF do Semgrep ao code scanning |
| A20 Timeout / limite de payload | PASSA (adaptado) | Sem servidor; limites de consulta (2.000 chars / 100 linhas) cumprem o papel |
| A21 Teste adversário com IA | PASSA | `adversarial.test.ts` (17 testes) antes do release |
| A22 Resiliência / previsibilidade | PASSA | Ambiente reproduzível: `npm ci` + Node pinado; setup em script |
| A23 Permissões mínimas do CI | PASSA | `permissions:` explícitas por job |
| A24 Container | N/A | Não há Docker neste projeto |
| A25 SBOM + proveniência | PASSA | Job `sbom` (CycloneDX) no CI |
| A26 Plano de resposta a incidente | PASSA | Seção 5 abaixo |
| A27 Segurança de domínio | N/A | Não há domínio próprio (GitHub Pages) |
| A28 Monitoramento e alerta | PASSA (adaptado) | Alertas do GitHub + CI; sem servidor para monitorar |
| A29 PWA / service worker | N/A | Não há service worker |
| A30 Mapa OWASP | PASSA | Seção 3 acima |
| A31 Security Advisor + teste A/B | N/A | Não há banco gerenciado nem migration |
| A32 Runtime com patch vigente | PASSA | Node ≥ 24.24.0 pinado; sem runtime Python |
| A33 Descompactação segura | N/A | O projeto não extrai arquivos |
| A34 CI com texto não confiável / lockfiles | PASSA | Sem `pull_request_target`; `actions.lock` + verify; zizmor |
| Seção 2 (back-end / dados) B1–B31 | N/A | Não há back-end nem dado de usuário |

**Exceções registradas: 0.** Nenhum item em NÃO PASSA.

## 5. Plano de resposta a incidente (A26)

1. **Quem age:** o mantenedor (Manoel Victor Duarte) — contato em
   `SECURITY.md`.
2. **Conter:** se um segredo vazar, revogar/rotacionar imediatamente; se uma
   dependência virar vulnerável, travar a versão e abrir issue; se o Pages
   for comprometido, remover o deploy.
3. **Prazo:** crítico em até 24h; alto na próxima janela de trabalho.
4. **Comunicar:** não há usuários com dado pessoal — a comunicação é via
   release notes e, se houver impacto em jogadores, via README.
5. **Registrar:** post-mortem curto na issue correspondente e atualização
   deste THREAT-MODEL.

## 6. Gatilhos de revisita

- Novo release do Node com patch de segurança → atualizar o pin (A32/A14).
- Nova dependência adicionada → audit + revisão do SBOM.
- Novo caso adicionado → teste de solubilidade de ponta a ponta (T13).
- Alerta do Dependabot / secret scanning / code scanning → tratar no prazo
  da seção 5.
- Mudança em `.github/workflows/` → rodar zizmor antes do push.

## 7. Checagem de dependências (OSV/GHSA, 2026-12-08)

Como o `npm audit` local não completou nesta VM (timeout no endpoint do
registry — ver A2), as dependências foram verificadas contra a base
OSV/GitHub Advisory Database, pacote por pacote, no lockfile inteiro
(219 pacotes, endpoint `/v1/querybatch`):

- **Antes do upgrade:** vite 6.0.7 tinha 18 advisories e vitest 3.0.4 tinha
  3 — incluindo severidade HIGH/CRITICAL (todas de dev-server: bypass de
  `server.fs.deny`, Vitest UI). Corrigido com o upgrade para vite 6.4.4 e
  vitest 4.1.11 (ver A2a).
- **Depois do upgrade (estado atual):** 6 advisories restantes, **nenhuma
  HIGH ou CRITICAL**:
  - `GHSA-xffm-g5w8-qvg7` — LOW — ReDoS em `@eslint/plugin-kit` (dev). **CORRIGIDO em 08/12:** eslint 9.18.0 → 9.39.5 (`@eslint/plugin-kit` 0.2.8 → 0.4.1); lint + 74 testes + build verdes.
  - `GHSA-qxg6-89mg-rqv8` — MODERATE — injeção de código via mock manual
    não autenticado no Vitest (só com o servidor de UI do Vitest ouvindo).
  - `GHSA-xp26-3454-mjgp` — MODERATE — traversal no `@vitest/mocker`
    (Windows; só em teste).
  - `GHSA-c859-jr93-m5j4` — MODERATE — `minimatch.escape()` (dev).
  - `GHSA-g3hv-75wg-m249` — MODERATE — DoS em `minimatch` (dev).
  - `GHSA-8g5g-mxqh-grgj` — MODERATE — bypass de `server.fs.deny` com
    queries no Vite (só no dev server).
- Todas as restantes são **só de ferramenta de desenvolvimento** (nunca
  entram no artefato estático publicado) e de severidade LOW/MODERATE —
  aceitas com revisão a cada upgrade de dependência. O job `audit` do CI
  (`npm audit --audit-level=high`, rede do GitHub) é a verificação
  autoritativa e deve permanecer verde. **Atualização:** a 3ª tentativa do
  `npm audit --audit-level=high` local completou com **exit 0** (lockfile
  já com vite 6.4.4 / vitest 4.1.11) — confirma o resultado da checagem OSV.

## 8. Disposições do OSSF Scorecard (verificadas em 2026-12-08)

Alertas de maturidade abertos no code scanning, com o motivo de cada um
(nenhum é gap de código — todos documentados aqui):

- `VulnerabilitiesID` — os 6 alertas do Dependabot que o compunham vinham
  do `.github/semgrep-requirements.txt` (mcp/wcmatch) e fecham com a
  remoção do arquivo (auditoria dupla 08/12/2026, ver A4a). O
  `GHSA-xffm-g5w8-qvg7` (ReDoS em `@eslint/plugin-kit`, dev-only) foi
  CORRIGIDO na auditoria de 08/12: eslint 9.18.0 → 9.39.5
  (`@eslint/plugin-kit` 0.2.8 → 0.4.1) — o VulnerabilitiesID fecha no
  próximo scan do Scorecard.
- `PinnedDependenciesID` — o sub-item "pipCommand not pinned by hash" é
  LIMITAÇÃO CONHECIDA: hash pinning no PyPI é incompatível com os pins
  exatos do próprio semgrep (`mcp==1.29.0`); a mitigação é o pin de
  versão exato (`semgrep==1.188.0`, sem range). O instalador do CI nunca
  entra no artefato publicado.
- `SASTID` — falso positivo conhecido: o Scorecard não detecta o SAST
  porque nunca houve PR merged (o repo só tem push direto); o SAST roda
  no CI (Semgrep + CodeQL `security-extended`).
- `CodeReviewID` 0 — conflito direto com A15 (branch protection SEM
  exigir PR, decisão explícita da baseline): a baseline prevalece.
- `MaintainedID` 0 — baseado em tempo (só passa ~90 dias após a
  criação, ~08/03/2027).
- `CIIBestPracticesID` 0 — exige autocertificação do Manoel em
  bestpractices.coreinfrastructure.org (pendente dele).
- `FuzzingID` 0 — sem fuzzer integrado (sem OSS-Fuzz — não aplicável a
  um jogo estático); os testes de integridade dos casos (T13, cada pista
  resolvida de ponta a ponta) cobrem a mesma classe de defeito por
  verificação exaustiva das entradas conhecidas.

## Canary token — tripwire de detecção (A49, plantada 11/12/2026)

- **URL:** https://canarytokens.com/terms/stuff/static/bdl3cckwdk1o8krknj0ikn3gv/submit.aspx (tipo URL, nunca credencial)
- **Alerta:** victorduarterabelo@gmail.com — se a URL for acessada, um alerta vai para o e-mail de monitoramento.

## Cobertura por catálogo de ameaças (A57–A64) — 13/12/2026

Fechamento da auditoria integral: cobertura declarada **por catálogo e por
superfície**, nunca absoluta. Catálogos: OWASP Top10 2025/ASVS 5/API 2023/
LLM+Agentic 2026/MCP, MITRE ATT&CK/ATLAS, CWE Top25 2025, NIST CSF2/SSDF/
AI RMF, CIS v8.1, CISA KEV, STRIDE/LINDDUN, SLSA v1.2, LGPD/ANPD.
Superfície deste repo: web.
Nível ASVS (A58): L1 aplicável (estático/sem login). Achado mapeia ASVS+OWASP+CWE.
Evidência automatizada presente: Gitleaks+TruffleHog `--results=verified,unknown` (action injeta `--fail`; repetir a flag quebra o CLI — provado em log 13/12); SBOM CycloneDX em CI; ZAP baseline agendado; fuzz em CI; uptime horário Pages (A28); console silencioso A39 em CI.
KEV∩inventário (A60): catálogo CISA KEV 2026.12.11 (11/12/2026) × alertas
Dependabot abertos = **0 matches** em 13/12/2026 (alertas abertos: 0).
SLSA (A61): sem release pública binária: N/A registrado (A61); SBOM em CI cobre o inventário. LLM/agente (A59): sem LLM/agente/MCP neste repo: linhas 14–17/36–37 N/A por superfície (A59).
Humano (A63): callback em número conhecido + dupla aprovação para mudança
sensível; voz/vídeo/rosto não autenticam. Resposta (A64): plano em
`INCIDENT-RESPONSE.md`; tabletop simulado registrado em 13/12/2026,
próximo trimestral até 2027-03-13; restore drill onde houver dados
persistentes (ver exceções/gatilhos neste documento, se houver).
Toda vulnerabilidade, ainda que improvável, entra na matriz ou é N/A por
superfície inexistente — probabilidade baixa nunca exclui ameaça.

| # | Ameaça (catálogo) | Aplicação | Prevenção/detecção/teste/evidência ou motivo do N/A |
|---|---|---|---|
| 1 | Broken Access Control/IDOR/BOLA | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 2 | Misconfiguration/headers/CSP | aplicável | controles da baseline + evidência em CI (ver acima) |
| 3 | Supply chain/pacote malicioso | aplicável | controles da baseline + evidência em CI (ver acima) |
| 4 | Injection | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 5 | XSS | aplicável | controles da baseline + evidência em CI (ver acima) |
| 6 | SSRF | N/A | superfície inexistente neste repo (backend/mcp) — nunca por improbabilidade |
| 7 | Auth quebrada/credential stuffing | N/A | superfície inexistente neste repo (auth) — nunca por improbabilidade |
| 8 | Phishing/deepfake IA (humano) | aplicável | controles da baseline + evidência em CI (ver acima) |
| 9 | Segredo vazado | aplicável | controles da baseline + evidência em CI (ver acima) |
| 10 | Crypto fraca/JWT | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 11 | Desserialização/upload/path traversal | N/A | superfície inexistente neste repo (backend/desktop/mcp) — nunca por improbabilidade |
| 12 | XXE/zip-slip | N/A | superfície inexistente neste repo (backend/desktop) — nunca por improbabilidade |
| 13 | Rate limit/custo/DoS | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 14 | Prompt injection | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 15 | Excessive agency/tool misuse MCP | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 16 | Tool poisoning/memória/RAG | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 17 | Vazamento prompt/PII em LLM | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 18 | Modelo ML malicioso/pickle | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 19 | CI/CD poisoning/PPE | aplicável | controles da baseline + evidência em CI (ver acima) |
| 20 | Conta bot/GitHub roubada | aplicável | controles da baseline + evidência em CI (ver acima) |
| 21 | KEV sem patch | aplicável | controles da baseline + evidência em CI (ver acima) |
| 22 | Container/K8s privilegiado | N/A | superfície inexistente neste repo (docker/k8s) — nunca por improbabilidade |
| 23 | Cloud IAM/rede exposta | N/A | superfície inexistente neste repo (cloud/k8s) — nunca por improbabilidade |
| 24 | IoT credencial/OTA/debug | N/A | superfície inexistente neste repo (iot) — nunca por improbabilidade |
| 25 | Mobile storage/pinning | N/A | superfície inexistente neste repo (mobile) — nunca por improbabilidade |
| 26 | Desktop auto-update/segredo binário | N/A | superfície inexistente neste repo (desktop) — nunca por improbabilidade |
| 27 | Insider/offboarding | aplicável | controles da baseline + evidência em CI (ver acima) |
| 28 | Físico: tela/dispositivo | aplicável | controles da baseline + evidência em CI (ver acima) |
| 29 | Privacidade/LGPD/RIPD | N/A | superfície inexistente neste repo (auth/backend/dados) — nunca por improbabilidade |
| 30 | Webhook replay/pagamento | N/A | superfície inexistente neste repo (pagamento) — nunca por improbabilidade |
| 31 | Race/TOCTOU | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 32 | DNS takeover/email spoof | aplicável | controles da baseline + evidência em CI (ver acima) |
| 33 | Localhost/dev server exposto | aplicável | controles da baseline + evidência em CI (ver acima) |
| 34 | Extensão editor/navegador maliciosa | aplicável | controles da baseline + evidência em CI (ver acima) |
| 35 | Malware que chama LLM/agente atacante | aplicável | controles da baseline + evidência em CI (ver acima) |
| 36 | Data poisoning/backdoor | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 37 | Roubo de modelo/inferência | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 38 | Backup/ransomware/restore | N/A | superfície inexistente neste repo (backend/dados) — nunca por improbabilidade |
| 39 | Log forjado/ausente | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 40 | Licença/acessibilidade/performance | aplicável | controles da baseline + evidência em CI (ver acima) |

Nota 15/12/2026: deriva de ferramenta (TypeScript/ESLint atrás dos pares) registrada como melhoria com dono Pôti e prazo 2026-12-21 via Dependabot/manual com suíte completa — sem troca no escuro.
