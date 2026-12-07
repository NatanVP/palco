/**
 * TUIs como a do Codex tratam um bloco que chega de uma vez como colagem, e o Enter no fim dele vira quebra de linha:
 * `/clear\r` ficava na caixa sem ser enviado. O Enter final vai numa escrita própria, depois de uma pausa.
 */
export function rawChunks(data: string): string[] {
  const head = data.slice(0, -1)
  // `ESC CR` é uma tecla só (quebra de linha em várias TUIs): não se separa.
  return data.endsWith('\r') && head !== '' && !head.endsWith('\x1b') ? [head, '\r'] : [data]
}
