/**
 * CASO 1 — "O sumiço do crachá" (iniciante).
 *
 * Ficção: startup Vetor Labs, Belo Horizonte. Na noite de 20/11/2026 o
 * notebook do diretor financeiro sumiu da sala do Cofre, que só abre com
 * crachá. O crachá de Camila Rocha — de férias — foi usado às 21:47.
 * Quem pegou o crachá dela no guarda-volumes? Rafael Monteiro.
 *
 * Conceitos: SELECT, WHERE, LIKE, ORDER BY, LIMIT, JOIN.
 */
import type { Caso } from './types';

export const caso1: Caso = {
  id: 'sumico-do-cracha',
  numero: 1,
  titulo: 'O sumiço do crachá',
  subtitulo: 'Um notebook some da sala do Cofre. A porta só abre com crachá.',
  dificuldade: 1,
  dificuldadeRotulo: 'Iniciante',
  local: 'Startup Vetor Labs — Belo Horizonte/MG',
  briefing:
    'Sexta-feira, 20 de novembro de 2026. O diretor financeiro da Vetor Labs ' +
    'chegou às 8h e encontrou a sala do Cofre aberta — e o notebook dele, com a ' +
    'folha de pagamento do mês, sumiu. A porta só abre com crachá, e o registro ' +
    'de acessos guarda cada entrada e saída. Alguém entrou lá naquela noite. ' +
    'Descubra quem — com SQL.',
  conceitos: ['SELECT', 'WHERE', 'LIKE', 'ORDER BY', 'LIMIT', 'JOIN'],
  tempoEstimado: '15–20 min',
  ddl: [
    'CREATE TABLE funcionarios (',
    '  id INTEGER PRIMARY KEY,',
    '  nome TEXT NOT NULL,',
    '  cargo TEXT NOT NULL,',
    '  departamento TEXT NOT NULL,',
    '  de_ferias INTEGER NOT NULL DEFAULT 0',
    ');',
    'CREATE TABLE salas (',
    '  id INTEGER PRIMARY KEY,',
    '  nome TEXT NOT NULL,',
    '  nivel_acesso TEXT NOT NULL',
    ');',
    'CREATE TABLE acessos (',
    '  id INTEGER PRIMARY KEY,',
    '  funcionario_id INTEGER NOT NULL,',
    '  sala_id INTEGER NOT NULL,',
    '  data_hora TEXT NOT NULL,',
    '  tipo TEXT NOT NULL',
    ');',
  ].join('\n'),
  seed: [
    "INSERT INTO funcionarios VALUES (1, 'Marina Duarte', 'Diretora Financeira', 'Financeiro', 0);",
    "INSERT INTO funcionarios VALUES (2, 'Rafael Monteiro', 'Analista de Suporte', 'TI', 0);",
    "INSERT INTO funcionarios VALUES (3, 'Camila Rocha', 'Gerente de Projetos', 'Operações', 1);",
    "INSERT INTO funcionarios VALUES (4, 'Diego Almeida', 'Auxiliar Administrativo', 'Financeiro', 0);",
    "INSERT INTO funcionarios VALUES (5, 'Patrícia Nunes', 'Recepcionista', 'Administrativo', 0);",
    "INSERT INTO funcionarios VALUES (6, 'Bruno Carvalho', 'Desenvolvedor', 'TI', 0);",
    "INSERT INTO salas VALUES (1, 'Cofre', 'restrito');",
    "INSERT INTO salas VALUES (2, 'Escritório Geral', 'livre');",
    "INSERT INTO salas VALUES (3, 'Servidor', 'restrito');",
    "INSERT INTO salas VALUES (4, 'Sala de Reunião', 'livre');",
    "INSERT INTO salas VALUES (5, 'Guarda-volumes', 'restrito');",
    "INSERT INTO acessos VALUES (1, 1, 1, '2026-11-20 19:28', 'entrada');",
    "INSERT INTO acessos VALUES (2, 1, 1, '2026-11-20 19:40', 'saida');",
    "INSERT INTO acessos VALUES (3, 4, 1, '2026-11-20 19:30', 'entrada');",
    "INSERT INTO acessos VALUES (4, 4, 1, '2026-11-20 19:55', 'saida');",
    "INSERT INTO acessos VALUES (5, 2, 5, '2026-11-20 21:05', 'entrada');",
    "INSERT INTO acessos VALUES (6, 6, 3, '2026-11-20 21:12', 'entrada');",
    "INSERT INTO acessos VALUES (7, 3, 1, '2026-11-20 21:47', 'entrada');",
    "INSERT INTO acessos VALUES (8, 3, 1, '2026-11-20 22:03', 'saida');",
    "INSERT INTO acessos VALUES (9, 6, 3, '2026-11-20 21:40', 'saida');",
    "INSERT INTO acessos VALUES (10, 5, 4, '2026-11-20 18:15', 'entrada');",
    "INSERT INTO acessos VALUES (11, 2, 2, '2026-11-20 18:05', 'entrada');",
    "INSERT INTO acessos VALUES (12, 2, 2, '2026-11-20 18:50', 'saida');",
  ].join('\n'),
  tabelas: [
    {
      nome: 'funcionarios',
      descricao: 'Quem trabalha na Vetor Labs — e quem estava de férias.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador do funcionário' },
        { nome: 'nome', tipo: 'TEXT', descricao: 'Nome completo' },
        { nome: 'cargo', tipo: 'TEXT', descricao: 'Cargo na empresa' },
        { nome: 'departamento', tipo: 'TEXT', descricao: 'Departamento' },
        { nome: 'de_ferias', tipo: 'INTEGER', descricao: '1 = estava de férias em 20/11; 0 = trabalhando' },
      ],
    },
    {
      nome: 'salas',
      descricao: 'As salas do escritório e o nível de acesso de cada uma.',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador da sala' },
        { nome: 'nome', tipo: 'TEXT', descricao: 'Nome da sala' },
        { nome: 'nivel_acesso', tipo: 'TEXT', descricao: "'restrito' ou 'livre'" },
      ],
    },
    {
      nome: 'acessos',
      descricao: 'Registro de cada entrada e saída com crachá (data e hora).',
      colunas: [
        { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador do acesso' },
        { nome: 'funcionario_id', tipo: 'INTEGER', descricao: 'Dono do crachá usado (não necessariamente quem usou)' },
        { nome: 'sala_id', tipo: 'INTEGER', descricao: 'Sala acessada' },
        { nome: 'data_hora', tipo: 'TEXT', descricao: "Data e hora no formato 'AAAA-MM-DD HH:MM'" },
        { nome: 'tipo', tipo: 'TEXT', descricao: "'entrada' ou 'saida'" },
      ],
    },
  ],
  pistas: [
    {
      id: 'c1p1',
      titulo: 'Quem entrou no Cofre?',
      narrativa:
        'O Cofre é a sala 1. O sumiço aconteceu na noite de 20/11/2026. ' +
        'O primeiro passo de toda investigação: listar os fatos.',
      pergunta:
        'Liste todos os acessos à sala do Cofre em 20/11/2026: quem (funcionario_id), quando (data_hora) e o tipo (entrada/saida).',
      conceito: 'SELECT + WHERE + LIKE',
      colunasEsperadas: [
        { nome: 'funcionario_id', valores: [1, 1, 4, 4, 3, 3] },
        {
          nome: 'data_hora',
          valores: [
            '2026-11-20 19:28',
            '2026-11-20 19:40',
            '2026-11-20 19:30',
            '2026-11-20 19:55',
            '2026-11-20 21:47',
            '2026-11-20 22:03',
          ],
        },
        { nome: 'tipo', valores: ['entrada', 'saida', 'entrada', 'saida', 'entrada', 'saida'] },
      ],
      solucao:
        "SELECT funcionario_id, data_hora, tipo FROM acessos WHERE sala_id = 1 AND data_hora LIKE '2026-11-20%';",
      dicas: [
        'A tabela é "acessos". A sala do Cofre tem sala_id = 1.',
        "Filtre a noite com WHERE sala_id = 1 AND data_hora LIKE '2026-11-20%'.",
        "SELECT funcionario_id, data_hora, tipo FROM acessos WHERE sala_id = 1 AND data_hora LIKE '2026-11-20%';",
      ],
      decisiva: false,
      pontos: 100,
    },
    {
      id: 'c1p2',
      titulo: 'A última movimentação',
      narrativa:
        'Seis acessos ao Cofre naquela noite. Mas qual foi o ÚLTIMO? ' +
        'Quem saiu por último levou o notebook.',
      pergunta:
        'Qual foi o último acesso ao Cofre em 20/11/2026? Traga funcionario_id, data_hora e tipo — só o último registro.',
      conceito: 'ORDER BY + LIMIT',
      colunasEsperadas: [
        { nome: 'funcionario_id', valores: [3] },
        { nome: 'data_hora', valores: ['2026-11-20 22:03'] },
        { nome: 'tipo', valores: ['saida'] },
      ],
      solucao:
        "SELECT funcionario_id, data_hora, tipo FROM acessos WHERE sala_id = 1 AND data_hora LIKE '2026-11-20%' ORDER BY data_hora DESC LIMIT 1;",
      dicas: [
        'Ordene do mais recente para o mais antigo e fique só com o primeiro.',
        "ORDER BY data_hora DESC coloca o registro mais recente no topo.",
        "SELECT funcionario_id, data_hora, tipo FROM acessos WHERE sala_id = 1 AND data_hora LIKE '2026-11-20%' ORDER BY data_hora DESC LIMIT 1;",
      ],
      decisiva: false,
      pontos: 100,
    },
    {
      id: 'c1p3',
      titulo: 'O crachá de quem estava de férias',
      narrativa:
        'O último acesso foi com o crachá da Camila Rocha (funcionario_id 3), ' +
        'às 22:03. Mas a Camila estava de férias naquela semana — confira na ' +
        'tabela funcionarios. Um crachá de férias sendo usado à noite é o ' +
        'primeiro fio solto do caso.',
      pergunta:
        'Entre as pessoas que acessaram o Cofre em 20/11/2026, quem estava de férias? Traga o nome.',
      conceito: 'JOIN + WHERE',
      colunasEsperadas: [{ nome: 'nome', valores: ['Camila Rocha'] }],
      solucao:
        "SELECT DISTINCT f.nome FROM acessos a JOIN funcionarios f ON f.id = a.funcionario_id WHERE a.sala_id = 1 AND a.data_hora LIKE '2026-11-20%' AND f.de_ferias = 1;",
      dicas: [
        'Cruze "acessos" com "funcionarios" pelo funcionario_id.',
        "JOIN funcionarios f ON f.id = a.funcionario_id e filtre f.de_ferias = 1.",
        "SELECT DISTINCT f.nome FROM acessos a JOIN funcionarios f ON f.id = a.funcionario_id WHERE a.sala_id = 1 AND a.data_hora LIKE '2026-11-20%' AND f.de_ferias = 1;",
      ],
      decisiva: false,
      pontos: 100,
    },
    {
      id: 'c1p4',
      titulo: 'Quem foi ao guarda-volumes?',
      narrativa:
        'Alguém usou o crachá da Camila, que estava de férias. Os crachás ' +
        'reserva ficam no Guarda-volumes (sala 5). Quem foi lá naquela noite ' +
        'antes das 21:47 pegou o crachá dela.',
      pergunta:
        'Quem acessou o Guarda-volumes (sala 5) em 20/11/2026? Traga o nome.',
      conceito: 'JOIN + WHERE',
      colunasEsperadas: [{ nome: 'nome', valores: ['Rafael Monteiro'] }],
      solucao:
        "SELECT f.nome FROM acessos a JOIN funcionarios f ON f.id = a.funcionario_id WHERE a.sala_id = 5 AND a.data_hora LIKE '2026-11-20%';",
      dicas: [
        'Mesma estrutura da pista anterior, mudando só a sala.',
        'A sala do Guarda-volumes tem sala_id = 5.',
        "SELECT f.nome FROM acessos a JOIN funcionarios f ON f.id = a.funcionario_id WHERE a.sala_id = 5 AND a.data_hora LIKE '2026-11-20%';",
      ],
      decisiva: true,
      pontos: 100,
    },
  ],
  suspeitos: [
    { id: 's1', nome: 'Marina Duarte', papel: 'Diretora Financeira', descricao: 'Dona do notebook sumido. Entrou no Cofre às 19:28 e saiu às 19:40.' },
    { id: 's2', nome: 'Rafael Monteiro', papel: 'Analista de Suporte', descricao: 'Ficou até tarde no escritório. Foi ao Guarda-volumes às 21:05.' },
    { id: 's3', nome: 'Camila Rocha', papel: 'Gerente de Projetos', descricao: 'De férias desde segunda-feira. Mesmo assim, o crachá dela entrou no Cofre às 21:47.' },
    { id: 's4', nome: 'Diego Almeida', papel: 'Auxiliar Administrativo', descricao: 'Entrou no Cofre às 19:30 e saiu às 19:55, no horário normal.' },
    { id: 's5', nome: 'Patrícia Nunes', papel: 'Recepcionista', descricao: 'Estava na Sala de Reunião às 18:15. Não tem acesso ao Cofre.' },
    { id: 's6', nome: 'Bruno Carvalho', papel: 'Desenvolvedor', descricao: 'Estava na sala do Servidor entre 21:12 e 21:40, fazendo deploy.' },
  ],
  culpadoId: 's2',
  resolucao:
    'Rafael Monteiro pegou o crachá reserva de Camila Rocha no Guarda-volumes ' +
    'às 21:05 — ela estava de férias e ninguém sentiria falta. Com o crachá ' +
    'dela, entrou no Cofre às 21:47 e saiu às 22:03 levando o notebook do ' +
    'diretor financeiro. O registro de acessos não mente: o crachá era da ' +
    'Camila, mas quem estava no prédio naquela hora era o Rafael. O notebook ' +
    'foi encontrado depois na mochila dele, no armário do vestiário.',
  prova:
    'O crachá de Camila Rocha (de férias) entrou no Cofre às 21:47 — e Rafael Monteiro foi o único a visitar o Guarda-volumes naquela noite, às 21:05.',
};
