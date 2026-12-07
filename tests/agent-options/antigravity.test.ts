import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { AGENT_OPTIONS, EXCLUDED_AGENT_OPTIONS } from '../../src/shared/agent-options'
import { readAgentOption, writeAgentOption } from '../../src/shared/agent-option-command'

const option = (flag: string) => AGENT_OPTIONS.find(o => o.agent === 'antigravity' && o.flag === flag)!

it('oferece pular as permissões do Antigravity, marcado como perigo', () => {
  const skip = option('--dangerously-skip-permissions')
  expect(skip.risk).toBe('danger')
  expect(writeAgentOption('agy', skip, [])).toBe('agy --dangerously-skip-permissions')
  expect(writeAgentOption('agy --dangerously-skip-permissions', skip, null)).toBe('agy')
})
it('escolhe modo e retoma conversa pelos aliases', () => {
  expect(writeAgentOption('agy', option('--mode'), ['plan'])).toBe('agy --mode plan')
  expect(readAgentOption('agy -r abc', option('--conversation'))).toEqual(['abc'])
})

const available = spawnSync('/bin/sh', ['-c', 'command -v agy'], { stdio: 'ignore' }).status === 0
it.skipIf(!available)('o catálogo acompanha as flags instaladas (requer agy no PATH)', () => {
  const home = mkdtempSync(join(tmpdir(), 'palco-agy-help-'))
  try {
    const result = spawnSync('agy', ['--help'], { env: { ...process.env, HOME: home, XDG_CONFIG_HOME: home }, cwd: home, encoding: 'utf8', timeout: 15000 })
    const help = `${result.stdout}${result.stderr}`.split('Available subcommands:')[0]!
    const installed = [...help.matchAll(/^ {2}(--?[a-z][\w-]*)/gm)].map(m => m[1]!).sort()
    expect(installed.length).toBeGreaterThan(10)
    const catalog = [...AGENT_OPTIONS, ...EXCLUDED_AGENT_OPTIONS].filter(o => o.agent === 'antigravity').flatMap(o => [o.flag, ...o.aliases]).sort()
    expect(catalog).toEqual(installed)
  } finally { rmSync(home, { recursive: true, force: true }) }
})
