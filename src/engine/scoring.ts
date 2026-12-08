/**
 * Pontuação e recordes locais.
 *
 * Regras de pontuação (visíveis ao jogador no relatório final):
 * - Cada pista vale 100 pontos.
 * - Cada nível de dica usado desconta: 1ª dica −10, 2ª −20, 3ª −30
 *   (acumulado: usar as 3 dicas numa pista custa −60).
 * - Cada tentativa errada numa pista desconta −5 (teto de −25 por pista).
 * - Piso de 25 pontos por pista resolvida.
 * - Acusação correta vale +150; cada acusação errada antes dela −25 (piso 50).
 * - Recordes ficam SÓ no navegador do jogador (localStorage), sem dado pessoal.
 */
import type { Caso } from '../cases/types';

export const PONTOS_PISTA = 100;
export const PONTOS_ACUSACAO = 150;
export const PISO_PISTA = 25;
export const PISO_ACUSACAO = 50;
export const DESCONTO_TENTATIVA_ERRADA = 5;
export const TETO_DESCONTO_TENTATIVAS = 25;
export const DESCONTO_ACUSACAO_ERRADA = 25;

/** Custo acumulado das dicas: nível 0 → 0, 1 → 10, 2 → 30, 3 → 60. */
export const CUSTO_DICAS_POR_NIVEL = [0, 10, 30, 60];

export function pontosPista(dicasUsadas: number, tentativasErradas: number): number {
  const nivel = Math.max(0, Math.min(3, dicasUsadas));
  const descontoDicas = CUSTO_DICAS_POR_NIVEL[nivel] ?? 60;
  const descontoTentativas = Math.min(
    TETO_DESCONTO_TENTATIVAS,
    Math.max(0, tentativasErradas) * DESCONTO_TENTATIVA_ERRADA,
  );
  return Math.max(PISO_PISTA, PONTOS_PISTA - descontoDicas - descontoTentativas);
}

export function pontosAcusacao(acusacoesErradas: number): number {
  return Math.max(
    PISO_ACUSACAO,
    PONTOS_ACUSACAO - Math.max(0, acusacoesErradas) * DESCONTO_ACUSACAO_ERRADA,
  );
}

/** Pontuação máxima teórica de um caso (todas as pistas + acusação, sem desconto). */
export function pontuacaoMaxima(caso: Caso): number {
  return caso.pistas.length * PONTOS_PISTA + PONTOS_ACUSACAO;
}

// ---------------------------------------------------------------------------
// Recordes locais (localStorage). Só pontuação por caso — nenhum dado pessoal.
// ---------------------------------------------------------------------------

export const CHAVE_RECORDES = 'sql-misterio:recordes-v1';

export type Recordes = Record<string, number>;

export function carregarRecordes(
  storage: Pick<Storage, 'getItem'> | null,
): Recordes {
  if (storage === null) return {};
  try {
    const raw = storage.getItem(CHAVE_RECORDES);
    if (raw === null || raw === '') return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const recordes: Recordes = {};
    for (const [chave, valor] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof valor === 'number' && Number.isFinite(valor) && valor >= 0) {
        recordes[chave] = Math.floor(valor);
      }
    }
    return recordes;
  } catch {
    // Dado corrompido no localStorage: ignora e recomeça (resiliência, A10).
    return {};
  }
}

export function salvarRecorde(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  casoId: string,
  pontos: number,
): Recordes {
  const recordes = carregarRecordes(storage);
  const atual = recordes[casoId] ?? 0;
  if (pontos > atual) {
    recordes[casoId] = pontos;
    if (storage !== null) {
      try {
        storage.setItem(CHAVE_RECORDES, JSON.stringify(recordes));
      } catch {
        // localStorage cheio/indisponível: o recorde só não persiste (A10).
      }
    }
  }
  return recordes;
}
