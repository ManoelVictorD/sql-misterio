/**
 * CASO 3 — "O golpe no condomínio" (avançado).
 *
 * Ficção: Edifício Vista Alegre, Belo Horizonte. Três moradores pagaram
 * boletos de R$ 1.850 (o dobro da taxa de R$ 950) para uma conta que não
 * é a do condomínio. Os boletos falsos foram emitidos por "S. Ramos" —
 * Sérgio Ramos, ex-funcionário da administradora, que esteve na portaria
 * 4 vezes na semana dos boletos. Culpa do Sérgio.
 *
 * Conceitos: <> (diferente), JOIN duplo, GROUP BY + HAVING + COUNT, subconsulta.
 */
import type { Caso } from './types';

export const caso3: Caso = {
  id: 'golpe-no-condominio',
  numero: 3,
  titulo: 'O golpe no condomínio',
  subtitulo: 'Boletos falsos, conta estranha — e alguém por dentro do sistema.',
  dificuldade: 3,
  dificuldadeRotulo: 'Avançado',
  local: 'Edifício Vista Alegre — Belo Horizonte/MG',
  briefing:
    'Dezembro de 2026. Três moradores do Edifício Vista Alegre pagaram o ' +
    'boleto do condomínio — R$ 1.850, o dobro da taxa normal de R$ 950 — ' +
    'para uma conta que NÃO é a do condomínio. O síndico jura que não mudou ' +
    'nada. Os boletos, os pagamentos e o registro da portaria contam a ' +
    'história completa. Encontre quem emitiu os boletos falsos.',
  conceitos: ['<>', 'JOIN duplo', 'GROUP BY', 'HAVING', 'COUNT', 'Subconsulta'],
  tempoEstimado: '25–35 min',
  ddl: [
    'CREATE TABLE moradores (',
    '  id INTEGER PRIMARY KEY,',
    '  nome TEXT NOT NULL,',
    '  apartamento TEXT NOT NULL,',
    '  bloco TEXT NOT NULL',
    ');',
    'CREATE TABLE boletos (',
    '  id INTEGER PRIMARY KEY,',
    '  morador_id INTEGER NOT NULL,',
    '  valor REAL NOT NULL,',
    '  vencimento TEXT NOT NULL,',
    '  codigo_barras TEXT NOT NULL,',
    '  conta_destino TEXT NOT NULL,',
    '  status TEXT NOT NULL,',
    '  emitido_por TEXT NOT NULL',
    ');',
    'CREATE TABLE pagamentos (',
    '  id INTEGER PRIMARY KEY,',
    '  boleto_id INTEGER NOT NULL,',
    '  valor_pago REAL NOT NULL,',
    '  data_pagamento TEXT NOT NULL,',
    '  conta_destino TEXT NOT NULL',
    ');',
    'CREATE TABLE acessos_portaria (',
    '  id INTEGER PRIMARY KEY,',
    '  pessoa TEXT NOT NULL,',
    '  data_hora TEXT NOT NULL,',
    '  motivo TEXT NOT NULL',
    ');',
  ].join('\n'),
  seed: [
    "INSERT INTO moradores VALUES (1, 'Ana Beatriz', '101', 'A');",
    "INSERT INTO moradores VALUES (2, 'Carlos Mendes', '205', 'A');",
    "INSERT INTO moradores VALUES (3, 'Fernanda Lopes', '302', 'B');",
    "INSERT INTO moradores VALUES (4, 'Roberto Almeida', '501', 'B');",
    "INSERT INTO moradores VALUES (5, 'Juliana Castro', '108', 'A');",
    "INSERT INTO moradores VALUES (6, 'Paulo Henrique', '210', 'A');",
    "INSERT INTO moradores VALUES (7, 'Mariana Souza', '405', 'B');",
    "INSERT INTO moradores VALUES (8, 'Lucas Ferreira', '312', 'B');",
    "INSERT INTO boletos VALUES (1, 1, 1850.0, '2026-12-05', '00190.00009 01234.567890 12345.678901 1 23450000185000', '033-98765-4', 'pago', 'S. Ramos');",
    "INSERT INTO boletos VALUES (2, 2, 1850.0, '2026-12-05', '00190.00009 01234.567891 12345.678901 1 23450000185000', '033-98765-4', 'pago', 'S. Ramos');",
    "INSERT INTO boletos VALUES (3, 3, 1850.0, '2026-12-05', '00190.00009 01234.567892 12345.678901 1 23450000185000', '033-98765-4', 'pago', 'S. Ramos');",
    "INSERT INTO boletos VALUES (4, 4, 950.0, '2026-12-10', '00190.00009 01234.567893 12345.678901 1 23450000095000', '001-12345-6', 'pago', 'sistema');",
    "INSERT INTO boletos VALUES (5, 5, 950.0, '2026-12-10', '00190.00009 01234.567894 12345.678901 1 23450000095000', '001-12345-6', 'pendente', 'sistema');",
    "INSERT INTO boletos VALUES (6, 6, 950.0, '2026-12-10', '00190.00009 01234.567895 12345.678901 1 23450000095000', '001-12345-6', 'pago', 'sistema');",
    "INSERT INTO boletos VALUES (7, 7, 950.0, '2026-12-10', '00190.00009 01234.567896 12345.678901 1 23450000095000', '001-12345-6', 'pendente', 'sistema');",
    "INSERT INTO boletos VALUES (8, 8, 950.0, '2026-12-10', '00190.00009 01234.567897 12345.678901 1 23450000095000', '001-12345-6', 'pago', 'sistema');",
    "INSERT INTO boletos VALUES (9, 1, 950.0, '2026-11-10', '00190.00009 01234.567898 12345.678901 1 23450000095000', '001-12345-6', 'pago', 'sistema');",
    "INSERT INTO boletos VALUES (10, 4, 1200.0, '2026-12-10', '00190.00009 01234.567899 12345.678901 1 23450000120000', '001-12345-6', 'pago', 'sistema');",
    "INSERT INTO boletos VALUES (11, 2, 950.0, '2026-11-10', '00190.00009 01234.567900 12345.678901 1 23450000095000', '001-12345-6', 'pago', 'sistema');",
    "INSERT INTO boletos VALUES (12, 3, 950.0, '2026-11-10', '00190.00009 01234.567901 12345.678901 1 23450000095000', '001-12345-6', 'pago', 'sistema');",
    "INSERT INTO pagamentos VALUES (1, 1, 1850.0, '2026-12-03', '033-98765-4');",
    "INSERT INTO pagamentos VALUES (2, 2, 1850.0, '2026-12-03', '033-98765-4');",
    "INSERT INTO pagamentos VALUES (3, 3, 1850.0, '2026-12-04', '033-98765-4');",
    "INSERT INTO pagamentos VALUES (4, 4, 950.0, '2026-12-08', '001-12345-6');",
    "INSERT INTO pagamentos VALUES (5, 6, 950.0, '2026-12-09', '001-12345-6');",
    "INSERT INTO pagamentos VALUES (6, 8, 950.0, '2026-12-09', '001-12345-6');",
    "INSERT INTO pagamentos VALUES (7, 10, 1200.0, '2026-12-08', '001-12345-6');",
    "INSERT INTO acessos_portaria VALUES (1, 'Sérgio Ramos', '2026-11-28 09:15', 'Entrega de documentos na administradora');",
    "INSERT INTO acessos_portaria VALUES (2, 'Sérgio Ramos', '2026-11-30 14:40', 'Retirada de correspondência');",
    "INSERT INTO acessos_portaria VALUES (3, 'Sérgio Ramos', '2026-12-02 10:05', 'Visita ao síndico');",
    "INSERT INTO acessos_portaria VALUES (4, 'João Pedro', '2026-12-01 07:00', 'Início do turno — porteiro');",
    "INSERT INTO acessos_portaria VALUES (5, 'Entregador Mercado Livre', '2026-12-02 11:30', 'Entrega — ap 205');",
    "INSERT INTO acessos_portaria VALUES (6, 'Patrícia Melo', '2026-11-27 16:20', 'Reunião com o síndico — administradora');",
    "INSERT INTO acessos_portaria VALUES (7, 'Técnico de internet', '2026-12-03 09:00', 'Instalação — ap 108');",
    "INSERT INTO acessos_portaria VALUES (8, 'Sérgio Ramos', '2026-12-04 08:50', 'Entrega de boletos impressos');",
  ].join('\n'),
  tabelas: [
    {
      nome: 'moradores',
      descricao: 'Quem mora no Edifício Vista Alegre.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador do morador' },
        { nome: 'nome', tipo: 'TEXT', descricao: 'Nome completo' },
        { nome: 'apartamento', tipo: 'TEXT', descricao: 'Número do apartamento' },
        { nome: 'bloco', tipo: 'TEXT', descricao: 'Bloco (A ou B)' },
      ],
    },
    {
      nome: 'boletos',
      descricao: 'Os boletos emitidos, com valor, conta de destino e quem emitiu.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador do boleto' },
        { nome: 'morador_id', tipo: 'INTEGER', descricao: 'Morador cobrado' },
        { nome: 'valor', tipo: 'REAL', descricao: 'Valor do boleto em reais (a taxa normal é 950)' },
        { nome: 'vencimento', tipo: 'TEXT', descricao: "Data de vencimento 'AAAA-MM-DD'" },
        { nome: 'codigo_barras', tipo: 'TEXT', descricao: 'Código de barras do boleto' },
        { nome: 'conta_destino', tipo: 'TEXT', descricao: 'Conta que recebe o pagamento — a oficial é 001-12345-6' },
        { nome: 'status', tipo: 'TEXT', descricao: "'pago' ou 'pendente'" },
        { nome: 'emitido_por', tipo: 'TEXT', descricao: "Quem emitiu: 'sistema' ou o nome de quem emitiu manualmente" },
      ],
    },
    {
      nome: 'pagamentos',
      descricao: 'Os pagamentos efetivamente feitos, e para qual conta.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador do pagamento' },
        { nome: 'boleto_id', tipo: 'INTEGER', descricao: 'Boleto pago' },
        { nome: 'valor_pago', tipo: 'REAL', descricao: 'Valor pago em reais' },
        { nome: 'data_pagamento', tipo: 'TEXT', descricao: "Data do pagamento 'AAAA-MM-DD'" },
        { nome: 'conta_destino', tipo: 'TEXT', descricao: 'Conta que recebeu o dinheiro' },
      ],
    },
    {
      nome: 'acessos_portaria',
      descricao: 'Quem entrou no condomínio e por quê.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador do acesso' },
        { nome: 'pessoa', tipo: 'TEXT', descricao: 'Nome de quem entrou' },
        { nome: 'data_hora', tipo: 'TEXT', descricao: "Data e hora no formato 'AAAA-MM-DD HH:MM'" },
        { nome: 'motivo', tipo: 'TEXT', descricao: 'Motivo declarado na portaria' },
      ],
    },
  ],
  pistas: [
    {
      id: 'c3p1',
      titulo: 'Boletos fora do padrão',
      narrativa:
        'A taxa normal do condomínio é R$ 950. Três moradores pagaram R$ 1.850. ' +
        'E há um boleto de R$ 1.200 que pode ser só uma multa — ou não. ' +
        'Liste tudo que foge do padrão.',
      pergunta:
        'Liste os boletos com valor diferente de R$ 950: morador_id e valor.',
      conceito: '<> (diferente de)',
      colunasEsperadas: [
        { nome: 'morador_id', valores: [1, 2, 3, 4] },
        { nome: 'valor', valores: [1850, 1850, 1850, 1200] },
      ],
      solucao: 'SELECT morador_id, valor FROM boletos WHERE valor <> 950;',
      dicas: [
        'O operador "diferente de" em SQL é <> (também aceito: !=).',
        'Filtre com WHERE valor <> 950.',
        'SELECT morador_id, valor FROM boletos WHERE valor <> 950;',
      ],
      decisiva: false,
      pontos: 100,
    },
    {
      id: 'c3p2',
      titulo: 'Para onde foi o dinheiro?',
      narrativa:
        'Quatro boletos fora do padrão. Mas pagar boleto é uma coisa — o ' +
        'dinheiro cair na conta certa é outra. A conta oficial do condomínio ' +
        'é 001-12345-6. Confira para onde foram os pagamentos.',
      pergunta:
        'Quais moradores pagaram boletos para uma conta diferente da oficial (001-12345-6)? Traga o nome, sem repetir.',
      conceito: 'JOIN duplo',
      colunasEsperadas: [
        { nome: 'nome', valores: ['Ana Beatriz', 'Carlos Mendes', 'Fernanda Lopes'] },
      ],
      solucao:
        "SELECT DISTINCT m.nome FROM pagamentos p JOIN boletos b ON b.id = p.boleto_id JOIN moradores m ON m.id = b.morador_id WHERE p.conta_destino <> '001-12345-6';",
      dicas: [
        'Você precisa de 3 tabelas: pagamentos → boletos → moradores.',
        'Ligue pagamentos a boletos pelo boleto_id, e boletos a moradores pelo morador_id.',
        "SELECT DISTINCT m.nome FROM pagamentos p JOIN boletos b ON b.id = p.boleto_id JOIN moradores m ON m.id = b.morador_id WHERE p.conta_destino <> '001-12345-6';",
      ],
      decisiva: false,
      pontos: 100,
    },
    {
      id: 'c3p3',
      titulo: 'Quem emitiu os boletos?',
      narrativa:
        'Três moradores pagaram R$ 1.850 para a conta 033-98765-4. Agora a ' +
        'pergunta é: quem EMITIU esses boletos? Agrupe os boletos por ' +
        'emitente e conta de destino, e mostre só os grupos com mais de um boleto.',
      pergunta:
        'Agrupe os boletos por emitido_por e conta_destino, mostrando a quantidade de cada grupo — só os grupos com mais de 1 boleto.',
      conceito: 'GROUP BY + HAVING + COUNT',
      colunasEsperadas: [
        { nome: 'emitido_por', valores: ['S. Ramos', 'sistema'] },
        { nome: 'conta_destino', valores: ['033-98765-4', '001-12345-6'] },
        { nome: 'quantidade', aceita: ['quantidade', 'count(*)', 'count'], valores: [3, 9] },
      ],
      solucao:
        'SELECT emitido_por, conta_destino, COUNT(*) AS quantidade FROM boletos GROUP BY emitido_por, conta_destino HAVING COUNT(*) > 1;',
      dicas: [
        'COUNT(*) conta as linhas de cada grupo; HAVING filtra grupos (WHERE filtra linhas).',
        'Agrupe por emitido_por e conta_destino, e filtre com HAVING COUNT(*) > 1.',
        'SELECT emitido_por, conta_destino, COUNT(*) AS quantidade FROM boletos GROUP BY emitido_por, conta_destino HAVING COUNT(*) > 1;',
      ],
      decisiva: false,
      pontos: 100,
    },
    {
      id: 'c3p4',
      titulo: 'As vítimas do "S. Ramos"',
      narrativa:
        'O grupo suspeito é claro: "S. Ramos" emitiu 3 boletos para a conta ' +
        '033-98765-4. Falta fechar o círculo: quais moradores receberam ' +
        'boletos emitidos por ele? Use uma subconsulta — uma pergunta dentro ' +
        'da outra.',
      pergunta:
        'Quais moradores receberam boletos emitidos por "S. Ramos"? Use uma subconsulta (SELECT dentro do WHERE). Traga o nome.',
      conceito: 'Subconsulta (IN)',
      colunasEsperadas: [
        { nome: 'nome', valores: ['Ana Beatriz', 'Carlos Mendes', 'Fernanda Lopes'] },
      ],
      solucao:
        "SELECT nome FROM moradores WHERE id IN (SELECT morador_id FROM boletos WHERE emitido_por = 'S. Ramos');",
      dicas: [
        'A subconsulta devolve os morador_id dos boletos do S. Ramos; a consulta externa busca os nomes.',
        'WHERE id IN (SELECT morador_id FROM boletos WHERE emitido_por = \'S. Ramos\').',
        "SELECT nome FROM moradores WHERE id IN (SELECT morador_id FROM boletos WHERE emitido_por = 'S. Ramos');",
      ],
      decisiva: true,
      pontos: 100,
    },
  ],
  suspeitos: [
    { id: 's1', nome: 'Sérgio Ramos', papel: 'Ex-funcionário da administradora', descricao: 'Trabalhou na administradora do condomínio até outubro. Esteve na portaria 4 vezes na semana dos boletos falsos.' },
    { id: 's2', nome: 'Roberto Almeida', papel: 'Síndico', descricao: 'Síndico do prédio. Pagou um boleto de R$ 1.200 — taxa mais multa por atraso.' },
    { id: 's3', nome: 'Patrícia Melo', papel: 'Gerente da administradora', descricao: 'Gerente atual da administradora. Esteve no prédio em 27/11 para uma reunião com o síndico.' },
    { id: 's4', nome: 'João Pedro', papel: 'Porteiro', descricao: 'Porteiro do turno da manhã. Registra todos os acessos — inclusive os do Sérgio.' },
    { id: 's5', nome: 'Fernanda Lopes', papel: 'Moradora — ap 302, bloco B', descricao: 'Uma das três vítimas do boleto falso. Pagou R$ 1.850 em 04/12.' },
  ],
  culpadoId: 's1',
  resolucao:
    'Sérgio Ramos foi demitido da administradora em outubro de 2026 — mas ' +
    'manteve o acesso ao sistema de emissão de boletos. Na última semana de ' +
    'novembro, ele gerou 3 boletos de R$ 1.850 (o dobro da taxa) com a conta ' +
    'de destino 033-98765-4 — a conta dele — e os entregou impressos na ' +
    'portaria em 04/12, dizendo que eram "a segunda via corrigida". Ana ' +
    'Beatriz, Carlos Mendes e Fernanda Lopes pagaram: R$ 5.550 desviados. O ' +
    'registro da portaria mostra Sérgio no prédio 4 vezes naquela semana, ' +
    'e o sistema mostra "S. Ramos" como emitente dos 3 boletos falsos. O ' +
    'síndico trocou as senhas do sistema, a administradora ressarciu os ' +
    'moradores e o caso foi para a delegacia.',
  prova:
    '"S. Ramos" emitiu os 3 boletos de R$ 1.850 para a conta 033-98765-4 — e Sérgio Ramos esteve na portaria 4 vezes na semana dos boletos, inclusive entregando os boletos impressos em 04/12.',
};
