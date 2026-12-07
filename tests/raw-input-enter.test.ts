import { expect, it } from 'vitest'
import { rawChunks } from '../src/main/server/raw-input'

it('manda o Enter final separado do texto, para o Codex não tratá-lo como colagem', () => {
  expect(rawChunks('/clear\r')).toEqual(['/clear', '\r'])
  expect(rawChunks('echo a\recho b\r')).toEqual(['echo a\recho b', '\r'])
})
it('deixa inteiro o que não é texto seguido de Enter', () => {
  for (const data of ['\r', '/clear', '\x1b\r', '\x1b[A', '', '\x03']) expect(rawChunks(data)).toEqual([data])
})
