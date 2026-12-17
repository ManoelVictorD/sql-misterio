/**
 * Interface do SQL Mistério — DOM puro, sem framework.
 *
 * Telas: início (seleção de caso + recordes) → caso (briefing, pistas,
 * esquema do banco, editor SQL com execução real via sql.js, resultados,
 * depoimentos/suspeitos, acusação) → relatório final (veredito + pontos).
 *
 * Segurança de renderização: todo texto que vem dos dados do caso ou do
 * jogador é inserido com textContent — nunca innerHTML com dado. O SQL do
 * jogador roda só no sql.js local, num banco em memória do caso.
 */
import { CASOS } from '../cases';
import type { Caso } from '../cases/types';
import {
  acusar,
  calcularPontos,
  criarEstado,
  gerarRelatorio,
  pistaAtual,
  pistaDecisivaResolvida,
  registrarResolucao,
  registrarTentativaErrada,
  usarDica,
  type EstadoJogo,
} from '../engine/game';
import { createCaseDatabase, runQuery, type QueryResult } from '../engine/query';
import { carregarRecordes, pontuacaoMaxima, salvarRecorde } from '../engine/scoring';
import { verificarPista } from '../engine/verify';
import { carregarSqlJs } from '../sqljs';
import { elementoCarregando, elementoErro } from './estados';
import type { Database, SqlJsStatic } from 'sql.js';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function formatarTempo(ms: number): string {
  const totalSeg = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSeg / 60);
  const seg = totalSeg % 60;
  return `${min} min ${String(seg).padStart(2, '0')} s`;
}

function formatarValor(valor: unknown): string {
  if (valor === null || valor === undefined) return 'NULL';
  if (valor instanceof Uint8Array) return '[binário]';
  return String(valor);
}

export class App {
  private root: HTMLElement;
  private caso: Caso | null = null;
  private estado: EstadoJogo | null = null;
  private db: Database | null = null;
  private sqlJs: SqlJsStatic | null = null;
  private editorTexto = '';
  private dicaVisivel: { pistaId: string; nivel: number; texto: string } | null = null;
  private resultadoAtual: QueryResult | null = null;
  private novoRecorde = false;

  constructor(root: HTMLElement) {
    this.root = root;
  }

  start(): void {
    this.renderInicio();
  }

  // ---------- utilidades de render ----------

  private limpar(): void {
    this.root.replaceChildren();
  }

  private cabecalho(voltar: boolean): HTMLElement {
    const topo = el('header', 'topo');
    const marca = el('h1', 'topo-marca');
    marca.append(document.createTextNode('SQL '));
    const lupa = el('span', 'lupa', 'MISTÉRIO');
    marca.append(lupa);
    const sub = el('p', 'topo-sub', 'Departamento de Investigações — aprenda SQL resolvendo crimes.');
    const esquerda = el('div');
    esquerda.append(marca, sub);
    topo.append(esquerda);
    if (voltar) {
      const btn = el('button', 'topo-acao', '← Voltar aos arquivos');
      btn.type = 'button';
      btn.addEventListener('click', () => {
        this.fecharCaso();
        this.renderInicio();
      });
      topo.append(btn);
    }
    return topo;
  }

  private rodape(): HTMLElement {
    const rodape = el('footer', 'rodape');
    const p1 = el(
      'p',
      undefined,
      'SQL Mistério — jogo educativo. Todos os casos, pessoas, empresas e cidades são fictícios. Qualquer semelhança com a realidade é coincidência.',
    );
    const p2 = el(
      'p',
      undefined,
      'O SQL que você escreve roda só no seu navegador (SQLite em memória). Nada é enviado a servidor nenhum.',
    );
    rodape.append(p1, p2);
    return rodape;
  }

  private montarPagina(voltar: boolean): HTMLElement {
    const conteudo = el('main', 'conteudo');
    this.root.append(this.cabecalho(voltar), conteudo, this.rodape());
    return conteudo;
  }

  // ---------- tela inicial ----------

