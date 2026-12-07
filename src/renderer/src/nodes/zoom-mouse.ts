/**
 * O canvas desenha os cards com `scale()`. O xterm mede o mouse em pixels da tela e divide pelo
 * tamanho da célula sem zoom, então a seleção caía em outra linha. Aqui o clientX/clientY de cada
 * evento do terminal é reescrito para a escala 1 antes de chegar ao xterm.
 */
const TYPES = ['mousedown', 'mousemove', 'mouseup', 'wheel'] as const

export function correctZoomedMouse(host: HTMLElement): () => void {
  let dragging = false
  const correct = (e: MouseEvent): void => {
    const inside = e.target instanceof Node && host.contains(e.target)
    const mine = inside || dragging
    if (e.type === 'mousedown') dragging = inside
    else if (e.type === 'mouseup') dragging = false
    const screen = host.querySelector<HTMLElement>('.xterm-screen')
    if (!mine || !screen) return
    const box = screen.getBoundingClientRect()
    if (!box.width || !box.height || !screen.offsetWidth || !screen.offsetHeight) return
    const sx = box.width / screen.offsetWidth, sy = box.height / screen.offsetHeight
    if (Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return
    const x = box.left + (e.clientX - box.left) / sx, y = box.top + (e.clientY - box.top) / sy
    Object.defineProperties(e, { clientX: { value: x, configurable: true }, clientY: { value: y, configurable: true } })
  }
  // Captura na janela: roda antes dos ouvintes do xterm, inclusive os que ele põe no document durante o arrasto.
  for (const type of TYPES) window.addEventListener(type, correct, true)
  return () => { for (const type of TYPES) window.removeEventListener(type, correct, true) }
}
