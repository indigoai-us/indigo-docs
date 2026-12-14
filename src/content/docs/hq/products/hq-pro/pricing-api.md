---
title: Pricing API
description: The public GET /v1/pricing endpoint returning the HQ prepaid rollover credits rate book, 16 hourly infrastructure meters, credit packs, and signup options.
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
  - `rateBookVersion`: active rate-book version string
  - `currency`: `"USD"`, `creditsPerUsd`: `1000`, `seatPriceUsd`: `0`
  - `starterCreditsPerVault`: `10000` (`$10` one-time starter grant per new vault)
  - `starterCreditsPerVaultUsd`: `10`
  - `starterCreditsNeverExpire`: `true`
  - `monthlyIncludedCredits`: `0` and `monthlyIncludedUsd`: `0` (no recurring monthly free grant)
  - `monthlyIncludedExpiresAtCycleEnd`: `true`
  - `packCreditsRollover`: `true`
  - `creditConsumptionOrder`: `"fifo_expiring_then_starter_then_oldest_rollover"` (starter credits burn before paid rollover packs)
  - `zeroBalanceBehavior`: `"pause_cloud_keep_local"`
  - `packs[]`: all 6 rollover credit packs (`starter_25`, `team_100`, `growth_500`, `business_1000`, `scale_2500`, `enterprise_5000`), each with `id`, `name`, `faceUsd`, `faceCents`, `discountPct`, `priceUsd`, `priceCents`, `creditsGranted`, `effectiveUsdPer1kCredits`, `effectiveCentsPer1k`, `rollover: true`, `validityDays: null`, and `consumptionOrder: "fifo"`
  - `skus[]`: all 16 customer-safe hourly infrastructure meters across `db`, `vault`, `compute`, and `network`, each with `skuId`, `category`, `publicName`, `publicDescription`, `unit`, `unitLabel`, `creditsPerUnit`, `listUsdPerUnit`, `creditsPerHour` (for `730`-hour continuous meters), `freeLocalAlternative`, and `optInDefaultOff`
  - `databases`: `{ expandable: true, tableCount: 5, tables: [...] }` exposing the five itemized database table meters (`db_permissions_acl`, `db_search_index`, `db_sync_audit`, `db_workspace_directory`, `db_activity_usage`)
- `signup`: `options[]` for new accounts and `selfHosted` linking to [Use HQ free, self-hosted or on-prem](/hq/guide/use-hq-for-free/)
- `usage` and `plans[]`: backward-compatible catalog metadata retained for older clients during rollout:
  - `usage.trial.newSignups: false` confirms new signups do not receive a free trial
  - `usage.domains`: custom hostname (`standardUsd: 20`) and custom base domain (`premiumUsd: 500`) add-on prices, plus `usage.domains.purchase` (`basis`, flat yearly registration fee, `renewal: "yearly"`, `chargedBeforeRenewal: true`; domain purchases are final, as stated in `billingRules` under `domain-purchase`)
- `billingRules`: machine-readable summary of billing rules including final domain purchases (`"Purchases are final."`)

Every number is generated directly from the live billing rate book, so API responses match what HQ debits. New fields are added without breaking existing keys.

## Example (`prepaid` payload)

Shortened example of the `prepaid` object returned by `GET /v1/pricing`:

```json
{
  "prepaid": {
    "schemaVersion": "hq-prepaid-pricing.v2",
    "rateBookVersion": "hq-infra-rate-book.v2@2027-01-01",
    "currency": "USD",
    "creditsPerUsd": 1000,
    "seatPriceUsd": 0,
    "starterCreditsPerVault": 10000,
    "starterCreditsPerVaultUsd": 10,
    "starterCreditsNeverExpire": true,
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
        "validityDays": null,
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
        "validityDays": null,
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
        "validityDays": null,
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
        "validityDays": null,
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
        "validityDays": null,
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
        "validityDays": null,
        "consumptionOrder": "fifo"
      }
    ],
    "skus": [
      {
        "skuId": "db_permissions_acl",
        "category": "db",
        "publicName": "Permissions and Access Table",
        "publicDescription": "File, folder, and role permission checks across shared workspaces",
        "unit": "10k_rcu_eq",
        "unitLabel": "10k ops",
        "creditsPerUnit": 6.25,
        "listUsdPerUnit": 0.00625,
        "freeLocalAlternative": "Local machine filesystem permissions",
        "optInDefaultOff": false
      },
      {
        "skuId": "vault_storage",
        "category": "vault",
        "publicName": "Encrypted Vault Storage",
        "publicDescription": "Versioned encrypted workspace files stored in HQ Cloud",
        "unit": "gb_month",
        "unitLabel": "GB-month",
        "creditsPerUnit": 115,
        "creditsPerHour": 0.1575,
        "listUsdPerUnit": 0.115,
        "freeLocalAlternative": "Your local disk or private Git repository",
        "optInDefaultOff": false
      },
      {
        "skuId": "compute_standard_4gb",
        "category": "compute",
        "publicName": "Cloud Machine, Standard (4 GB)",
        "publicDescription": "2 vCPU, 4 GB RAM for standard team bots and background workers",
        "unit": "box_month",
        "unitLabel": "box-month (730h; 303.79 cr/hr)",
        "creditsPerUnit": 221770,
        "creditsPerHour": 303.79,
        "listUsdPerUnit": 221.77,
        "freeLocalAlternative": "Run locally or on your own Linux host",
        "optInDefaultOff": true
      }
    ],
    "databases": {
      "expandable": true,
      "tableCount": 5
    }
  }
}
```

## Errors

If the billing catalog cannot be loaded, the endpoint returns `503` (`PRICING_UNAVAILABLE`). It never returns a partial statement.
