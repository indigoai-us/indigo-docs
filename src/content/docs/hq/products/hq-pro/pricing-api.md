---
title: Pricing API
description: The public GET /v1/pricing endpoint returning HQ's prepaid credit packs, Published Add-Ons, Metered Variable Services categories, and signup options.
sidebar:
  order: 9
---

`GET /v1/pricing` on the HQ API returns one machine-readable statement of current HQ pricing. It requires no authentication, is read-only, and is cacheable for five minutes (`Cache-Control: public, max-age=300`).

## Response structure

The JSON body includes:

- `version` and `generatedAt`
- `currency` (`usd`) and `interval` (`month`)
- `prepaid` (schema version `hq-prepaid-pricing.v2`):
  - `schemaVersion`: `"hq-prepaid-pricing.v2"`
  - `rateBookVersion`: active pricing version identifier
  - `currency`: `"USD"`, `creditsPerUsd`: `1000`, `seatPriceUsd`: `0`
  - `starterCreditsPerVault`: `10000` (`$10` one-time starter grant per new vault)
  - `starterCreditsPerVaultUsd`: `10`
  - `creditExpiryActive`: `false` until HQ turns on 30-day credit expiry, and `true` after. Once it is `true`, the validity fields below describe credits bought or granted from then on. Credits held with no end date when 30-day expiry starts never expire.
  - `starterCreditsNeverExpire`: `false` in both states. This is the API's literal field name, and the expiry rules below describe how starter credits actually behave.
  - `starterCreditsValidityMonths` and `creditValidityMonths`: `12` while `creditExpiryActive` is `false`, and `null` once it is `true` (read the `*ValidityDays` fields instead)
  - `starterCreditsValidityDays` and `creditValidityDays`: `365` while `creditExpiryActive` is `false`, and `30` once it is `true` (credits bought or granted from then on expire 30 days after purchase or grant)
  - `monthlyIncludedCredits`: `0` and `monthlyIncludedUsd`: `0` (no recurring monthly free grant)
  - `monthlyIncludedExpiresAtCycleEnd`: `true`
  - `packCreditsRollover`: `true` while `creditExpiryActive` is `false`, and `false` once it is `true`
  - `creditConsumptionOrder`: `"fifo_expiring_then_starter_then_oldest_rollover"` (credits that expire soonest are used first)
  - `zeroBalanceBehavior`: `"pause_cloud_keep_local"`
  - `packs[]`: all 6 credit packs (`starter_25`, `team_100`, `growth_500`, `business_1000`, `scale_2500`, `enterprise_5000`), each with `id`, `name`, `faceUsd`, `faceCents`, `discountPct`, `priceUsd`, `priceCents`, `creditsGranted`, `effectiveUsdPer1kCredits`, `effectiveCentsPer1k`, `rollover` (`true` while `creditExpiryActive` is `false`, `false` once it is `true`), `validityMonths` and `validityDays` (`12` and `365` while `creditExpiryActive` is `false`; `null` and `30` once it is `true`), and `consumptionOrder: "fifo"`
  - `categories[]`: 6 customer-facing usage categories covering Published Add-Ons (`Cloud Bots`, `Meetings`, `Hosted AI`) and dynamic Metered Variable Services (`Team Sync & Activity`, `Cloud Storage`, `Workspace Security`)
  - `skus[]`: 6 Published Add-On headline SKUs (4 Cloud Machine tiers, with Personal `$100/mo`, Standard `$200/mo`, Power currently `$364.32/mo` transitioning to `$400/mo` on `2026-12-21T00:00:00Z`, and Dev currently `$692.95/mo` transitioning to `$800/mo` on `2026-12-21T00:00:00Z`, plus `meeting_capture_bot` at `$1.00/bot-hour` and opt-in `managed_ai_passthrough`). Core workspace and sync infrastructure services are metered dynamically in credits.
- `signup`: `options[]` for new accounts and `selfHosted` linking to [Use HQ free, self-hosted or on-prem](/hq/guide/use-hq-for-free/)
- `usage`, `agentRungs`, and `addOns`: aligned to the same Cloud Machine ladder (Personal `$100/mo`, Standard `$200/mo`, Power currently `$364.32/mo` transitioning to `$400/mo` and Dev currently `$692.95/mo` transitioning to `$800/mo` on `2026-12-21T00:00:00Z`), `$1.00/bot-hour` meeting capture rate, `includedUsd: 0`, and `usage.trial.newSignups: false`:
  - `usage.domains`: custom hostname (`standardUsd: 20`) and custom base domain (`premiumUsd: 500`) add-on prices, plus `usage.domains.purchase` (`basis`, flat yearly registration fee, `renewal: "yearly"`, `chargedBeforeRenewal: true`; domain purchases are final)
