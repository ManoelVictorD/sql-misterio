/**
 * Estados de UI reutilizáveis (A95): carregando anunciado para tecnologia
 * assistiva (role=status + aria-live) e erro com role=alert e ação de
 * recuperação — extraídos de app.ts no fechamento 17/12/2026 (higiene
 * A107: nenhum monolito de código acima de 800 linhas).
 */
export function elementoCarregando(texto: string): HTMLParagraphElement {
  const p = document.createElement('p');
  p.className = 'carregando';
  p.textContent = texto;
  p.setAttribute('role', 'status');
  p.setAttribute('aria-live', 'polite');
  return p;
}

export function elementoErro(
  texto: string,
  rotuloRecuperacao: string,
  aoRecuperar: () => void,
): HTMLElement[] {
  const p = document.createElement('p');
  p.className = 'erro-carregamento';
  p.textContent = texto;
  p.setAttribute('role', 'alert');
  const btn = document.createElement('button');
  btn.className = 'botao';
  btn.type = 'button';
  btn.textContent = rotuloRecuperacao;
  btn.addEventListener('click', aoRecuperar);
  return [p, btn];
}
