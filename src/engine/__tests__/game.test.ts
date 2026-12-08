import { describe, expect, it } from 'vitest';
import { caso1 } from '../../cases/caso1';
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
} from '../game';

describe('fluxo do caso 1', () => {
  it('começa na primeira pista, sem nada resolvido', () => {
    const estado = criarEstado(caso1.id, 1000);
    expect(pistaAtual(caso1, estado)?.id).toBe('c1p1');
    expect(pistaDecisivaResolvida(caso1, estado)).toBe(false);
    expect(estado.concluido).toBe(false);
  });

  it('resolver avança para a próxima pista', () => {
    let estado = criarEstado(caso1.id, 1000);
    estado = registrarResolucao(estado, 'c1p1');
    expect(pistaAtual(caso1, estado)?.id).toBe('c1p2');
    estado = registrarResolucao(estado, 'c1p2');
    estado = registrarResolucao(estado, 'c1p3');
    expect(pistaAtual(caso1, estado)?.id).toBe('c1p4');
  });

  it('resolver a mesma pista duas vezes não duplica', () => {
    let estado = criarEstado(caso1.id, 1000);
    estado = registrarResolucao(estado, 'c1p1');
    estado = registrarResolucao(estado, 'c1p1');
    expect(estado.pistasResolvidas).toEqual(['c1p1']);
  });

  it('dicas sobem de nível até 3 e depois acabam', () => {
    let estado = criarEstado(caso1.id, 1000);
    const pista = caso1.pistas[0]!;
    const d1 = usarDica(estado, pista);
    expect(d1.nivel).toBe(1);
    expect(d1.dica).toBe(pista.dicas[0]);
    const d2 = usarDica(d1.estado, pista);
    expect(d2.nivel).toBe(2);
    const d3 = usarDica(d2.estado, pista);
    expect(d3.nivel).toBe(3);
    const d4 = usarDica(d3.estado, pista);
    expect(d4.dica).toBeNull();
    expect(d4.nivel).toBe(3);
  });

  it('acusação é bloqueada antes da pista decisiva', () => {
    const estado = criarEstado(caso1.id, 1000);
    const r = acusar(caso1, estado, 's2', 2000);
    expect(r.resultado).toBe('bloqueada');
    expect(r.estado.concluido).toBe(false);
  });

  it('acusação errada não conclui; a certa conclui o caso', () => {
    let estado = criarEstado(caso1.id, 1000);
    for (const p of caso1.pistas) estado = registrarResolucao(estado, p.id);
    const errada = acusar(caso1, estado, 's3', 2000);
    expect(errada.resultado).toBe('errada');
    expect(errada.estado.concluido).toBe(false);
    expect(errada.estado.acusacoesErradas).toEqual(['s3']);
    const certa = acusar(caso1, errada.estado, 's2', 3000);
    expect(certa.resultado).toBe('correta');
    expect(certa.estado.concluido).toBe(true);
    expect(certa.estado.fimMs).toBe(3000);
  });

  it('pontuação: 4 pistas perfeitas + acusação de primeira = 550', () => {
    let estado = criarEstado(caso1.id, 1000);
    for (const p of caso1.pistas) estado = registrarResolucao(estado, p.id);
    const fim = acusar(caso1, estado, 's2', 5000);
    expect(calcularPontos(caso1, fim.estado)).toBe(550);
  });

  it('pontuação desconta dicas, erros e acusação errada', () => {
    let estado = criarEstado(caso1.id, 1000);
    estado = registrarTentativaErrada(estado, 'c1p1');
    estado = registrarTentativaErrada(estado, 'c1p1');
    const comDica = usarDica(estado, caso1.pistas[1]!);
    estado = comDica.estado;
    for (const p of caso1.pistas) estado = registrarResolucao(estado, p.id);
    const aposErro = acusar(caso1, estado, 's4', 4000);
    const fim = acusar(caso1, aposErro.estado, 's2', 5000);
    // c1p1: 100 - 2*5 = 90; c1p2: 100 - 10 = 90; c1p3: 100; c1p4: 100; acusação: 150 - 25 = 125
    expect(calcularPontos(caso1, fim.estado)).toBe(90 + 90 + 100 + 100 + 125);
  });

  it('relatório final só existe com o caso concluído', () => {
    const estado = criarEstado(caso1.id, 1000);
    expect(gerarRelatorio(caso1, estado)).toBeNull();
    let pronto = estado;
    for (const p of caso1.pistas) pronto = registrarResolucao(pronto, p.id);
    const fim = acusar(caso1, pronto, 's2', 9000);
    const rel = gerarRelatorio(caso1, fim.estado);
    expect(rel).not.toBeNull();
    expect(rel?.culpadoNome).toBe('Rafael Monteiro');
    expect(rel?.pontos).toBe(550);
    expect(rel?.maximo).toBe(550);
    expect(rel?.tempoMs).toBe(8000);
    expect(rel?.prova).toContain('Camila');
  });
});