  private renderInicio(): void {

    this.caso = null;
    this.estado = null;
    this.limpar();
    const conteudo = this.montarPagina(false);

    const ap = el('section', 'apresentacao');
    const h2 = el('h2');
    h2.append(
      document.createTextNode('Um crime. Um banco de dados. '),
      el('em', undefined, 'Só o SQL certo'),
      document.createTextNode(' resolve.'),
    );
    ap.append(
      h2,
      el(
        'p',
        undefined,
        'Aprender SQL decorando sintaxe não fixa nada. Aqui você investiga: cada consulta revela uma pista, cada pista aproxima você do culpado. Três casos brasileiros, três crimes, um detetive — você.',
      ),
    );
    conteudo.append(ap);

    const passos = el('div', 'como-jogar');
    const dadosPassos: Array<[string, string, string]> = [
      ['1', 'Leia o briefing', 'Cada caso começa com um crime e um banco de dados cheio de registros.'],
      ['2', 'Interrogue os dados', 'Escreva SQL no editor e execute de verdade — o banco responde na hora.'],
      ['3', 'Resolva as pistas', 'A consulta certa revela a próxima pista. Dicas custam pontos.'],
      ['4', 'Acuse o culpado', 'Com a pista decisiva em mãos, aponte o culpado e leia o veredito.'],
    ];
    for (const [num, titulo, texto] of dadosPassos) {
      const passo = el('div', 'passo');
      passo.append(el('div', 'passo-numero', num), el('h3', undefined, titulo), el('p', undefined, texto));
      passos.append(passo);
    }
    conteudo.append(passos);

    const tituloCasos = el('h2', 'secao-titulo');
    tituloCasos.append(document.createTextNode('Arquivos abertos — '), el('span', 'dourado', 'escolha um caso'));
    conteudo.append(tituloCasos);

    const recordes = carregarRecordes(typeof localStorage !== 'undefined' ? localStorage : null);
    const grade = el('div', 'grade-casos');
    for (const caso of CASOS) {
      const cartao = el('article', 'cartao-caso');
      cartao.setAttribute('data-numero', String(caso.numero).padStart(2, '0'));
      cartao.append(
        el('h3', undefined, caso.titulo),
        el('p', 'subtitulo', caso.subtitulo),
        el('p', 'local', caso.local),
      );
      const meta = el('div', 'meta');
      meta.append(
        el('span', 'etiqueta dificuldade', caso.dificuldadeRotulo),
        el('span', 'etiqueta', `${caso.pistas.length} pistas`),
        el('span', 'etiqueta', caso.tempoEstimado),
      );
      cartao.append(meta);
      const conceitos = el('p', 'conceitos', 'Você vai treinar: ');
      for (const conceito of caso.conceitos) {
        conceitos.append(el('code', undefined, conceito), document.createTextNode(' '));
      }
      cartao.append(conceitos);
      const recorde = recordes[caso.id];
      if (recorde !== undefined) {
        cartao.append(el('p', 'recorde-linha', `Recorde: ${recorde} / ${pontuacaoMaxima(caso)} pontos`));
      }
      const btn = el('button', 'botao', 'Abrir o arquivo');
      btn.type = 'button';
      btn.addEventListener('click', () => {
        void this.abrirCaso(caso);
      });
      cartao.append(btn);
      grade.append(cartao);
    }
    conteudo.append(grade);

    const tituloRecordes = el('h2', 'secao-titulo');
    tituloRecordes.append(document.createTextNode('Quadro de '), el('span', 'dourado', 'recordes'));
    conteudo.append(tituloRecordes);
    const caixaRecordes = el('div', 'recordes');
    const lista = el('ul');
    let temRecorde = false;
    for (const caso of CASOS) {
      const recorde = recordes[caso.id];
      if (recorde === undefined) continue;
      temRecorde = true;
      lista.append(el('li', undefined, `${caso.titulo}: ${recorde} de ${pontuacaoMaxima(caso)} pontos`));
    }
    if (!temRecorde) {
      caixaRecordes.append(
        el('p', 'sem-recorde', 'Nenhum caso resolvido ainda. O primeiro arquivo espera por você.'),
      );
    } else {
      caixaRecordes.append(lista);
    }
    caixaRecordes.append(
      el(
        'p',
        'sem-recorde',
        'Os recordes ficam só no seu navegador (localStorage). Nada sai daqui.',
      ),
    );
    conteudo.append(caixaRecordes);
  }

