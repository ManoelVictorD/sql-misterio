# SLO e recuperação — SQL Mistério — Aprenda SQL investigando

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Ensaio de recuperacao de desastre (DiRT, 2027-01-01)

Servico em producao: o jogo publicado no GitHub Pages com o banco
SQLite em WebAssembly no navegador de quem joga. Ensaio periodico
planejado, a cada rotacao de especialistas: simular a perda do
artefato publicado (build quebrado ou pagina fora do ar) e a perda
do sql.js servido junto, medindo quanto tempo leva para voltar a
versao anterior boa pelo docs/ROLLBACK.md e para o jogador retomar
o caso sem perder recorde local. Regras de engajamento escritas
antes: emergencia real prevalece sobre o ensaio, o ensaio roda fora
do horario de maior uso e para na hora se a pagina real degradar
alem do combinado. Papeis exercitados junto: quem comanda declara
inicio e fim, quem comunica registra o achado com hora e HEAD.
Comportamento observado comparado ao esperado: pagina volta, caso
abre, recorde local intacto. Cada achado vira correcao com dono e
prazo e novo ensaio prova a correcao. Criterio de parada imediata:
qualquer sinal de que o ensaio atingiu quem joga de verdade.
