import { describe, expect, it } from 'vitest';
import type { Pista } from '../../cases/types';
import type { QueryResult } from '../query';
import {
  encontrarColuna,
  multiconjuntoIgual,
  normalizarNomeColuna,
  verificarPista,
} from '../verify';

function resultado(columns: string[], rows: unknown[][]): QueryResult {
  return { columns, rows: rows as never, truncated: false };
}

const pistaExemplo: Pista = {
  id: 'teste',
  titulo: 'Teste',
  narrativa: '',
  pergunta: '',
  conceito: '',
  colunasEsperadas: [
    { nome: 'nome', valores: ['Ana', 'Beto'] },
    { nome: 'total', aceita: ['total', 'sum(valor)'], valores: [10, 20] },
  ],
  solucao: '',
  dicas: ['', '', ''],
  decisiva: false,
  pontos: 100,
};

describe('normalizarNomeColuna', () => {
  it('ignora maiúsculas, espaços e sublinhados', () => {
    expect(normalizarNomeColuna('Total')).toBe('total');
    expect(normalizarNomeColuna('total_vendas')).toBe('totalvendas');
    expect(normalizarNomeColuna('  Nome  ')).toBe('nome');
  });
});

describe('multiconjuntoIgual', () => {
  it('ordem não importa, mas valores e quantidade sim', () => {
    expect(multiconjuntoIgual([1, 2, 2], [2, 1, 2])).toBe(true);
    expect(multiconjuntoIgual([1, 2], [1, 1, 2])).toBe(false);
    expect(multiconjuntoIgual(['a', 'b'], ['a', 'c'])).toBe(false);
    expect(multiconjuntoIgual([4800, 30], [4830])).toBe(false);
  });

  it('compara números com tolerância de ponto flutuante', () => {
    expect(multiconjuntoIgual([4830.0], [4830])).toBe(true);
    expect(multiconjuntoIgual([0.1 + 0.2], [0.3])).toBe(true);
  });

  it('trata null como valor', () => {
    expect(multiconjuntoIgual([null, 'a'], ['a', null])).toBe(true);
    expect(multiconjuntoIgual([null], ['a'])).toBe(false);
  });
});

describe('encontrarColuna', () => {
  it('acha a coluna pelo nome e pelas variantes aceitas', () => {
    expect(encontrarColuna(['nome', 'SUM(valor)'], { nome: 'total', aceita: ['sum(valor)'], valores: [] })).toBe(1);
    expect(encontrarColuna(['NOME'], { nome: 'nome', valores: [] })).toBe(0);
    expect(encontrarColuna(['outra'], { nome: 'nome', valores: [] })).toBe(-1);
  });
});

describe('verificarPista', () => {
  it('aceita o resultado certo em qualquer ordem de linhas e colunas', () => {
    const r = resultado(
      ['total', 'nome'],
      [
        [20, 'Beto'],
        [10, 'Ana'],
      ],
    );
    expect(verificarPista(r, pistaExemplo).ok).toBe(true);
  });

  it('aceita colunas extras no resultado', () => {
    const r = resultado(
      ['id', 'nome', 'total'],
      [
        [1, 'Ana', 10],
        [2, 'Beto', 20],
      ],
    );
    expect(verificarPista(r, pistaExemplo).ok).toBe(true);
  });

  it('rejeita valores errados', () => {
    const r = resultado(['nome', 'total'], [['Ana', 10], ['Beto', 99]]);
    const v = verificarPista(r, pistaExemplo);
    expect(v.ok).toBe(false);
    expect(v.mensagem).toContain('total');
  });

  it('aponta a coluna que falta', () => {
    const r = resultado(['nome'], [['Ana'], ['Beto']]);
    const v = verificarPista(r, pistaExemplo);
    expect(v.ok).toBe(false);
    expect(v.colunasFaltando).toEqual(['total']);
  });

  it('rejeita resultado vazio', () => {
    const v = verificarPista(resultado(['nome', 'total'], []), pistaExemplo);
    expect(v.ok).toBe(false);
    expect(v.mensagem).toContain('nenhuma linha');
  });

  it('rejeita linha a mais ou a menos', () => {
    const r = resultado(['nome', 'total'], [['Ana', 10], ['Beto', 20], ['Cida', 30]]);
    expect(verificarPista(r, pistaExemplo).ok).toBe(false);
  });
});
