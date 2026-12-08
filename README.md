# builtin.codex

Codex integration for Lvce Editor. It lists local Codex sessions, shows their
status and transcript, and can start or interrupt sessions through
`codex app-server`.

The composer works like the Codex VS Code extension. Type `/` for slash
commands: `/status` shows account rate limits, `/model` and `/reasoning`
choose the model and reasoning effort for new sessions, and `/init` asks Codex
to write an `AGENTS.md`. Commands that need features Lvce Editor does not have
yet report that they are unavailable. The toolbar shows the access mode and
model from `codex app-server` configuration.

The extension is split into an isolated web worker for UI and session state and
a small Node RPC package for spawning and communicating with Codex.

This repository also contains `builtin.claude`, a basic Claude Code chat view.
It sends prompts to the local `claude` CLI in print mode
(`claude -p --output-format stream-json`), shows the streamed output as plain
text, and can stop a running prompt. Set `claude.path` to use a different
executable.

| Package                     | Contents                                 |
| --------------------------- | ---------------------------------------- |
| `packages/extension`        | Codex extension (`builtin.codex`)        |
| `packages/node`             | Codex app-server node process            |
| `packages/e2e`              | Codex e2e tests                          |
| `packages/claude-extension` | Claude Code extension (`builtin.claude`) |
| `packages/claude-node`      | Claude CLI node process                  |
| `packages/claude-e2e`       | Claude Code e2e tests                    |

## Development

```sh
npm ci
npm run build
npm test
```

`npm run build:claude` packages the Claude extension as
`claude-extension.tar.br`.
