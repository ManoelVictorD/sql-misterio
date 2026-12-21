# Changelog — sql-misterio

## Não lançado

- Correção ESP-17 (2026-12-21): `src/style.css` de 960 linhas fatiado
  em `src/style-base.css` (378), `src/style-caso.css` (449) e
  `src/style-relatorio.css` (133), abaixo do teto de 800 linhas. A
  entrada importa as fatias na ordem original da cascata, com
  concatenação idêntica ao arquivo anterior, e
  `tests/css-monolito.test.ts` trava teto e ordem na suíte.

- Fechamento total 17/12/2026 (grupo 8): estados de UI carregando/vazio/erro reais e testados, gate visual no CI (axe critical/serious = 0, console zero, overflow zero, regressão 1440/768/390 com baselines olhadas), correções de contraste/overflow na raiz preservando a identidade, testes antecipatórios (A109), matriz de cobertura (A108) e vereditos de especialistas ESP-01–21 (A110) em docs/ESPECIALISTAS.md.


## 2026-12-17

- Fechamento total (design-estados-ui/A95): estado carregando anunciado com `role=status` + `aria-busy` e spinner que respeita `prefers-reduced-motion`; erro de carregamento com `role=alert` e recuperação real pelo botão "Tentar de novo"; estados carregando/vazio/erro cobertos por `tests/estados-ui.test.ts` renderizando o App real em jsdom.

## 2026-12-15

- Auditoria quíntupla pós-publicação: correções de segurança, honestidade da matriz de testes (A65) e CODEOWNERS (A70) aplicadas; gaps nomeados seguem na matriz, sem declaração de conformidade.