  // ---------- abertura do caso ----------

  private async abrirCaso(caso: Caso): Promise<void> {
    this.limpar();
    const conteudo = this.montarPagina(true);
    conteudo.setAttribute('aria-busy', 'true');
    conteudo.append(elementoCarregando('Abrindo o arquivo do caso — carregando o banco de evidências…'));
    try {
      if (this.sqlJs === null) {
        this.sqlJs = await carregarSqlJs();
      }
      this.fecharCaso();
      this.db = createCaseDatabase(this.sqlJs, caso);
      this.caso = caso;
      this.estado = criarEstado(caso.id);
      this.editorTexto = '';
      this.dicaVisivel = null;
      this.resultadoAtual = null;
      this.novoRecorde = false;
      this.renderCaso();
    } catch {
      conteudo.setAttribute('aria-busy', 'false');
      conteudo.replaceChildren(
        ...elementoErro(
          'Não foi possível carregar o banco de evidências neste navegador. Verifique a conexão e tente de novo.',
          'Tentar de novo',
          () => { void this.abrirCaso(caso); },
        ),
      );
    }
  }

  private fecharCaso(): void {
    if (this.db !== null) {
      try {
        this.db.close();
      } catch {
        // Banco em memória já descartado — nada a fazer.
      }
      this.db = null;
    }
  }

  // ---------- tela do caso ----------

