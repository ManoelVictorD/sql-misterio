// A204 ESP-14 (2027-01-01): cobertura de ramificacoes de verificarPista
// e multiconjuntoIgual (ISTQB CTFL v4.0). Cada caso exercita uma
// ramificacao nomeada do grafo de fluxo; a lista abaixo e o inventario.
// verificarPista: (1) zero linhas, (2) coluna faltando uma,
// (3) colunas faltando varias, (4) valores divergentes,
// (5) pista resolvida, (6) alias aceito via aceita, (7) celula
// ausente na linha vira null e diverge. multiconjuntoIgual:
// (8) tamanhos diferentes, (9) numero com tolerancia, (10) texto com
// espacos, (11) null igual a null, (12) tipos diferentes comparados
// como texto, (13) valor sem par no resto.
import { describe, expect, it } from "vitest";
import { multiconjuntoIgual, verificarPista } from "../src/engine/verify";
import type { Pista } from "../src/cases/types";

const pista: Pista = {
  id: "a204", titulo: "t", narrativa: "n", pergunta: "p", conceito: "c",
  solucao: "SELECT nome, total FROM t", dicas: ["a", "b", "c"],
  decisiva: false, pontos: 100,
  colunasEsperadas: [
    { nome: "nome", valores: ["Ana", "Beto"] },
    { nome: "total", aceita: ["sum(valor)"], valores: [10, 20] },
  ],
};

describe("A204 ramificacoes de verificarPista", () => {
  it("zero linhas recusa sem listar coluna", () => {
    const r = verificarPista({ columns: ["nome"], rows: [], truncated: false }, pista);
    expect(r.ok).toBe(false); expect(r.colunasFaltando).toEqual([]);
  });
  it("uma coluna faltando usa singular", () => {
    const r = verificarPista({ columns: ["nome"], rows: [["Ana"], ["Beto"]], truncated: false }, pista);
    expect(r.ok).toBe(false); expect(r.colunasFaltando).toEqual(["total"]);
    expect(r.mensagem).toContain("a coluna");
  });
  it("varias colunas faltando usa plural", () => {
    const r = verificarPista({ columns: ["outra"], rows: [[1]], truncated: false }, pista);
    expect(r.colunasFaltando).toEqual(["nome", "total"]);
    expect(r.mensagem).toContain("as colunas");
  });
  it("valores divergentes recusam nomeando a coluna", () => {
    const r = verificarPista({ columns: ["nome", "total"], rows: [["Ana", 10], ["Cida", 20]], truncated: false }, pista);
    expect(r.ok).toBe(false); expect(r.mensagem).toContain('"nome"');
  });
  it("ordem trocada e alias aceito resolvem a pista", () => {
    const r = verificarPista({ columns: ["sum(valor)", "NOME"], rows: [[20, "Beto"], [10, "Ana"]], truncated: false }, pista);
    expect(r.ok).toBe(true);
  });
  it("celula ausente vira null e diverge do esperado", () => {
    const r = verificarPista({ columns: ["nome", "total"], rows: [["Ana"], ["Beto", 20]], truncated: false }, pista);
    expect(r.ok).toBe(false); expect(r.mensagem).toContain('"total"');
  });
});

describe("A204 ramificacoes de multiconjuntoIgual", () => {
  it("tamanhos diferentes", () => { expect(multiconjuntoIgual([1], [1, 2])).toBe(false); });
  it("numero dentro e fora da tolerancia", () => {
    expect(multiconjuntoIgual([1.0000000001], [1])).toBe(true);
    expect(multiconjuntoIgual([1.1], [1])).toBe(false);
  });
  it("texto aparado e texto divergente", () => {
    expect(multiconjuntoIgual([" Ana "], ["Ana"])).toBe(true);
    expect(multiconjuntoIgual(["Ana"], ["Beto"])).toBe(false);
  });
  it("null so iguala null", () => {
    expect(multiconjuntoIgual([null], [null])).toBe(true);
    expect(multiconjuntoIgual([null], [0])).toBe(false);
  });
  it("tipos diferentes comparam como texto", () => {
    expect(multiconjuntoIgual([1], ["1"])).toBe(true);
    expect(multiconjuntoIgual([1], ["2"])).toBe(false);
  });
  it("valor sem par no resto", () => {
    expect(multiconjuntoIgual([1, 1], [1, 2])).toBe(false);
    expect(multiconjuntoIgual([], [])).toBe(true);
  });
});
