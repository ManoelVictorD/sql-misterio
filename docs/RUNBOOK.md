# Runbook de operacao: SQL Misterio

Procedimento derivado do README, dos workflows em `.github/workflows/`
e de `docs/SLO.md` e `docs/ROLLBACK.md` deste repositorio. Nada aqui
foi inventado: sem endpoint, contato ou etapa que o repositorio nao
tenha.

## Escopo

Jogo educativo em pt-BR: o jogador resolve crimes escrevendo SQL
de verdade no navegador, contra SQLite real via sql.js, sem
servidor e sem conta, publicado no GitHub Pages.

## Subida local

Pre-requisito do README: Node.js 24.24.0 ou maior.

```bash
npm ci --ignore-scripts
npm run dev
```

A suite roda com `npm test` e o orcamento de performance com
`npm run perf-budget`.

## Publicacao

O workflow `pages.yml` publica o jogo no GitHub Pages a partir da
branch principal, com `ci.yml` verde no commit. Caso novo entra
com a consulta certa provada por teste: pista que nao libera com a
consulta correta e defeito bloqueante.

## Saude e verificacao

- Uptime: `uptime.yml`. DAST: `zap.yml`.
- CI de push: `ci.yml`, `fuzz.yml`, `secret-scan.yml`,
  `scorecard.yml`, `socket.yml` e `pre-commit.yml`.
- A consulta do jogador roda so no navegador dele: nenhum SQL e
  enviado para servidor, porque nao ha servidor.
- Objetivo de `docs/SLO.md`: demonstracao ou servico disponivel e
  integro, com orcamento de erro mensal de 1% das verificacoes de
  uptime quando ha uptime. Falha de deteccao so fecha com recuperacao
  verificada, nunca por silencio.
- Nunca acesse a URL do canario A49, em nenhuma hipotese: ela existe
  para detectar acesso indevido, nao para teste.

## Incidente

- Site fora do ar ou adulterado: reverta para o ultimo commit
  integro e republica pelo `pages.yml`.
- Reporte de seguranca: e-mail publicado em `SECURITY.md`, com
  resposta em ate 5 dias uteis.
- Plano completo em `docs/INCIDENT-RESPONSE.md` quando presente, e
  no `SECURITY.md` para o canal de reporte.
- Registre o observado, o commit em producao e o horario antes de
  corrigir. Correcao entra pelo fluxo normal, com CI verde, nunca por
  edicao direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue publica:
  siga o canal privado de `SECURITY.md`. Duvida de uso e bug sem
  detalhe exploravel seguem os templates citados em `SUPPORT.md`.

## Rollback

1. Identifique a ultima release ou tag boa em GitHub Releases.
2. Restaure o artefato dela sem tocar dado do usuario.
3. Verifique a demonstracao abrindo, o console limpo e a suite verde
   no commit restaurado.
4. Registre causa e correcao no CHANGELOG antes de nova release.
Pages: redeploy do commit da tag boa pelo workflow de
publicacao.
Drill: exercitar este roteiro a cada release maior, como manda
`docs/ROLLBACK.md`.