  private renderCaso(): void {
    const caso = this.caso;
    const estado = this.estado;
    if (caso === null || estado === null) return;

    this.limpar();
    const conteudo = this.montarPagina(true);

    const cab = el('div', 'cabecalho-caso');
    const tituloBloco = el('div');
    tituloBloco.append(
      el('h2', undefined, `Caso ${String(caso.numero).padStart(2, '0')} — ${caso.titulo}`),
      el('p', 'local', caso.local),
    );
    const placar = el('div', 'placar');
    placar.id = 'placar';
    cab.append(tituloBloco, placar);
    conteudo.append(cab);

    const painel = el('div', 'painel-caso');
    const colunaDossie = el('div', 'coluna-dossie');
    const colunaInv = el('div', 'coluna-investigacao');

    // --- dossiê: briefing + pistas ---
    const briefing = el('section', 'painel');
    briefing.append(
      el('h3', undefined, 'Briefing do caso'),
      el('p', 'briefing', caso.briefing),
      el('p', 'conceito', `Conceitos deste caso: ${caso.conceitos.join(' · ')}`),
      el('p', undefined, `Tempo estimado: ${caso.tempoEstimado} · Dificuldade: ${caso.dificuldadeRotulo}`),
    );
    colunaDossie.append(briefing);

    const pistasPainel = el('section', 'painel');
    pistasPainel.id = 'painel-pistas';
    colunaDossie.append(pistasPainel);

    // --- dossiê: esquema do banco ---
    const esquema = el('section', 'painel');
    esquema.append(el('h3', undefined, 'Esquema do banco'));
    esquema.append(
      el(
        'p',
        undefined,
        'Estas são as tabelas do caso. Abra uma tabela para ver as colunas e rode a amostra para ver os dados.',
      ),
    );
    for (const tabela of caso.tabelas) {
      const detalhe = el('details', 'tabela-esquema');
      const resumo = el('summary', undefined, tabela.nome);
      detalhe.append(resumo, el('p', 'tabela-desc', tabela.descricao));
      const tab = el('table');
      const thead = el('thead');
      const linhaCab = el('tr');
      linhaCab.append(el('th', undefined, 'Coluna'), el('th', undefined, 'Tipo'), el('th', undefined, 'O que é'));
      thead.append(linhaCab);
      const tbody = el('tbody');
      for (const coluna of tabela.colunas) {
        const linha = el('tr');
        linha.append(
          el('td', undefined, coluna.nome),
          el('td', undefined, coluna.tipo),
          el('td', undefined, coluna.descricao),
        );
        tbody.append(linha);
      }
      tab.append(thead, tbody);
      detalhe.append(tab);
      const btnAmostra = el('button', 'amostra-botao', `Ver amostra de ${tabela.nome} (10 linhas)`);
      btnAmostra.type = 'button';
      btnAmostra.addEventListener('click', () => {
        this.executarAmostra(tabela.nome);
      });
      detalhe.append(btnAmostra);
      esquema.append(detalhe);
    }
    colunaDossie.append(esquema);

    // --- dossiê: suspeitos / depoimentos ---
    const suspeitosPainel = el('section', 'painel');
    suspeitosPainel.id = 'painel-suspeitos';
    colunaDossie.append(suspeitosPainel);

    // --- investigação: pista atual + editor ---
    const pistaPainel = el('section', 'painel');
    pistaPainel.id = 'painel-pista-atual';
    colunaInv.append(pistaPainel);

    const editor = el('section', 'editor-sql');
    const editorCab = el('div', 'editor-cabecalho');
    editorCab.append(
      el('h3', undefined, 'Editor SQL'),
      el('span', 'atalho', 'Ctrl+Enter executa · só SELECT/WITH'),
    );
    editor.append(editorCab);
    const area = el('textarea');
    area.id = 'editor-sql';
    area.placeholder = "SELECT ... FROM ... WHERE ...;\n\nEscreva a consulta que responde à pista atual e execute.";
    area.value = this.editorTexto;
    area.setAttribute('aria-label', 'Editor SQL');
    area.spellcheck = false;
    area.addEventListener('input', () => {
      this.editorTexto = area.value;
    });
    area.addEventListener('keydown', (evento) => {
      if ((evento.ctrlKey || evento.metaKey) && evento.key === 'Enter') {
        evento.preventDefault();
        this.executarConsulta();
      }
    });
    editor.append(area);
    const acoes = el('div', 'editor-acoes');
    const btnExecutar = el('button', 'botao', '▶ Executar consulta');
    btnExecutar.type = 'button';
    btnExecutar.addEventListener('click', () => this.executarConsulta());
    const btnDica = el('button', 'botao dourado', '💡 Pedir dica (−10/−20/−30)');
    btnDica.type = 'button';
    btnDica.id = 'botao-dica';
    btnDica.addEventListener('click', () => this.pedirDica());
    const btnLimpar = el('button', 'botao secundario', 'Limpar editor');
    btnLimpar.type = 'button';
    btnLimpar.addEventListener('click', () => {
      this.editorTexto = '';
      const campo = document.getElementById('editor-sql');
      if (campo instanceof HTMLTextAreaElement) campo.value = '';
    });
    acoes.append(btnExecutar, btnDica, btnLimpar);
    editor.append(acoes);
    const feedback = el('div', 'feedback');
    feedback.id = 'feedback';
    feedback.setAttribute('role', 'status');
    editor.append(feedback);
    colunaInv.append(editor);

    const dicaCaixa = el('div', 'dica-caixa');
    dicaCaixa.id = 'dica-caixa';
    dicaCaixa.style.display = 'none';
    colunaInv.append(dicaCaixa);

    const resultados = el('section', 'resultados');
    resultados.id = 'resultados';
    colunaInv.append(resultados);

    painel.append(colunaDossie, colunaInv);
    conteudo.append(painel);

    this.atualizarPlacar();
    this.atualizarPistas();
    this.atualizarPistaAtual();
    this.atualizarSuspeitos();
    this.atualizarResultados();
  }

  private atualizarPlacar(): void {
    const caso = this.caso;
    const estado = this.estado;
    const placar = document.getElementById('placar');
    if (caso === null || estado === null || placar === null) return;
    placar.replaceChildren();
    const pontos = calcularPontos(caso, estado);
    placar.append(
      document.createTextNode('Pontos: '),
      el('strong', undefined, String(pontos)),
      document.createTextNode(` / ${pontuacaoMaxima(caso)}  ·  Pistas ${estado.pistasResolvidas.length}/${caso.pistas.length}`),
    );
  }

