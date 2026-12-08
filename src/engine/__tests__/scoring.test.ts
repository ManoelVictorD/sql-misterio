import { describe, expect, it } from 'vitest';
import {
  CHAVE_RECORDES,
  carregarRecordes,
  pontosAcusacao,
  pontosPista,
  pontuacaoMaxima,
  salvarRecorde,
} from '../scoring';
import { caso1 } from '../../cases/caso1';

function memoriaFalsa(dados: Record<string, string> = {}): Pick<Storage, 'getItem' | 'setItem'> {
  const store = { ...dados };
  return {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => {
      store[k] = v;
    },
  };
}

describe('pontosPista', () => {
  it('vale 100 sem dica e sem erro', () => {
    expect(pontosPista(0, 0)).toBe(100);
  });

  it('desconta dicas por nível: 10, 30, 60 acumulados', () => {
    expect(pontosPista(1, 0)).toBe(90);
    expect(pontosPista(2, 0)).toBe(70);
    expect(pontosPista(3, 0)).toBe(40);
  });

  it('desconta 5 por tentativa errada, com teto de 25', () => {
    expect(pontosPista(0, 1)).toBe(95);
    expect(pontosPista(0, 5)).toBe(75);
    expect(pontosPista(0, 99)).toBe(75);
  });

  it('nunca fica abaixo de 25', () => {
    expect(pontosPista(3, 99)).toBe(25);
  });
});

describe('pontosAcusacao', () => {
  it('vale 150 de primeira', () => {
    expect(pontosAcusacao(0)).toBe(150);
  });

  it('desconta 25 por acusação errada, com piso de 50', () => {
    expect(pontosAcusacao(1)).toBe(125);
    expect(pontosAcusacao(4)).toBe(50);
    expect(pontosAcusacao(99)).toBe(50);
  });
});

describe('pontuacaoMaxima', () => {
  it('caso 1: 4 pistas x 100 + 150 = 550', () => {
    expect(pontuacaoMaxima(caso1)).toBe(550);
  });
});

describe('recordes locais', () => {
  it('começa vazio', () => {
    expect(carregarRecordes(memoriaFalsa())).toEqual({});
    expect(carregarRecordes(null)).toEqual({});
  });

  it('ignora dado corrompido no localStorage', () => {
    const memoria = memoriaFalsa({ [CHAVE_RECORDES]: '{não é json' });
    expect(carregarRecordes(memoria)).toEqual({});
  });

  it('ignora valores inválidos no registro', () => {
    const memoria = memoriaFalsa({
      [CHAVE_RECORDES]: JSON.stringify({ 'sumico-do-cracha': 'alto', outro: -5, bom: 320 }),
    });
    expect(carregarRecordes(memoria)).toEqual({ bom: 320 });
  });

  it('só guarda o melhor resultado por caso', () => {
    const memoria = memoriaFalsa();
    salvarRecorde(memoria, 'sumico-do-cracha', 300);
    salvarRecorde(memoria, 'sumico-do-cracha', 250);
    expect(carregarRecordes(memoria)).toEqual({ 'sumico-do-cracha': 300 });
    salvarRecorde(memoria, 'sumico-do-cracha', 400);
    expect(carregarRecordes(memoria)).toEqual({ 'sumico-do-cracha': 400 });
  });
});