- `billingRules`: machine-readable summary of billing rules

Every number is generated directly from the live billing rate book, so API responses match what HQ debits.

### Rollout timing notes

- **Pre-Dec-21 Power/Dev rate schedule:** Personal (`$100/mo`) and Standard (`$200/mo`) rates are live immediately. Until `2026-12-21T00:00:00Z`, the live rate book applies the current **Power (8 GB)** (`compute_pro_8gb`, `$364.32/mo`) and **Dev (16 GB)** (`compute_power_16gb`, `$692.95/mo`) rates to all workspaces (not only existing boxes), transitioning all workspaces to `$400/mo` and `$800/mo` at **`2026-12-21T00:00:00Z`**.
- **Credit expiry:** HQ is moving to 30-day credit expiry. `creditExpiryActive` is `false` until it starts and `true` after. Once it starts, credits bought or granted from then on, including packs, starter credits and admin grants, expire 30 days after purchase or grant (`creditValidityDays: 30`), and HQ uses the ones that expire soonest first. Credits held with no end date when 30-day expiry starts never expire. Before any credits expire, HQ shows you a notice in the app at least 7 days ahead.
- **Meeting Capture rate schedule:** Meeting Capture currently bills at `$1.00/bot-hour` (`1,000` credits/hr); the `$2.00/bot-hour` (`2,000` credits/hr) rate applies only after an announced effective date.

### Credit expiry fields, before and after

While `creditExpiryActive` is `false`, as the API returns today:

```json
{
  "creditExpiryActive": false,
  "starterCreditsNeverExpire": false,
  "starterCreditsValidityMonths": 12,
  "creditValidityMonths": 12,
  "starterCreditsValidityDays": 365,
  "creditValidityDays": 365,
  "packCreditsRollover": true,
  "packs": [
    { "id": "starter_25", "rollover": true, "validityMonths": 12, "validityDays": 365 }
  ]
}
```

The 12-month figure is what the price list publishes today, while credits bought before 30-day expiry starts are stored with no end date and do not expire.

Once `creditExpiryActive` is `true`, for credits bought or granted from then on:

```json
{
  "creditExpiryActive": true,
  "starterCreditsNeverExpire": false,
  "starterCreditsValidityMonths": null,
  "creditValidityMonths": null,
  "starterCreditsValidityDays": 30,
  "creditValidityDays": 30,
  "packCreditsRollover": false,
  "packs": [
    { "id": "starter_25", "rollover": false, "validityMonths": null, "validityDays": 30 }
  ]
}
```

## Example (`prepaid` payload)

Shortened example of the `prepaid` object returned by `GET /v1/pricing` while `creditExpiryActive` is `false`:

```json
{
  "prepaid": {
    "schemaVersion": "hq-prepaid-pricing.v2",
    "rateBookVersion": "<active-version>",
    "currency": "USD",
    "creditsPerUsd": 1000,
    "seatPriceUsd": 0,
    "starterCreditsPerVault": 10000,
    "starterCreditsPerVaultUsd": 10,
    "creditExpiryActive": false,
    "starterCreditsNeverExpire": false,
    "starterCreditsValidityMonths": 12,
    "creditValidityMonths": 12,
    "starterCreditsValidityDays": 365,
    "creditValidityDays": 365,
    "monthlyIncludedCredits": 0,
    "monthlyIncludedUsd": 0,
    "monthlyIncludedExpiresAtCycleEnd": true,
    "packCreditsRollover": true,
    "creditConsumptionOrder": "fifo_expiring_then_starter_then_oldest_rollover",
    "zeroBalanceBehavior": "pause_cloud_keep_local",
    "packs": [
      {
        "id": "starter_25",
        "name": "Starter Pack",
        "faceUsd": 25,
        "faceCents": 2500,
        "discountPct": 0,
        "priceUsd": 25,
        "priceCents": 2500,
        "creditsGranted": 25000,
        "effectiveUsdPer1kCredits": 1,
        "effectiveCentsPer1k": 100,
        "rollover": true,
        "validityMonths": 12,
        "validityDays": 365,
        "consumptionOrder": "fifo"
      },
      {
        "id": "team_100",
        "name": "Team Pack",
        "faceUsd": 100,
        "faceCents": 10000,
        "discountPct": 0,
        "priceUsd": 100,
        "priceCents": 10000,
        "creditsGranted": 100000,
        "effectiveUsdPer1kCredits": 1,
        "effectiveCentsPer1k": 100,
        "rollover": true,
        "validityMonths": 12,
        "validityDays": 365,
        "consumptionOrder": "fifo"
      },
      {
        "id": "growth_500",
        "name": "Growth Pack",
        "faceUsd": 500,
        "faceCents": 50000,
        "discountPct": 5,
        "priceUsd": 475,
        "priceCents": 47500,
        "creditsGranted": 500000,
        "effectiveUsdPer1kCredits": 0.95,
        "effectiveCentsPer1k": 95,
        "rollover": true,
        "validityMonths": 12,
        "validityDays": 365,
        "consumptionOrder": "fifo"
      },
      {
        "id": "business_1000",
        "name": "Business Pack",
        "faceUsd": 1000,
        "faceCents": 100000,
        "discountPct": 10,
        "priceUsd": 900,
        "priceCents": 90000,
        "creditsGranted": 1000000,
        "effectiveUsdPer1kCredits": 0.9,
        "effectiveCentsPer1k": 90,
        "rollover": true,
        "validityMonths": 12,
        "validityDays": 365,
        "consumptionOrder": "fifo"
      },
      {
        "id": "scale_2500",
        "name": "Scale Pack",
        "faceUsd": 2500,
        "faceCents": 250000,
        "discountPct": 15,
        "priceUsd": 2125,
        "priceCents": 212500,
        "creditsGranted": 2500000,
        "effectiveUsdPer1kCredits": 0.85,
        "effectiveCentsPer1k": 85,
        "rollover": true,
        "validityMonths": 12,
        "validityDays": 365,
        "consumptionOrder": "fifo"
      },
      {
        "id": "enterprise_5000",
        "name": "Enterprise Pack",
        "faceUsd": 5000,
        "faceCents": 500000,
        "discountPct": 20,
        "priceUsd": 4000,
        "priceCents": 400000,
        "creditsGranted": 5000000,
        "effectiveUsdPer1kCredits": 0.8,
        "effectiveCentsPer1k": 80,
        "rollover": true,
        "validityMonths": 12,
        "validityDays": 365,
        "consumptionOrder": "fifo"
      }
    ],
    "categories": [
      {
        "id": "cloud_bots",
        "name": "Cloud Bots",
        "description": "Dedicated cloud machines and outposts billed hourly from your credit balance."
      },
      {
        "id": "team_sync_activity",
        "name": "Team Sync & Activity",
        "description": "File sync downloads, live workspace relay, directory lookups, activity history, and cloud search billed from credits as you use them. Local HQ stays free."
      },
      {
        "id": "cloud_storage",
        "name": "Cloud Storage",
        "description": "Encrypted cloud vault file storage billed from credits as you use it. Local HQ stays free."
      },
      {
        "id": "workspace_security",
        "name": "Workspace Security",
        "description": "Dedicated vault encryption keys, shared secrets, access permissions, and sync audit history billed from credits as you use them. Local HQ stays free."
      },
      {
        "id": "meetings",
        "name": "Meetings",
        "description": "Optional meeting capture bot billed at $1.00 per bot-hour (1,000 credits/hr)."
      },
      {
        "id": "hosted_ai",
        "name": "Hosted AI",
        "description": "Optional HQ-routed AI models and embeddings when turned on ($0 when using your own keys)."
      }
    ],
    "skus": [
      {
        "skuId": "compute_standard_4gb",
        "category": "compute",
        "publicName": "Cloud Machine, Standard (4 GB)",
        "publicDescription": "2 vCPU, 4 GB RAM for team bots, multi-user projects, and everyday automation",
        "unit": "box_month",
        "unitLabel": "box-month (730h; 273.97 cr/hr)",
        "creditsPerUnit": 200000,
        "creditsPerHour": 273.97,
        "listUsdPerUnit": 200.0,
        "freeLocalAlternative": "Run locally or on your own Linux host ($0)",
        "optInDefaultOff": true
      },
      {
        "skuId": "meeting_capture_bot",
        "category": "network",
        "publicName": "Meeting Capture Bot (Opt-In)",
        "publicDescription": "Optional call recording and transcript capture bot, off by default",
        "unit": "bot_hour",
        "unitLabel": "bot-hour",
        "creditsPerUnit": 1000,
        "listUsdPerUnit": 1.0,
        "freeLocalAlternative": "Upload local audio or paste notes ($0)",
        "optInDefaultOff": true
      }
    ]
  }
}
```

## Errors

If the billing catalog cannot be loaded, the endpoint returns `503` (`PRICING_UNAVAILABLE`). It never returns a partial statement.
