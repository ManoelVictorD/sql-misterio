import { caso1 } from './caso1';
import { caso2 } from './caso2';
import { caso3 } from './caso3';
import type { Caso } from './types';

export const CASOS: Caso[] = [caso1, caso2, caso3];

export function buscarCaso(id: string): Caso | undefined {
  return CASOS.find((c) => c.id === id);
}

export type { Caso, Pista, Suspeito, TabelaCaso, ColunaEsperada } from './types';
