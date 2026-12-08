# Política de Segurança — SQL Mistério

## Como reportar uma vulnerabilidade

**Não abra uma issue pública** para vulnerabilidades de segurança.

Reporte por e-mail para **victorduarterabelo@gmail.com**, com o assunto
`[sql-misterio] Vulnerabilidade de segurança`, incluindo:

- descrição do problema e o impacto que você vê;
- passos para reproduzir;
- versão/commit afetado (se souber).

**Prazo de resposta:** até 5 dias úteis para o primeiro retorno.
**Prazo de correção:** vulnerabilidade crítica (P0) em até 24h após a
confirmação; alta, na próxima janela de trabalho. Você será avisado quando
a correção estiver publicada.

## O que este projeto faz com os seus dados

- **Nada.** O jogo é 100% local: não há servidor, conta, cookie de
  rastreamento, telemetria ou envio de dado para lugar nenhum.
- O SQL que você escreve roda no SQLite embutido no navegador (sql.js), num
  banco em memória criado a partir dos dados **fictícios** do caso. O banco é
  descartado quando você fecha a aba ou troca de caso.
- Os recordes (pontuação por caso) ficam só no `localStorage` do seu
  navegador. Não há dado pessoal neles — só o id do caso e os pontos.
- Não há upload de arquivo, formulário, login ou qualquer entrada que saia
  do seu navegador.

## Escopo de segurança

Este repositório é um **site estático (jogo) publicado no GitHub Pages**.
O modelo de ameaças completo está em [`THREAT-MODEL.md`](THREAT-MODEL.md).
Em resumo:

- o SQL do jogador só pode ser `SELECT`/`WITH` — consultas destrutivas são
  rejeitadas antes de executar (e, mesmo que passassem, o banco é em memória
  e descartável, sem nada real para destruir);
- não há dependência externa em tempo de execução (o `.wasm` do sql.js é
  empacotado pelo Vite e servido da mesma origem);
- CSP restritiva via `<meta>` no `index.html`;
- todo texto renderizado usa `textContent` — nunca `innerHTML` com dado do
  jogador ou do caso.

## O que este projeto NÃO faz

- Não coleta, armazena nem transmite dado pessoal.
- Não executa código do jogador fora do sandbox do navegador.
- Não se conecta a nenhum serviço externo em tempo de execução.
