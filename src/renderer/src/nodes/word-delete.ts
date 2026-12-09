/**
 * Ctrl+Backspace apaga a palavra: o xterm manda um byte que os agentes tratam como apagar uma letra,
 * então o terminal envia ESC+DEL (o mesmo do Alt+Backspace). Devolve true quando a tecla é dele.
 */
export function wordDelete(e: KeyboardEvent, write: (data: string) => void): boolean {
  if (e.key !== 'Backspace' || !e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return false
  if (e.type === 'keydown') { e.preventDefault(); write('\x1b\x7f') }
  return true
}
