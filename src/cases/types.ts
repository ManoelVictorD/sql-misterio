/**
 * Tipos dos casos do SQL Mistério.
 *
 * Um caso é um mistério completo: banco de dados fictício (DDL + dados),
 * pistas que só avançam com a consulta SQL certa, suspeitos, culpado e
 * relatório final. Todo o conteúdo é fictício e em pt-BR.
 */

import type { SqlValue } from 'sql.js';

export interface ColunaTabela {
  nome: string;
  tipo: string;
  descricao: string;
}

export interface TabelaCaso {
  nome: string;
  descricao: string;
  colunas: ColunaTabela[];
}

/** Uma coluna esperada no resultado da consulta do jogador. */
export interface ColunaEsperada {
  /** Nome da coluna (ou alias) que a consulta deve retornar. */
  nome: string;
  /** Variantes aceitas (ex.: "total" aceita "sum(valor)"). */
  aceita?: string[];
  /** Multiconjunto de valores esperados (ordem não importa). */
  valores: SqlValue[];
}

export interface Pista {
  id: string;
  titulo: string;
  /** Narrativa da pista — o que o detetive sabe até aqui. */
  narrativa: string;
  /** A pergunta que a consulta SQL precisa responder. */
  pergunta: string;
  /** Conceito SQL ensinado por esta pista. */
  conceito: string;
  /** Colunas (e valores) que o resultado precisa conter. */
  colunasEsperadas: ColunaEsperada[];
  /** Consulta de referência — usada nos testes e revelada após resolver. */
  solucao: string;
  /** 3 dicas graduais: 1 = empurrão, 2 = estrutura, 3 = quase a resposta. */
  dicas: [string, string, string];
  /** A pista decisiva é a que libera a acusação final. */
  decisiva: boolean;
  /** Pontos-base ao resolver (antes de descontos). */
  pontos: number;
}

export interface Suspeito {
  id: string;
  nome: string;
  papel: string;
  descricao: string;
}

export interface Caso {
  id: string;
  numero: number;
  titulo: string;
  subtitulo: string;
  dificuldade: 1 | 2 | 3;
  dificuldadeRotulo: string;
  local: string;
  /** Briefing inicial do caso. */
  briefing: string;
  /** Conceitos SQL que o caso ensina. */
  conceitos: string[];
  /** Tempo estimado de resolução. */
  tempoEstimado: string;
  /** DDL (CREATE TABLE) do banco do caso. */
  ddl: string;
  /** INSERTs com os dados do caso (fictícios). */
  seed: string;
  /** Metadados das tabelas, para o explorador de esquema. */
  tabelas: TabelaCaso[];
  pistas: Pista[];
  suspeitos: Suspeito[];
  culpadoId: string;
  /** Resolução completa, revelada no relatório final. */
  resolucao: string;
  /** A prova que condena o culpado (resumo em 1 frase). */
  prova: string;
}
