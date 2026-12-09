// @vitest-environment happy-dom
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NOTE_FORMAT_EVENT, toggleTask } from '../src/renderer/src/canvas/contextual'
import { wordDelete } from '../src/renderer/src/nodes/word-delete'
import { emptyWorkspace, mountApp, type Harness } from './helpers/app-harness'
import type { Workspace } from '../src/shared/model'

let app: Harness | undefined
afterEach(async () => { await app?.unmount(); app = undefined })

const withNote = (content: string): Workspace => ({ ...emptyWorkspace(), nodes: { n1: { id: 'n1', kind: 'note', floorId: null, name: 'N', content, render: 'markdown', pos: { x: 0, y: 0 }, size: { w: 300, h: 200 } } } }) as Workspace

describe('caixinhas nas notas', () => {
  it('marca e desmarca só a caixinha escolhida, pulando blocos de código', () => {
    const text = '- [ ] a\n```\n- [ ] código\n```\n- [x] b'
    expect(toggleTask(text, 1)).toBe('- [ ] a\n```\n- [ ] código\n```\n- [ ] b')
    expect(toggleTask(text, 0)).toBe('- [x] a\n```\n- [ ] código\n```\n- [x] b')
  })
  it('clicar na caixinha formatada grava a marca sem abrir o editor', async () => {
    const patch = vi.fn(async () => {})
    app = await mountApp({ workspace: withNote('- [ ] leite'), api: { 'node.patch': patch } })
    const box = app.host.querySelector<HTMLInputElement>('.note-preview input')!
    // O mousedown seleciona o cartão e redesenha: o mesmo input precisa continuar lá para o clique valer.
    await act(async () => { box.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })) })
    expect(app.host.querySelector('.note-preview input')).toBe(box)
    await act(async () => { box.click() })
    expect(patch).toHaveBeenCalledWith('n1', { content: '- [x] leite' })
    expect(app.host.querySelector('.note-text')).toBeNull()
  })
  it('inserir tarefa funciona com a nota formatada e fechada', async () => {
    const patch = vi.fn(async () => {})
    app = await mountApp({ workspace: withNote('lista'), api: { 'node.patch': patch } })
    let unhandled = true
    await act(async () => { unhandled = app!.host.querySelector('.note-wrap')!.dispatchEvent(new CustomEvent(NOTE_FORMAT_EVENT, { detail: { command: { kind: 'task' } }, cancelable: true })) })
    expect(unhandled).toBe(false)
    expect(patch).toHaveBeenCalledWith('n1', { content: 'lista\n- [ ] ' })
    const area = app.host.querySelector<HTMLTextAreaElement>('.note-text')!
    expect([area.selectionStart, area.selectionEnd]).toEqual([area.value.length, area.value.length])
  })
})

describe('Ctrl+Backspace no terminal', () => {
  const key = (type: string, init: KeyboardEventInit) => new KeyboardEvent(type, { key: 'Backspace', cancelable: true, ...init })
  it('envia ESC+DEL uma vez e segura os outros eventos da tecla', () => {
    const write = vi.fn()
    for (const type of ['keydown', 'keypress', 'keyup']) expect(wordDelete(key(type, { ctrlKey: true }), write)).toBe(true)
    expect(write.mock.calls).toEqual([['\x1b\x7f']])
  })
  it('Backspace puro segue para o terminal', () => { expect(wordDelete(key('keydown', {}), vi.fn())).toBe(false) })
})
