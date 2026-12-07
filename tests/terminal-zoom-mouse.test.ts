// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest'
import { correctZoomedMouse } from '../src/renderer/src/nodes/zoom-mouse'

/** Tela do xterm com 800x400 de layout, desenhada em (100, 50) com o zoom dado. */
function terminal(zoom: number) {
  const host = document.createElement('div')
  const screen = document.createElement('div')
  screen.className = 'xterm-screen'
  Object.defineProperty(screen, 'offsetWidth', { value: 800 })
  Object.defineProperty(screen, 'offsetHeight', { value: 400 })
  screen.getBoundingClientRect = () => ({ left: 100, top: 50, width: 800 * zoom, height: 400 * zoom }) as DOMRect
  host.append(screen)
  document.body.append(host)
  return { host, screen }
}

/** Coordenadas que um ouvinte do próprio xterm receberia. */
function seen(target: EventTarget, type: string, x: number, y: number) {
  let got: [number, number] | null = null
  const listen = (e: Event): void => { got = [(e as MouseEvent).clientX, (e as MouseEvent).clientY] }
  target.addEventListener(type, listen)
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0 }))
  target.removeEventListener(type, listen)
  return got
}

let off: (() => void) | undefined
afterEach(() => { off?.(); document.body.innerHTML = '' })

describe('mouse no terminal com zoom', () => {
  it('converte a posição da tela para a posição sem zoom', () => {
    const { host, screen } = terminal(0.5)
    off = correctZoomedMouse(host)
    expect(seen(screen, 'mousedown', 150, 150)).toEqual([200, 250])
  })

  it('continua corrigindo o arrasto que sai do terminal e para ao soltar', () => {
    const { host, screen } = terminal(2)
    off = correctZoomedMouse(host)
    seen(screen, 'mousedown', 300, 250)
    expect(seen(document, 'mousemove', 500, 450)).toEqual([300, 250])
    expect(seen(document, 'mouseup', 500, 450)).toEqual([300, 250])
    expect(seen(document, 'mousemove', 500, 450)).toEqual([500, 450])
  })

  it('não mexe em eventos de fora nem no menu de contexto', () => {
    const { host, screen } = terminal(0.5)
    off = correctZoomedMouse(host)
    expect(seen(document.body, 'mousedown', 150, 150)).toEqual([150, 150])
    expect(seen(screen, 'contextmenu', 150, 150)).toEqual([150, 150])
  })
})
