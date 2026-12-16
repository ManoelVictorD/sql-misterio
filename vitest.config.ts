import { defineConfig } from 'vitest/config';

// Elevação onda 6 (16/12/2026): coverage com threshold ratchet.
// Medido statements/branches/functions/lines 93,9/85,7/92,3/95,1 em src/engine/**;
// thresholds logo abaixo do medido, meta >=90/85 em subida registrada.
export default defineConfig({
  test: {
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary'],
      include: ['src/engine/**'],
      exclude: ['**/*.test.*', '**/__tests__/**'],
      thresholds: { statements: 90, branches: 82, functions: 89, lines: 92 },
    },
  },
});