  private atualizarPistas(): void {
    const caso = this.caso;
    const estado = this.estado;
    const painel = document.getElementById('painel-pistas');
    if (caso === null || estado === null || painel === null) return;
    painel.replaceChildren();
    painel.append(el('h3', undefined, 'Pistas do caso'));
    const atual = pistaAtual(caso, estado);
    for (const pista of caso.pistas) {
      const resolvida = estado.pistasResolvidas.includes(pista.id);
      const item = el(
        'div',
        `pista-item ${resolvida ? 'resolvida' : atual?.id === pista.id ? 'atual' : 'bloqueada'}`,
      );
      const estadoTexto = resolvida
        ? '✓ Resolvida'
        : atual?.id === pista.id
          ? '→ Investigando agora'
          : '🔒 Aguardando a anterior';
      item.append(
        el('div', 'pista-titulo', pista.titulo),
        el('div', 'pista-estado', estadoTexto),
        el('div', 'pista-conceito', pista.conceito),
      );
      painel.append(item);
    }
    painel.append(
      el(
        'p',
        undefined,
        'As pistas só avançam em ordem: resolva a atual para liberar a próxima. A última pista é a decisiva — sem ela, ninguém pode ser acusado.',
      ),
    );
  }

  private atualizarPistaAtual(): void {
    const caso = this.caso;
    const estado = this.estado;
    const painel = document.getElementById('painel-pista-atual');
    if (caso === null || estado === null || painel === null) return;
    painel.replaceChildren();
    const atual = pistaAtual(caso, estado);
    if (atual === null) {
      painel.append(
        el('h3', undefined, 'Todas as pistas resolvidas'),
        el(
          'p',
          undefined,
          'O quebra-cabeça está completo. Vá aos suspeitos e faça a sua acusação — escolha com cuidado: cada acusação errada custa 25 pontos.',
        ),
      );
      const btnDica = document.getElementById('botao-dica');
      if (btnDica instanceof HTMLButtonElement) btnDica.disabled = true;
      return;
    }
    const indice = caso.pistas.findIndex((p) => p.id === atual.id) + 1;
    const titulo = el('h3');
    titulo.append(
      document.createTextNode('Pista '),
      el('span', 'numero-pista', `${indice}/${caso.pistas.length}`),
      document.createTextNode(` — ${atual.titulo}`),
    );
    painel.append(
      titulo,
      el('p', undefined, atual.narrativa),
      el('p', 'pergunta', atual.pergunta),
      el('p', 'conceito', `Conceito: ${atual.conceito} · Vale ${atual.pontos} pontos${atual.decisiva ? ' · PISTA DECISIVA' : ''}`),
    );
    const btnDica = document.getElementById('botao-dica');
    if (btnDica instanceof HTMLButtonElement) btnDica.disabled = false;
  }

  private atualizarSuspeitos(): void {
    const caso = this.caso;
    const estado = this.estado;
    const painel = document.getElementById('painel-suspeitos');
    if (caso === null || estado === null || painel === null) return;
    painel.replaceChildren();
    painel.append(el('h3', undefined, 'Suspeitos — depoimentos'));
    const liberada = pistaDecisivaResolvida(caso, estado);
    if (!liberada) {
      painel.append(
        el(
          'p',
          undefined,
          'A acusação só abre depois da pista decisiva. Leia os depoimentos enquanto investiga — um deles está mentindo.',
        ),
      );
    }
    for (const suspeito of caso.suspeitos) {
      const errado = estado.acusacoesErradas.includes(suspeito.id);
      const caixa = el('div', `suspeito${errado ? ' acusado-errado' : ''}`);
      caixa.append(
        el('div', 'suspeito-nome', suspeito.nome),
        el('div', 'suspeito-papel', suspeito.papel),
        el('p', undefined, suspeito.descricao),
      );
      if (errado) {
        caixa.append(el('p', undefined, '✗ Já acusado — as provas não fecharam contra esta pessoa.'));
      } else if (liberada && !estado.concluido) {
        const btn = el('button', 'botao-acusar', 'Acusar esta pessoa');
        btn.type = 'button';
        btn.addEventListener('click', () => this.acusarSuspeito(suspeito.id));
        caixa.append(btn);
      }
      painel.append(caixa);
    }
  }

