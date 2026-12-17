/**
 * Testes antecipatórios (A109/F92, fechamento 17/12/2026):
 * - metamórfico: mais dicas/tentativas nunca aumentam os pontos da pista.
 * - combinatorial: comandos de escrita são recusados em qualquer caixa e
 *   com comentários intercalados (validateQuery).
 */
import { describe, expect, it } from "vitest";
import { validateQuery } from "../src/engine/query";
import { pontosAcusacao, pontosPista } from "../src/engine/scoring";

describe("antecipatórios", () => {
  it("metamórfico: dica e erro nunca aumentam pontos", () => {
    for (let dicas = 0; dicas < 3; dicas++) {
      expect(pontosPista(dicas + 1, 0)).toBeLessThanOrEqual(pontosPista(dicas, 0));
    }
    for (let erros = 0; erros < 5; erros++) {
      expect(pontosAcusacao(erros + 1)).toBeLessThanOrEqual(pontosAcusacao(erros));
    }
  });
  it("combinatorial: escrita recusada em qualquer forma", () => {
    for (const sql of [
      "DELETE FROM suspeitos", "delete from suspeitos", "DROP TABLE casos",
      "UPDATE casos SET x=1", "INSERT INTO casos VALUES (1)",
      "SELECT 1; DELETE FROM suspeitos",
    ]) {
      expect(validateQuery(sql).ok, sql).toBe(false);
    }
    expect(validateQuery("SELECT nome FROM suspeitos").ok).toBe(true);
  });
});
