---
title: HQ anywhere
description: Install HQ for Claude Code, Codex, and Google Antigravity, connect hosted MCP clients, and check or remove your setup.
---

HQ Anywhere connects Claude Code, Codex, Google Antigravity, ChatGPT, and Grok to your HQ context. Claude Code, Codex, and Antigravity use local HQ components. ChatGPT and Grok connect to the hosted HQ MCP service.

HQ Anywhere is available when the `hq-anywhere-runtime` rollout switch is enabled for your account. The switch is an administrator kill switch.

You turn HQ Anywhere on or off yourself in HQ Desktop. You can opt in during setup, or later in **Settings > General > HQ Anywhere**. The HQ background service picks up the change within a minute; you do not need to restart anything. If the CLI reports that HQ Anywhere is unavailable, check that the setting is on and ask your HQ administrator whether rollout is enabled for your account.

## Install

You can run the install command from any folder. It uses the HQ checkout you set up with HQ Desktop; to use a different checkout, add `--hq-root <directory>`. Use `--dry-run` to review local file and configuration changes before installing.

### Claude Code with direct hooks

```bash
hq install --global --runtime claude
```

Direct mode adds the HQ instructions, skills, hooks, and MCP server to your Claude Code user setup. It records the previous settings so the global install can be removed later. Direct mode is the default. Skills that belong to one company are not added to your global setup, so they never show up in another company's folders.

### Claude Code with the plugin

This command installs the published HQ plugin from the HQ marketplace.

```bash
hq install --global --runtime claude --via plugin
```

Plugin mode records its marketplace in your user settings and is for Claude Code only.

### Codex

```bash
hq install --global --runtime codex
```

This adds HQ instructions, skills, hooks, and the MCP server to your Codex user setup. Existing unrelated settings are preserved. The install records the previous configuration so it can be restored during uninstall.

This command installs the published HQ Anywhere Codex pack.

```bash
hq install @indigoai-us/hq-anywhere
```

The command fetches the pack from the `indigoai-us/hq-packages` repository. It adds the pack's skills, Codex hook adapter, and HQ MCP registration.

### Google Antigravity

```bash
hq install --global --runtime antigravity
```

If Antigravity is installed, `hq install --global --runtime claude` and `--runtime codex` also set it up.

This adds two things to your Antigravity user setup:

- A global HQ rule at `~/.gemini/config/rules/hq.md` with `trigger: always_on`, so every Antigravity session loads the HQ instructions.
- An `hq` entry in `~/.gemini/config/mcp_config.json` that registers the local HQ MCP server. Other MCP servers in that file are left as they are.

Inside an HQ folder, Antigravity also reads the HQ charter through `AGENTS.md`, the always-on rule in `.agents/rules/`, HQ skills in `.agents/skills/` (which appear as slash commands), and native Rust `hq-hook` guard registrations stored workspace-locally in `<hqRoot>/.agents/hooks.json` (managed by `hq reindex`, never duplicated in user-global `~/.gemini/config/hooks.json`). Those hooks enforce `SessionStart`, `PreToolUse`, `PostToolUse`, and `Stop` (when Stop compatibility holds) for company scope, secret guards, Work Mesh lifecycle, and policy reminders.

Run `hq doctor` from any folder to confirm that Antigravity is detected and the MCP server is registered, or run `bash core/scripts/check-hq-hooks.sh --root "$PWD" --require-ledger` from an HQ workspace root to verify live hook firing.

Remaining Antigravity hook gaps (documented in `.agents/rules/hq.md`):

- `UserPromptSubmit`, `PreCompact`, `SessionEnd`, `SubagentStart`, `SubagentStop`, and `Notification` do not have 1:1 Antigravity hook events (`PreInvocation` and `PostInvocation` are not mapped), so read relevant policies under `companies/<company>/policies/` and repo `.claude/policies/` directly when entering a company or repo.
- `PostToolUse` runs side effects only and cannot block or inject context back into the conversation.
- Opaque tools (`run_workflow`, `swarm`, `define_subagent`, and `manage_task` with `Action: "send_input"`) fail closed on `PreToolUse`.

Google's documentation: [Rules](https://antigravity.google/docs/rules), [MCP](https://antigravity.google/docs/mcp), [Skills](https://antigravity.google/docs/skills).

