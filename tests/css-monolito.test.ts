import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// ESP-17 (2026-12-21): nenhum CSS passa de 800 linhas e a entrada
// importa as fatias na ordem da cascata original. Regressao do
// monolito de 960 linhas fatiado nesta passada.
describe('css sem monolito (ESP-17)', () => {
  it('teto de 800 linhas por arquivo CSS', () => {
    const arquivos = [
      'a11y-elevacao.css',
      ...readdirSync('src').filter((n) => n.endsWith('.css')).map((n) => 'src/' + n),
    ];
    for (const rel of arquivos) {
      const linhas = readFileSync(rel, 'utf8').split('\n').length;
      expect(linhas, rel).toBeLessThanOrEqual(800);
    }
  });

  it('ordem dos imports e a da cascata original', () => {
    const entrada = readFileSync('src/style.css', 'utf8');
    const ordem = [...entrada.matchAll(/@import "\.\/([^"]+)";/g)].map((m) => m[1]);
    expect(ordem).toEqual(['style-base.css', 'style-caso.css', 'style-relatorio.css']);
  });
});
