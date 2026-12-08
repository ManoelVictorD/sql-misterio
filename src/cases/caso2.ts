/**
 * CASO 2 — "O roubo na feira" (intermediário).
 *
 * Ficção: feira livre do bairro Santa Tereza, Belo Horizonte. Na madrugada
 * de 22/11/2026 a barraca de queijos da Dona Lourdes foi arrombada e
 * R$ 4.800 em mercadoria sumiram. De madrugada, a barraca de verduras do
 * Zé vendeu R$ 4.800 em "queijos" — produto que ele não vende. Culpa do Zé.
 *
 * Conceitos: WHERE com intervalo, GROUP BY, SUM, HAVING, JOIN, DISTINCT, LIKE.
 */
import type { Caso } from './types';

export const caso2: Caso = {
  id: 'roubo-na-feira',
  numero: 2,
  titulo: 'O roubo na feira',
  subtitulo: 'Queijos somem de madrugada — e alguém vende queijo onde não devia.',
  dificuldade: 2,
  dificuldadeRotulo: 'Intermediário',
  local: 'Feira livre de Santa Tereza — Belo Horizonte/MG',
  briefing:
    'Madrugada de sábado para domingo, 22 de novembro de 2026. A barraca de ' +
    'queijos da Dona Lourdes foi arrombada: R$ 4.800 em mercadoria sumiram. ' +
    'Um vizinho viu um homem de boné empurrando um carrinho com caixas às ' +
    '3h40. O registro de movimentações da feira guarda cada venda — inclusive ' +
    'as de madrugada. Siga o dinheiro.',
  conceitos: ['GROUP BY', 'SUM', 'HAVING', 'JOIN', 'DISTINCT', 'LIKE'],
  tempoEstimado: '20–30 min',
  ddl: [
    'CREATE TABLE barracas (',
    '  id INTEGER PRIMARY KEY,',
    '  nome TEXT NOT NULL,',
    '  produto TEXT NOT NULL,',
    '  dono TEXT NOT NULL',
    ');',
    'CREATE TABLE vendedores (',
    '  id INTEGER PRIMARY KEY,',
    '  nome TEXT NOT NULL,',
    '  barraca_id INTEGER NOT NULL,',
    '  turno TEXT NOT NULL',
    ');',
    'CREATE TABLE movimentacoes (',
    '  id INTEGER PRIMARY KEY,',
    '  barraca_id INTEGER NOT NULL,',
    '  tipo TEXT NOT NULL,',
    '  valor REAL NOT NULL,',
    '  data_hora TEXT NOT NULL,',
    '  observacao TEXT NOT NULL',
    ');',
    'CREATE TABLE cameras (',
    '  id INTEGER PRIMARY KEY,',
    '  local TEXT NOT NULL,',
    '  data_hora TEXT NOT NULL,',
    '  descricao TEXT NOT NULL',
    ');',
  ].join('\n'),
  seed: [
    "INSERT INTO barracas VALUES (1, 'Queijos da Lourdes', 'Queijos', 'Lourdes Aparecida');",
    "INSERT INTO barracas VALUES (2, 'Verduras do Zé', 'Verduras', 'José Antônio Silva');",
    "INSERT INTO barracas VALUES (3, 'Pastelaria do Tonho', 'Pastéis', 'Antônio Carlos');",
    "INSERT INTO barracas VALUES (4, 'Flores da Ana', 'Flores', 'Ana Beatriz');",
    "INSERT INTO barracas VALUES (5, 'Doces da Cida', 'Doces', 'Cida Ferreira');",
    "INSERT INTO vendedores VALUES (1, 'Lourdes Aparecida', 1, 'manhã');",
    "INSERT INTO vendedores VALUES (2, 'José Antônio Silva', 2, 'manhã');",
    "INSERT INTO vendedores VALUES (3, 'Antônio Carlos', 3, 'manhã');",
    "INSERT INTO vendedores VALUES (4, 'Ana Beatriz', 4, 'manhã');",
    "INSERT INTO vendedores VALUES (5, 'Cida Ferreira', 5, 'manhã');",
    "INSERT INTO vendedores VALUES (6, 'Marcos Silva', 3, 'noite');",
    "INSERT INTO vendedores VALUES (7, 'Júlio Santos', 1, 'noite');",
    "INSERT INTO movimentacoes VALUES (1, 1, 'venda', 850.0, '2026-11-21 08:10', 'queijos — manhã');",
    "INSERT INTO movimentacoes VALUES (2, 1, 'venda', 620.0, '2026-11-21 09:30', 'queijos — manhã');",
    "INSERT INTO movimentacoes VALUES (3, 2, 'venda', 410.0, '2026-11-21 08:45', 'verduras');",
    "INSERT INTO movimentacoes VALUES (4, 3, 'venda', 930.0, '2026-11-21 10:15', 'pastéis');",
    "INSERT INTO movimentacoes VALUES (5, 4, 'venda', 260.0, '2026-11-21 09:00', 'flores');",
    "INSERT INTO movimentacoes VALUES (6, 5, 'venda', 380.0, '2026-11-21 11:20', 'doces');",
    "INSERT INTO movimentacoes VALUES (7, 1, 'venda', 540.0, '2026-11-21 12:40', 'queijos — almoço');",
    "INSERT INTO movimentacoes VALUES (8, 2, 'venda', 295.0, '2026-11-21 13:05', 'verduras');",
    "INSERT INTO movimentacoes VALUES (9, 3, 'venda', 610.0, '2026-11-21 14:00', 'pastéis');",
    "INSERT INTO movimentacoes VALUES (10, 4, 'venda', 180.0, '2026-11-21 15:30', 'flores');",
    "INSERT INTO movimentacoes VALUES (11, 2, 'venda', 4800.0, '2026-11-22 04:50', 'queijos diversos — pagamento em dinheiro');",
    "INSERT INTO movimentacoes VALUES (12, 3, 'venda', 120.0, '2026-11-22 01:20', 'pastéis — entrega');",
    "INSERT INTO movimentacoes VALUES (13, 5, 'venda', 45.0, '2026-11-22 02:00', 'doces — encomenda');",
    "INSERT INTO movimentacoes VALUES (14, 2, 'venda', 30.0, '2026-11-22 05:30', 'verduras — feirante vizinho');",
    "INSERT INTO cameras VALUES (1, 'Entrada da feira', '2026-11-22 03:40', 'Homem de boné empurrando um carrinho com caixas em direção à barraca de verduras');",
    "INSERT INTO cameras VALUES (2, 'Corredor central', '2026-11-22 04:55', 'O mesmo homem sai com o carrinho vazio');",
    "INSERT INTO cameras VALUES (3, 'Estacionamento', '2026-11-21 18:20', 'Caminhão de entrega descarrega caixas de queijo na barraca 1');",
    "INSERT INTO cameras VALUES (4, 'Entrada da feira', '2026-11-21 07:05', 'Feirantes chegam e abrem as barracas');",
  ].join('\n'),
  tabelas: [
    {
      nome: 'barracas',
      descricao: 'As barracas da feira, o que vendem e quem é o dono.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador da barraca' },
        { nome: 'nome', tipo: 'TEXT', descricao: 'Nome da barraca' },
        { nome: 'produto', tipo: 'TEXT', descricao: 'O que a barraca vende normalmente' },
        { nome: 'dono', tipo: 'TEXT', descricao: 'Nome do dono' },
      ],
    },
    {
      nome: 'vendedores',
      descricao: 'Quem trabalha em cada barraca e em qual turno.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador do vendedor' },
        { nome: 'nome', tipo: 'TEXT', descricao: 'Nome completo' },
        { nome: 'barraca_id', tipo: 'INTEGER', descricao: 'Barraca onde trabalha' },
        { nome: 'turno', tipo: 'TEXT', descricao: "'manhã' ou 'noite'" },
      ],
    },
    {
      nome: 'movimentacoes',
      descricao: 'Cada venda registrada na feira, com valor, hora e observação.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador da movimentação' },
        { nome: 'barraca_id', tipo: 'INTEGER', descricao: 'Barraca da venda' },
        { nome: 'tipo', tipo: 'TEXT', descricao: 'Tipo da movimentação (sempre "venda" aqui)' },
        { nome: 'valor', tipo: 'REAL', descricao: 'Valor em reais' },
        { nome: 'data_hora', tipo: 'TEXT', descricao: "Data e hora no formato 'AAAA-MM-DD HH:MM'" },
        { nome: 'observacao', tipo: 'TEXT', descricao: 'Detalhe livre da venda' },
      ],
    },
    {
      nome: 'cameras',
      descricao: 'O que as câmeras da feira registraram.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador do registro' },
        { nome: 'local', tipo: 'TEXT', descricao: 'Onde a câmera fica' },
        { nome: 'data_hora', tipo: 'TEXT', descricao: "Data e hora no formato 'AAAA-MM-DD HH:MM'" },
        { nome: 'descricao', tipo: 'TEXT', descricao: 'O que a câmera viu' },
      ],
    },
  ],
  pistas: [
    {
      id: 'c2p1',
      titulo: 'O que se moveu de madrugada?',
      narrativa:
        'A feira funciona de dia. Qualquer movimentação entre 00h e 06h de ' +
        '22/11 é suspeita por definição. Comece por aí.',
      pergunta:
        'Liste as movimentações entre 00:00 e 06:00 de 22/11/2026: barraca_id, valor e data_hora.',
      conceito: 'WHERE com intervalo',
      colunasEsperadas: [
        { nome: 'barraca_id', valores: [2, 3, 5, 2] },
        { nome: 'valor', valores: [4800, 120, 45, 30] },
        {
          nome: 'data_hora',
          valores: [
            '2026-11-22 04:50',
            '2026-11-22 01:20',
            '2026-11-22 02:00',
            '2026-11-22 05:30',
          ],
        },
      ],
      solucao:
        "SELECT barraca_id, valor, data_hora FROM movimentacoes WHERE data_hora >= '2026-11-22 00:00' AND data_hora < '2026-11-22 06:00';",
      dicas: [
        'As datas estão em texto no formato AAAA-MM-DD HH:MM — dá para comparar com >= e <.',
        "WHERE data_hora >= '2026-11-22 00:00' AND data_hora < '2026-11-22 06:00'.",
        "SELECT barraca_id, valor, data_hora FROM movimentacoes WHERE data_hora >= '2026-11-22 00:00' AND data_hora < '2026-11-22 06:00';",
      ],
      decisiva: false,
      pontos: 100,
    },
    {
      id: 'c2p2',
      titulo: 'Quem faturou de madrugada?',
      narrativa:
        'Quatro vendas de madrugada. Uma delas é de R$ 4.800 — exatamente o ' +
        'valor do prejuízo da Dona Lourdes. Some os valores por barraca e ' +
        'veja onde o dinheiro foi parar.',
      pergunta:
        'Quanto cada barraca faturou de madrugada (00h–06h de 22/11)? Traga barraca_id e o total somado.',
      conceito: 'GROUP BY + SUM',
      colunasEsperadas: [
        { nome: 'barraca_id', valores: [2, 3, 5] },
        { nome: 'total', aceita: ['total', 'sum(valor)', 'sum'], valores: [4830, 120, 45] },
      ],
      solucao:
        "SELECT barraca_id, SUM(valor) AS total FROM movimentacoes WHERE data_hora >= '2026-11-22 00:00' AND data_hora < '2026-11-22 06:00' GROUP BY barraca_id;",
      dicas: [
        'SUM(valor) soma os valores; GROUP BY barraca_id agrupa por barraca.',
        'Dê um nome à soma com AS total — fica mais fácil de ler.',
        "SELECT barraca_id, SUM(valor) AS total FROM movimentacoes WHERE data_hora >= '2026-11-22 00:00' AND data_hora < '2026-11-22 06:00' GROUP BY barraca_id;",
      ],
      decisiva: false,
      pontos: 100,
    },
    {
      id: 'c2p3',
      titulo: 'Quem são os donos?',
      narrativa:
        'A barraca 2 faturou R$ 4.830 de madrugada. Mas número de barraca não ' +
        'é nome de gente. Descubra quem são os donos das barracas que ' +
        'venderam naquela madrugada.',
      pergunta:
        'Quem são os donos das barracas que venderam de madrugada (00h–06h de 22/11)? Traga o dono, sem repetir.',
      conceito: 'JOIN + DISTINCT',
      colunasEsperadas: [
        { nome: 'dono', valores: ['José Antônio Silva', 'Antônio Carlos', 'Cida Ferreira'] },
      ],
      solucao:
        "SELECT DISTINCT b.dono FROM movimentacoes m JOIN barracas b ON b.id = m.barraca_id WHERE m.data_hora >= '2026-11-22 00:00' AND m.data_hora < '2026-11-22 06:00';",
      dicas: [
        'Cruze "movimentacoes" com "barracas" pelo barraca_id.',
        'Use DISTINCT para não repetir o mesmo dono (a barraca 2 vendeu duas vezes).',
        "SELECT DISTINCT b.dono FROM movimentacoes m JOIN barracas b ON b.id = m.barraca_id WHERE m.data_hora >= '2026-11-22 00:00' AND m.data_hora < '2026-11-22 06:00';",
      ],
      decisiva: false,
      pontos: 100,
    },
    {
      id: 'c2p4',
      titulo: 'Queijo na barraca errada',
      narrativa:
        'R$ 4.800 em queijo sumiu da barraca da Lourdes. Agora olhe com ' +
        'atenção: alguma barraca vendeu QUEIJO de madrugada? Procure a ' +
        'palavra "queijo" nas observações das vendas da madrugada.',
      pergunta:
        'Qual barraca vendeu queijo de madrugada (22/11) e o que ela vende normalmente? Traga o nome da barraca e o produto.',
      conceito: 'LIKE',
      colunasEsperadas: [
        { nome: 'nome', valores: ['Verduras do Zé'] },
        { nome: 'produto', valores: ['Verduras'] },
      ],
      solucao:
        "SELECT b.nome, b.produto FROM movimentacoes m JOIN barracas b ON b.id = m.barraca_id WHERE m.observacao LIKE '%queijo%' AND m.data_hora LIKE '2026-11-22%';",
      dicas: [
        "LIKE '%queijo%' encontra a palavra 'queijo' em qualquer parte da observação.",
        'Cruze com "barracas" para trazer o nome e o produto da barraca.',
        "SELECT b.nome, b.produto FROM movimentacoes m JOIN barracas b ON b.id = m.barraca_id WHERE m.observacao LIKE '%queijo%' AND m.data_hora LIKE '2026-11-22%';",
      ],
      decisiva: true,
      pontos: 100,
    },
  ],
  suspeitos: [
    { id: 's1', nome: 'Lourdes Aparecida', papel: 'Dona da barraca de queijos', descricao: 'A vítima. Estava em casa na madrugada; a barraca dela foi arrombada.' },
    { id: 's2', nome: 'José Antônio Silva', papel: 'Dono da barraca de verduras', descricao: 'O "Zé". A barraca dele vendeu R$ 4.800 em queijo às 04:50 — ele não vende queijo.' },
    { id: 's3', nome: 'Antônio Carlos', papel: 'Dono da pastelaria', descricao: 'O "Tonho". Vendeu pastéis à 01:20, uma entrega encomendada.' },
    { id: 's4', nome: 'Ana Beatriz', papel: 'Dona da barraca de flores', descricao: 'Não teve nenhuma movimentação de madrugada.' },
    { id: 's5', nome: 'Cida Ferreira', papel: 'Dona da barraca de doces', descricao: 'Vendeu R$ 45 em doces às 02:00, uma encomenda.' },
    { id: 's6', nome: 'Marcos Silva', papel: 'Ajudante da pastelaria (turno noite)', descricao: 'Trabalha à noite na pastelaria do Tonho. Estava de folga no domingo.' },
  ],
  culpadoId: 's2',
  resolucao:
    'José Antônio Silva, o Zé da barraca de verduras, arrombou a barraca da ' +
    'Lourdes de madrugada e levou os queijos no carrinho — a câmera da entrada ' +
    'o flagrou às 03:40, de boné, empurrando o carrinho cheio em direção à ' +
    'própria barraca. Às 04:50 ele "vendeu" R$ 4.800 em queijos na barraca de ' +
    'verduras, em dinheiro, e saiu com o carrinho vazio às 04:55. O Zé não ' +
    'vende queijo — vendeu o queijo roubado. A Dona Lourdes recuperou parte ' +
    'da mercadoria na casa dele no dia seguinte.',
  prova:
    'A barraca de verduras de José Antônio Silva, o Zé, vendeu R$ 4.800 em "queijos" às 04:50 de 22/11 — exatamente o valor roubado — e a câmera o flagrou com o carrinho às 03:40.',
};
