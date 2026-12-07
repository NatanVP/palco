---
name: palco-memoria
description: Use quando o usuário pedir para instalar, conferir, consertar ou ligar o ai-memory (memória compartilhada) e o Graphify (grafo do código) nos agentes do canvas (Claude Code, Codex, OpenCode, Antigravity/agy ou outro), ou quando um agente não enxergar a memória ou o grafo que os outros enxergam.
user-invocable: true
---

# Memória e grafo compartilhados entre os agentes

O `ai-memory` (servidor local de memória) e o `graphify` (grafo do código) são programas de terceiros, separados do palco. Nada aqui vem embutido: confira o que já existe e instale só o que faltar, com aprovação do usuário.

Nunca imprima arquivos de configuração ou credencial inteiros, e mascare tokens na saída dos comandos.

## 1. Conferir

| O quê | Comando |
|---|---|
| Programas | `command -v ai-memory graphify graphify-mcp` |
| Servidor de memória | `ai-memory status` |
| Captura por agente, no projeto atual | `ai-memory doctor` |
| Claude Code | `claude mcp list` |
| Codex | `codex mcp list` |
| Antigravity | `agy mcp list` |

No OpenCode 2, `opencode mcp list` pode dizer que não há nada; confira as linhas `mcp connected` no log dele.

## 2. Instalar o que falta

- Graphify: `uv tool install "graphifyy[mcp]"`
- ai-memory: instale pela distribuição oficial do projeto.

## 3. Ligar cada agente

Memória (`<agente>`: `claude-code`, `codex`, `open-code`, `antigravity-cli`...). Mostre o plano antes de aplicar; o `setup` registra o MCP, os hooks e as skills `ai-memory-*` daquele agente.

```sh
ai-memory setup --plan --agent <agente>
ai-memory setup --yes  --agent <agente>
```

Se o servidor já roda, acrescente `--no-service`.

Grafo: gere o do projeto com `graphify update <raiz>` e registre o `graphify-mcp` como servidor MCP stdio, apontando para `<raiz>/graphify-out/graph.json` (veja `graphify-mcp --help`). Quem tiver um wrapper próprio que escolhe o grafo pela pasta atual, registra o wrapper.

## 4. Provar

Reinicie o agente e peça a ele as ferramentas `memory_status` (ai-memory) e `graph_stats` (Graphify). Sem resposta das duas, não está pronto.

No `agy -p`, ferramentas MCP são negadas porque não há como pedir permissão: teste numa sessão interativa.
