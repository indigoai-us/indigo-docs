---
title: "HQ Pro: Vault, Teams & Identity"
description: The HQ Pro backend for encrypted vault storage with capability-based access, companies and memberships, shared identity, billing, and access.
sidebar:
  order: 1
---

> Part of the split [HQ ecosystem](/hq/architecture/2-ecosystem/). HQ Pro is the cloud backend that the [hq-console](/hq/products/hq-console/) admin UI and the [hq-deploy](/hq/products/hq-deploy/introduction/) data plane both build on.

**HQ Pro** is the team and identity backend for HQ. It provisions shared identity, stores secrets and files in an encrypted cloud vault, and runs the team platform that turns a solo HQ into a multi-member organization.

## What it provides

- **Vault and capability-based access.** Encrypted vault storage with a deny-all default, dedicated vault encryption keys, and short-lived scoped credentials. Access is granted as narrow, time-bound capabilities rather than broad credentials. This is what the [hq-secrets](/hq/products/capabilities/hq-secrets/) and [hq-share](/hq/products/capabilities/hq-share/) CLI capabilities operate against.
- **Shared identity.** One central identity directory that every cloud app trusts: `hq-console` signs in against it (OIDC) and `hq-deploy` verifies tokens minted by it. Neither runs its own user store.
- **Companies and memberships.** Companies, members, and roles (`owner`, `admin`, `member`, `guest`).
- **Sign-in.** Google and Microsoft accounts, federated through shared sign-in. There is no email-and-password sign-up.
- **Install.** New users install the HQ desktop app (macOS and Windows) from [hqforwork.com/install](https://www.hqforwork.com/install).

## In this section

- [Joining a company](/hq/products/hq-pro/access/): owner and admin invites, and the demo-gated request flow for the demo sandbox
- [Billing and usage](/hq/products/hq-pro/billing-and-usage/): prepaid rollover credits, the one-time 10K ($10) starter grant, Published Add-Ons, Metered Variable Services, auto-reload caps, and cloud machines
- [Moving to prepaid rollover credits](/hq/products/hq-pro/moving-to-usage-pricing/): Option A transition with 100% paid-cycle conversion and a 20% migration bonus
- [Pricing API](/hq/products/hq-pro/pricing-api/): the public `GET /v1/pricing` statement
- [Setup channel lifecycle](/hq/products/hq-pro/setup-channel-lifecycle/): #setup → company → cloud → billing → first agent in the desktop app

## Related capabilities

- [hq-secrets](/hq/products/capabilities/hq-secrets/): schema-driven secret access against the vault
- [hq-share](/hq/products/capabilities/hq-share/): single-use vault share-session links
