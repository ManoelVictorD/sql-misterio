/**
 * Máquina de estados do jogo (pura — sem DOM, testável).
 *
 * Fluxo de um caso:
 *   briefing → pistas em ordem (a próxima só aparece quando a anterior é
 *   resolvida) → pista decisiva resolvida → acusação liberada → relatório.
 *
 * Estados possíveis por pista: bloqueada → atual → resolvida.
 * A acusação só é aceita depois da pista decisiva resolvida; acusar o
 * suspeito errado desconta pontos, mas não trava o jogo.
 */
import type { Caso, Pista } from '../cases/types';
import {
  pontosAcusacao,
  pontosPista,
  pontuacaoMaxima,
} from './scoring';

export interface EstadoJogo {
  casoId: string;
  /** Pistas resolvidas, em ordem de resolução. */
  pistasResolvidas: string[];
  /** Nível de dica usado por pista (0–3). */
  dicasUsadas: Record<string, number>;
  /** Tentativas erradas por pista. */
  tentativasErradas: Record<string, number>;
  /** Ids dos suspeitos acusados por engano, em ordem. */
  acusacoesErradas: string[];
  /** Suspeito acusado corretamente (quando o caso é concluído). */
  acusadoCorreto: string | null;
  concluido: boolean;
  /** Timestamp (ms) do início do caso — para o tempo no relatório. */
  inicioMs: number;
  /** Timestamp (ms) da conclusão. */
  fimMs: number | null;
}

export function criarEstado(casoId: string, agoraMs = Date.now()): EstadoJogo {
  return {
    casoId,
    pistasResolvidas: [],
    dicasUsadas: {},
    tentativasErradas: {},
    acusacoesErradas: [],
    acusadoCorreto: null,
    concluido: false,
    inicioMs: agoraMs,
    fimMs: null,
  };
}

/** A pista que o jogador deve resolver agora (primeira não resolvida). */
export function pistaAtual(caso: Caso, estado: EstadoJogo): Pista | null {
  return caso.pistas.find((p) => !estado.pistasResolvidas.includes(p.id)) ?? null;
}

export function pistaResolvida(estado: EstadoJogo, pistaId: string): boolean {
  return estado.pistasResolvidas.includes(pistaId);
}

export function pistaDecisivaResolvida(caso: Caso, estado: EstadoJogo): boolean {
  const decisiva = caso.pistas.find((p) => p.decisiva);
  return decisiva !== undefined && estado.pistasResolvidas.includes(decisiva.id);
}

export function registrarResolucao(estado: EstadoJogo, pistaId: string): EstadoJogo {
  if (estado.pistasResolvidas.includes(pistaId)) return estado;
  return { ...estado, pistasResolvidas: [...estado.pistasResolvidas, pistaId] };
}

export function registrarTentativaErrada(estado: EstadoJogo, pistaId: string): EstadoJogo {
  const atual = estado.tentativasErradas[pistaId] ?? 0;
  return {
    ...estado,
    tentativasErradas: { ...estado.tentativasErradas, [pistaId]: atual + 1 },
  };
}

/** Usa o próximo nível de dica de uma pista (máx. 3). Devolve o texto ou null. */
export function usarDica(
  estado: EstadoJogo,
  pista: Pista,
): { estado: EstadoJogo; dica: string | null; nivel: number } {
  const nivelAtual = estado.dicasUsadas[pista.id] ?? 0;
  if (nivelAtual >= 3) {
    return { estado, dica: null, nivel: nivelAtual };
  }
  const nivel = nivelAtual + 1;
  return {
    estado: {
      ...estado,
      dicasUsadas: { ...estado.dicasUsadas, [pista.id]: nivel },
    },
    dica: pista.dicas[nivel - 1] ?? null,
    nivel,
  };
}

export interface ResultadoAcusacao {
  estado: EstadoJogo;
  /** 'correta' | 'errada' | 'bloqueada' (pista decisiva ainda não resolvida). */
  resultado: 'correta' | 'errada' | 'bloqueada';
  mensagem: string;
}

export function acusar(
  caso: Caso,
  estado: EstadoJogo,
  suspeitoId: string,
  agoraMs = Date.now(),
): ResultadoAcusacao {
  if (!pistaDecisivaResolvida(caso, estado)) {
    return {
      estado,
      resultado: 'bloqueada',
      mensagem:
        'Ainda falta a pista decisiva. Resolva todas as pistas antes de acusar alguém.',
    };
  }
  if (suspeitoId === caso.culpadoId) {
    return {
      estado: { ...estado, acusadoCorreto: suspeitoId, concluido: true, fimMs: agoraMs },
      resultado: 'correta',
      mensagem: 'Acusação correta! O culpado foi identificado.',
    };
  }
  return {
    estado: { ...estado, acusacoesErradas: [...estado.acusacoesErradas, suspeitoId] },
    resultado: 'errada',
    mensagem: 'Essa pessoa não é a culpada — as provas não fecham contra ela. Revise as pistas.',
  };
}

export function calcularPontos(caso: Caso, estado: EstadoJogo): number {
  let total = 0;
  for (const pista of caso.pistas) {
    if (!estado.pistasResolvidas.includes(pista.id)) continue;
    total += pontosPista(
      estado.dicasUsadas[pista.id] ?? 0,
      estado.tentativasErradas[pista.id] ?? 0,
    );
  }
  if (estado.concluido) {
    total += pontosAcusacao(estado.acusacoesErradas.length);
  }
  return total;
}

export interface RelatorioFinal {
  casoTitulo: string;
  pontos: number;
  maximo: number;
  pistasResolvidas: number;
  totalPistas: number;
  dicasUsadas: number;
  tentativasErradas: number;
  acusacoesErradas: number;
  tempoMs: number;
  culpadoNome: string;
  prova: string;
  resolucao: string;
}

export function gerarRelatorio(caso: Caso, estado: EstadoJogo): RelatorioFinal | null {
  if (!estado.concluido || estado.acusadoCorreto === null) return null;
  const culpado = caso.suspeitos.find((s) => s.id === estado.acusadoCorreto);
  const dicas = Object.values(estado.dicasUsadas).reduce((a, b) => a + b, 0);
  const tentativas = Object.values(estado.tentativasErradas).reduce((a, b) => a + b, 0);
  return {
    casoTitulo: caso.titulo,
    pontos: calcularPontos(caso, estado),
    maximo: pontuacaoMaxima(caso),
    pistasResolvidas: estado.pistasResolvidas.length,
    totalPistas: caso.pistas.length,
    dicasUsadas: dicas,
    tentativasErradas: tentativas,
    acusacoesErradas: estado.acusacoesErradas.length,
    tempoMs: (estado.fimMs ?? Date.now()) - estado.inicioMs,
    culpadoNome: culpado?.nome ?? 'desconhecido',
    prova: caso.prova,
    resolucao: caso.resolucao,
  };
}