  private atualizarResultados(): void {
    const painel = document.getElementById('resultados');
    if (painel === null) return;
    painel.replaceChildren();
    painel.append(el('h3', undefined, 'Resultado da consulta'));
    const resultado = this.resultadoAtual;
    if (resultado === null) {
      painel.append(
        el('p', 'sem-resultado', 'Nenhuma consulta executada ainda. O resultado aparece aqui — e, se responder à pista atual, a pista é marcada como resolvida.'),
      );
      return;
    }
    if (resultado.columns.length === 0 || resultado.rows.length === 0) {
      painel.append(el('p', 'sem-resultado', 'A consulta não retornou nenhuma linha.'));
      return;
    }
    const tabela = el('table');
    const thead = el('thead');
    const linhaCab = el('tr');
    for (const coluna of resultado.columns) {
      linhaCab.append(el('th', undefined, coluna));
    }
    thead.append(linhaCab);
    const tbody = el('tbody');
    for (const linha of resultado.rows) {
      const tr = el('tr');
      for (const valor of linha) {
        tr.append(el('td', undefined, formatarValor(valor)));
      }
      tbody.append(tr);
    }
    tabela.append(thead, tbody);
    painel.append(tabela);
    painel.append(
      el(
        'p',
        'truncado',
        `${resultado.rows.length} linha(s) exibida(s)${resultado.truncated ? ' — resultado limitado a 100 linhas' : ''}.`,
      ),
    );
  }

  private mostrarFeedback(tipo: 'erro' | 'sucesso' | 'aviso', mensagem: string, solucao?: string): void {
    const caixa = document.getElementById('feedback');
    if (caixa === null) return;
    caixa.className = `feedback visivel ${tipo}`;
    caixa.replaceChildren();
    caixa.append(el('p', undefined, mensagem));
    if (solucao !== undefined) {
      const bloco = el('div', 'solucao-revelada');
      bloco.append(el('strong', undefined, 'Consulta de referência (agora revelada):'));
      bloco.append(el('code', undefined, solucao));
      caixa.append(bloco);
    }
  }

  private mostrarDica(): void {
    const caixa = document.getElementById('dica-caixa');
    if (caixa === null) return;
    const dica = this.dicaVisivel;
    if (dica === null) {
      caixa.style.display = 'none';
      caixa.replaceChildren();
      return;
    }
    caixa.style.display = 'block';
    caixa.replaceChildren();
    caixa.append(
      el('h4', undefined, `Dica ${dica.nivel} de 3 — custa pontos, use com juízo`),
      el('p', undefined, dica.texto),
    );
  }

  // ---------- ações do jogador ----------

  private executarConsulta(): void {
    const caso = this.caso;
    const estado = this.estado;
    const db = this.db;
    if (caso === null || estado === null || db === null) return;
    const sql = this.editorTexto.trim();
    const saida = runQuery(db, sql);
    if (!saida.ok) {
      this.resultadoAtual = null;
      this.atualizarResultados();
      this.mostrarFeedback('erro', saida.error);
      return;
    }
    this.resultadoAtual = saida.result;
    this.atualizarResultados();
    const atual = pistaAtual(caso, estado);
    if (atual === null) {
      this.mostrarFeedback('aviso', 'Consulta executada. Todas as pistas já foram resolvidas — faça a sua acusação.');
      return;
    }
    const verificacao = verificarPista(saida.result, atual);
    if (verificacao.ok) {
      this.estado = registrarResolucao(estado, atual.id);
      this.dicaVisivel = null;
      this.mostrarDica();
      this.atualizarPlacar();
      this.atualizarPistas();
      this.atualizarPistaAtual();
      this.atualizarSuspeitos();
      this.mostrarFeedback('sucesso', verificacao.mensagem, atual.solucao);
    } else {
      this.estado = registrarTentativaErrada(estado, atual.id);
      this.atualizarPlacar();
      this.mostrarFeedback('aviso', `${verificacao.mensagem} (Tentativa errada: −5 pontos nesta pista.)`);
    }
  }

