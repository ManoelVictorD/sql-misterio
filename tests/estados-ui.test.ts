// @vitest-environment jsdom
/**
 * Estados de UI testados (A95/F75, fechamento 17/12/2026): carregando
 * (loading com role=status + aria-busy enquanto o sql.js abre), vazio
 * (empty: nenhum recorde / nenhuma consulta) e erro (error com role=alert
 * e recuperação pelo botão "Tentar de novo") — renderizando o App real
 * em jsdom, com o carregamento do sql.js controlado pelo teste.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const carregarSqlJs = vi.fn();
vi.mock('../src/sqljs', () => ({ carregarSqlJs: () => carregarSqlJs() }));

import { App } from '../src/ui/app';

function montar(): HTMLElement {
  const root = document.createElement('div');
  document.body.append(root);
  new App(root).start();
  return root;
}

function abrirPrimeiroCaso(root: HTMLElement): void {
  const btn = [...root.querySelectorAll('button')].find((b) => b.textContent === 'Abrir o arquivo');
  if (!btn) throw new Error('botão de abrir caso não encontrado');
  btn.click();
}

beforeEach(() => {
  localStorage.clear();
  carregarSqlJs.mockReset();
});
afterEach(() => {
  document.body.replaceChildren();
});

describe('estados de UI', () => {
  it('vazio: sem recordes, mostra estado vazio com próxima ação', () => {
    const root = montar();
    expect(root.textContent).toContain('Nenhum caso resolvido ainda');
    expect(root.textContent).toContain('Abrir o arquivo');
  });

  it('carregando: anuncia loading com role=status e aria-busy', async () => {
    let liberar: (v: unknown) => void = () => undefined;
    carregarSqlJs.mockReturnValue(new Promise((resolve) => { liberar = resolve; }));
    const root = montar();
    abrirPrimeiroCaso(root);
    const status = root.querySelector('[role="status"]');
    expect(status?.textContent).toContain('carregando o banco de evidências');
    expect(root.querySelector('main')?.getAttribute('aria-busy')).toBe('true');
    liberar(Promise.reject(new Error('encerra o teste')));
    await vi.waitFor(() => expect(root.querySelector('[role="alert"]')).not.toBeNull());
  });

  it('erro: falha ao carregar mostra role=alert e recuperação tenta de novo', async () => {
    carregarSqlJs.mockRejectedValue(new Error('wasm indisponível'));
    const root = montar();
    abrirPrimeiroCaso(root);
    await vi.waitFor(() => expect(root.querySelector('[role="alert"]')).not.toBeNull());
    expect(root.querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar');
    expect(root.querySelector('main')?.getAttribute('aria-busy')).toBe('false');
    const tentar = [...root.querySelectorAll('button')].find((b) => b.textContent === 'Tentar de novo');
    expect(tentar).toBeDefined();
    tentar?.click();
    await vi.waitFor(() => expect(carregarSqlJs).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(root.querySelector('[role="alert"]')).not.toBeNull());
  });
});