### ChatGPT

```bash
hq install --global --runtime chatgpt
```

The CLI prints the hosted HQ MCP URL and setup steps. In ChatGPT, open **Settings > Apps > Create** and add the URL as a custom MCP app. Your workspace administrator may need to enable developer mode. The CLI does not edit ChatGPT settings.

### Grok

```bash
hq install --global --runtime grok
```

The CLI prints the hosted HQ MCP URL and setup steps. In Grok, open **grok.com/connectors > New Connector > Custom**, enter the URL, and finish authentication. The CLI does not edit Grok settings.

## Link a folder to a company

Link a project folder when HQ should use a specific company context.

```bash
hq link <company> --path <folder>
```

Omit `--path` to link the current folder. You must be an active member of the company. For example.

```bash
hq link indigo --path ~/src/my-project
```

HQ uses an explicit folder link to resolve its company context. If a folder has no company link, HQ uses your personal context; it does not guess a company. Use `hq link --list` to review linked folders and `hq unlink --path <folder>` to remove a link.

## Check the installation

Run the Anywhere checks from any folder.

```bash
hq doctor --only anywhere
```

The Anywhere family includes the `anywhere.runtime-health` row. It reports hqd reachability, the runtime flag, current folder binding, daemon version and uptime when supported, and Unix socket ownership and permissions. If hqd is unreachable on Unix, the suggested command is `hq daemon install` when no service is installed or `hq daemon restart --daemon` when it is installed. An older daemon without the health operation or a Unix socket that is not confirmed user-only also suggests a restart. On Windows, an unreachable daemon reports the connect error it actually saw: hqd is not running (run `hq daemon status`), access to the named pipe was denied, the pipe does not exist, or hqd did not answer. Each case names `hq daemon status` or `hq daemon restart --daemon` as the next step. Other rows check install mode, the HQ pointer, linked-folder registry, daemon service, CLI/daemon version match, heartbeat, Claude and Codex MCP registrations, skill links, and host-managed ChatGPT and Grok connectors. Each actionable row includes its repair command.

Check the local MCP registrations separately with this command.

```bash
hq mcp status
```

This reports HQ MCP servers in Claude Code and Codex, including missing or unhealthy registrations and configuration drift. It does not display secret values. ChatGPT and Grok use hosted connectors, so their settings are managed in the host applications.

## Uninstall

Remove a Claude Code global install with this command.

```bash
hq uninstall --global --runtime claude
```

This removes the HQ direct setup or the HQ plugin installed by the CLI and restores saved settings where possible.

Remove a Codex global install with this command.

```bash
hq uninstall --global --runtime codex
```

This removes the HQ Codex setup and restores saved settings where possible.

The CLI cannot remove hosted connectors. In ChatGPT, remove the HQ app from **Settings > Apps**. In Grok, remove the HQ connector from **grok.com/connectors**.

## Host capabilities

| Host | Resolve company | Knowledge search | Journal append | Worker dispatch | Setup |
| --- | --- | --- | --- | --- | --- |
| Claude Code | Local folder link | Local HQ daemon | Local HQ daemon | Local HQ daemon | `hq install --global --runtime claude` |
| Codex | Local folder link | Local HQ daemon | Local HQ daemon | Local HQ daemon | `hq install --global --runtime codex` |
| Google Antigravity | Global rule + MCP entry + workspace-local Rust `hq-hook` (`<hqRoot>/.agents/hooks.json`) | Local HQ daemon | Local HQ daemon | Local HQ daemon; native `SessionStart`/`PreToolUse`/`PostToolUse`/`Stop` hooks (no `UserPromptSubmit` yet) | `hq install --global --runtime antigravity` |
| ChatGPT | Cloud membership tools; no local repo resolution | Cloud-only | Cloud-only | Local daemon-backed only; unavailable through the remote connector | ChatGPT web, Settings > Apps > Create, hosted HQ MCP URL |
| Grok | Cloud membership tools; no local repo resolution | Cloud-only | Cloud-only | Local daemon-backed only; unavailable through the remote connector | grok.com/connectors > New Connector > Custom, hosted HQ MCP URL |

ChatGPT and Grok do not register a local MCP server. Worker dispatch and local repo resolution are not available through their hosted connector.