  private executarAmostra(tabela: string): void {
    const db = this.db;
    if (db === null) return;
    const saida = runQuery(db, `SELECT * FROM "${tabela}" LIMIT 10;`);
    if (!saida.ok) {
      this.mostrarFeedback('erro', saida.error);
      return;
    }
    this.resultadoAtual = saida.result;
    this.atualizarResultados();
    const resultados = document.getElementById('resultados');
    if (resultados !== null) {
      resultados.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  private pedirDica(): void {
    const caso = this.caso;
    const estado = this.estado;
    if (caso === null || estado === null) return;
    const atual = pistaAtual(caso, estado);
    if (atual === null) return;
    const { estado: novoEstado, dica, nivel } = usarDica(estado, atual);
    this.estado = novoEstado;
    if (dica === null) {
      this.mostrarFeedback('aviso', 'Você já usou as 3 dicas desta pista. A consulta de referência só aparece quando a pista for resolvida.');
      return;
    }
    this.dicaVisivel = { pistaId: atual.id, nivel, texto: dica };
    this.mostrarDica();
    this.atualizarPlacar();
  }

  private acusarSuspeito(suspeitoId: string): void {
    const caso = this.caso;
    const estado = this.estado;
    if (caso === null || estado === null) return;
    const resultado = acusar(caso, estado, suspeitoId);
    this.estado = resultado.estado;
    if (resultado.resultado === 'correta') {
      const pontos = calcularPontos(caso, resultado.estado);
      const recordes = salvarRecorde(
        typeof localStorage !== 'undefined' ? localStorage : null,
        caso.id,
        pontos,
      );
      this.novoRecorde = (recordes[caso.id] ?? 0) === pontos && pontos > 0;
      this.renderRelatorio();
    } else {
      this.atualizarPlacar();
      this.atualizarSuspeitos();
      this.mostrarFeedback(
        resultado.resultado === 'bloqueada' ? 'aviso' : 'erro',
        `${resultado.mensagem} (Acusação errada: −25 pontos.)`,
      );
    }
  }

  // ---------- relatório final ----------

  private renderRelatorio(): void {
    const caso = this.caso;
    const estado = this.estado;
    if (caso === null || estado === null) return;
    const relatorio = gerarRelatorio(caso, estado);
    if (relatorio === null) return;

    this.limpar();
    const conteudo = this.montarPagina(false);

    const caixa = el('article', 'relatorio');
    caixa.append(
      el('div', 'carimbo', 'Caso resolvido'),
      el('h2', undefined, `Veredito — ${caso.titulo}`),
      el('p', 'resolucao', relatorio.resolucao),
    );
    const prova = el('p', 'prova');
    prova.append(
      document.createTextNode('A prova que condena: '),
      el('strong', undefined, relatorio.prova),
    );
    caixa.append(prova);

    const lista = el('dl');
    const linhas: Array<[string, string]> = [
      ['Culpado', relatorio.culpadoNome],
      ['Pontos', `${relatorio.pontos} de ${relatorio.maximo}`],
      ['Pistas resolvidas', `${relatorio.pistasResolvidas}/${relatorio.totalPistas}`],
      ['Dicas usadas', String(relatorio.dicasUsadas)],
      ['Tentativas erradas', String(relatorio.tentativasErradas)],
      ['Acusações erradas', String(relatorio.acusacoesErradas)],
      ['Tempo de investigação', formatarTempo(relatorio.tempoMs)],
    ];
    for (const [termo, valor] of linhas) {
      lista.append(el('dt', undefined, termo), el('dd', undefined, valor));
    }
    caixa.append(lista);
    if (this.novoRecorde) {
      caixa.append(el('p', 'novo-recorde', '★ Novo recorde neste caso — salvo no seu navegador.'));
    }
    const acoes = el('div', 'acoes');
    const proximo = CASOS.find((c) => c.numero === caso.numero + 1);
    if (proximo !== undefined) {
      const btnProximo = el('button', 'botao', `Próximo caso: ${proximo.titulo}`);
      btnProximo.type = 'button';
      btnProximo.addEventListener('click', () => {
        void this.abrirCaso(proximo);
      });
      acoes.append(btnProximo);
    }
    const btnRejogar = el('button', 'botao dourado', 'Investigar este caso de novo');
    btnRejogar.type = 'button';
    btnRejogar.addEventListener('click', () => {
      void this.abrirCaso(caso);
    });
    const btnInicio = el('button', 'botao secundario', 'Voltar aos arquivos');
    btnInicio.type = 'button';
    btnInicio.addEventListener('click', () => {
      this.fecharCaso();
      this.renderInicio();
    });
    acoes.append(btnRejogar, btnInicio);
    caixa.append(acoes);
    conteudo.append(caixa);
  }
}

