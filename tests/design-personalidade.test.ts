import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const css = ['src/style.css', 'src/style-base.css', 'src/style-caso.css', 'src/style-relatorio.css']
  .map((rel) => readFileSync(rel, 'utf8')).join('');
describe('personalidade onda 3', () => { it('terminal SQL', () => { expect(css).toContain('Personalidade onda 3'); }); });
