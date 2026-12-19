---
title: Setup channel lifecycle
description: Create a company, turn on cloud, set up billing, and create the first agent inside the desktop app, with no console or CLI required.
sidebar:
  order: 8
---

The desktop app's pinned **#setup** channel is the front door for a new HQ company. Four server-stamped cards walk an owner from an empty account to a first agent that replies in its own channel. Members can watch; only people with the right capability can act.

This is the path a brand-new client takes after signup. The console stays the admin surface for board, knowledge, policies, skills, workers, vault, and fleet.

## The four cards

Cards are `lifecycle_card` messages (v1). The server sets them; clients cannot mint one through the ordinary message route. Each read is stamped with `viewer.canAct`. The same action posted twice with the same `idempotencyKey` returns the first result and does no second side effect.

| Step | Where | Card | Who can act |
| --- | --- | --- | --- |
| 1. Create company | #setup | `create_company` | The signed-in person |
| 2. Activate cloud | Company channel | `activate_cloud` | Owner |
| 3. Plan and billing | Company channel | `upgrade_plan` | Owner |
| 4. Create first agent | Company channel | `create_agent` | Owner, or a role with `createAgents` |

#setup also holds a `companies_summary` card after the first company exists. Opening a row jumps to that company's channel.

## Plan and billing

HQ Cloud runs on **Prepaid Credits** billed hourly across Published
Add-Ons (Cloud Bots, Meeting Capture, opt-in Hosted AI) and Metered Variable
Services (Workspace and Sync), with zero seat fees, zero monthly retainers, and
zero free trials. Every new cloud vault gets 10,000 starter credits ($10),
with no recurring monthly free credits, and credit packs run from 25,000
credits ($25) up to 5,000,000 credits ($5,000 of credits for $4,000, 20% off).
Once HQ moves to 30-day credit expiry, new credits expire 30 days after you buy
or receive them, and credits you hold with no end date when it starts never
expire. See
[Billing and usage](/hq/products/hq-pro/billing-and-usage/). Teams that need
custom invoicing or private deployments can book a setup call instead.

Agents are available on every account a la carte: self-run bots are `$0`, and a
hosted Cloud Machine draws hourly from your prepaid credit balance (requiring a
card or funded balance before creation).

### Workspaces transitioning from earlier plans

Existing paying workspaces move to Prepaid Credits under Option A:
`100%` of your current paid billing cycle converts into credits plus a
`20%` migration bonus (at least `$25` in credits), retiring legacy flat plans
and monthly retainers. Auto-reload stays off until a company owner or admin confirms a
refill pack and monthly hard cap (or **No monthly cap**) in one click. See
[Moving to prepaid credits](/hq/products/hq-pro/moving-to-usage-pricing/).

Legacy Starter and Workforce flat plans are closed to new signups. Creating a
hosted agent does not require a flat plan.

## First agent

Step 4 is optional and available on every account. Hosted Cloud Machines bill
hourly from prepaid credits based on machine size and require a card
or funded balance before creation. Self-run bots are free (`$0`). See
[Agent sizes and billing](/hq/products/fleet-agents/sizes-and-billing/).

## Agent channel

Submitting create-agent mints the agent and an invite-only company-scoped channel immediately. Setup finishes in that channel: a locked composer while the machine is provisioning, then the agent's first message. Agent settings live in the existing agent-detail side pane, with no separate agent settings tab.

## Company channel tabs

Each company channel header is **Chat · Atlas · Team · Settings**.

- **Chat** is the feed (lifecycle cards plus ordinary messages).
- **Team** is humans (roles and invite-by-email), agents (resize / remove / spend), and permissions (who can create agents, who can invite). Defaults: create-agents **Owner only**, invite **Everyone**. Members see values without controls. Removing an agent or changing an owner role is a second click in the row, never a modal.
- **Integrations** is not a channel tab. Apps are connected only in the HQ console, on the company's Integrations page; in the desktop app, the company's **More → Integrations** entry opens that page in the system browser.
- **Settings** is identity, plan and billing, cloud, and the danger zone. Wallpaper is stored on the company and drives the channel hero. Members see General read-only.
- **Atlas** is a read-only map of the company's people and agents.

Everything an agent or a session can do (knowledge, policies, projects, branding beyond wallpaper) stays out of these tabs.

## Who can act

`viewer.canAct` is computed per card. The action route enforces the same check (403). A member can sit in the company channel and see setup progress without being able to pay, invite, or create agents unless a permission grants it.

## What this is not

- No per-company hosted owner agent.
- No rebuild of checkout or invoices in-app (Stripe hosted stays).
- The console is not removed.
- Setup-agent autocreate stays off.
