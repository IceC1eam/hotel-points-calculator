# Hotel Loyalty Points Calculator | 酒店常旅客积分价值计算器

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/IceC1eam/hotel-points-calculator)](https://github.com/IceC1eam/hotel-points-calculator/releases)

[中文](README.md) | **English**

A **bilingual (ZH/EN)** hotel loyalty points value & stay return calculator covering **12 major international and China hotel groups**, built with 2026 real-world benchmarks, exact official earning/rounding rules, multi-promotion stacking, and single-file offline support.

---

## Key Features

1. **Instant Bilingual UI (ZH / EN)**: Full Chinese and English localization across all UI controls, 12 hotel programs, brand earning tiers, elite tiers, preset promotions, and calculation breakdowns, persisted automatically.
2. **3-Layer Overridable Point Valuations**: `One-Off Calculation Override` > `Global Custom Valuation (saved in localStorage)` > `2026 System Default (FX-pegged currencies auto-sync with USD/EUR rates)`.
3. **Exact Official Earning & Rounding Engine**:
   - All 8 international chains earn strictly on **pre-tax net spend in settlement currency (USD/EUR)**, with quick tax presets (`16.6%` China 5★ service+VAT, `6%` VAT, `10%` overseas, or custom);
   - Implements Wyndham's official `1,000-pt` per-stay minimum guarantee, Accor Section 7.1 standard rounding, Shangri-La whole-USD floor rounding, GHA D$ floor rounding (`min D$1` if `>0`), Hilton's 2026 `Diamond Reserve (+120%)`, and Atour's Black Gold–only `2x` rule.
4. **6 Promotion Models with Multi-Stacking**: Base points multiplier (`2x/3x`, without multiplying elite bonus), override multiplier rate packages (e.g., Jin Jiang multi-point rates), flat per-night bonus (Q1 / flash sales), flat per-stay bonus (welcome gifts / GHA cross-brand), every-N-nights bonus (repeatable or one-time), and extra % spend cashback, with minimum night thresholds and caps.
5. **Cash vs. Points Comparator**: Supports 5th Night Free, 4th Night Free, custom % award discounts, and opportunity cost of forgone cash-stay points.
6. **Per-Group State Persistence + Standalone Offline HTML**: Each of the 12 hotel groups independently remembers your elite tier, brand rate, stay price, active/custom promotions, and compare settings. Releases ship as a single self-contained `.html` file that runs offline by double-clicking.

---

## Supported Hotel Groups (12)

### International Chains (8 · Pre-Tax FX Settlement)
| Group | Program | Settlement | 2026 Default | Official Earning Highlights |
| :--- | :--- | :---: | :--- | :--- |
| Marriott | Marriott Bonvoy | USD | ¥400 / 10k | Pre-tax 10/5/2.5 pts/USD, Silver–Ambassador +10%–+75% |
| Hilton | Hilton Honors | USD | ¥260 / 10k | Pre-tax 10/5/3 pts/USD, incl. 2026 Diamond Reserve (+120%) |
| IHG | IHG One Rewards | USD | ¥336 / 10k | Pre-tax 10/5 pts/USD, Silver–Diamond +20%–+100% |
| Hyatt | World of Hyatt | USD | ¥1,050 / 10k | Pre-tax 5/2.5 pts/USD, Discoverist–Globalist +10%–+30% |
| Wyndham | Wyndham Rewards | USD | ¥450 / 10k | Pre-tax 10/5 pts/USD, **1,000-pt minimum per stay** |
| Accor | ALL - Accor Live Limitless | EUR | ¥1,460 / 10k (FX) | Pre-tax per €10 (25/12.5/10/5), Section 7.1 round, 1k pts = €20 |
| Shangri-La | Shangri-La Circle | USD | ¥4,467 / 10k (FX) | Pre-tax **whole USD floor** (1 pt/$), fixed 15 pts = $1 USD |
| GHA | GHA DISCOVERY (D$) | USD | ¥6.70 / D$ (FX) | Pre-tax 4%–7% D$ back, **floor** (`min D$1` if `>0`), D$1 = $1 USD |

### China Domestic Chains (4 · Tax-Included CNY)
| Group | Program | 2026 Default | Official Multipliers |
| :--- | :--- | :--- | :--- |
| H World | H Rewards (Huazhu) | ¥100 / 10k (100 pts = ¥1) | Star 1x / Silver 1.5x / Gold 2x / Platinum 2.5x |
| Jin Jiang | Jin Jiang Club | ¥200 / 10k (50 pts = ¥1) | Blue 1x / Silver 1.2x / Gold 1.5x / Platinum 2x (override packages supported) |
| Atour | Atour ACARD | ¥100 / 10k (100 pts = ¥1) | Member–Platinum 1x / Black Gold 2x |
| BTG Homeinns | Ru LIFE Club | ¥100 / 10k (100 Beans = ¥1) | Member 1x / Silver 1.2x / Gold 1.8x / Platinum 2.2x / Diamond 2.5x |

---

## Quick Start

### Option 1: Standalone Offline HTML (Recommended)
Download the latest `hotel-points-calculator-v*.html` from [Releases](https://github.com/IceC1eam/hotel-points-calculator/releases) and double-click to open directly in any modern browser—no server required.

### Option 2: Local Development
```bash
npm install
npm run dev      # Start Vite dev server
npm test         # Run Vitest unit tests
npm run build    # Build standalone single-file dist/index.html
```

## Contributing & License

- Issues and PRs for updated program rules, promotions, or valuations are welcome—see [CONTRIBUTING.md](CONTRIBUTING.md).
- Licensed under the [MIT License](LICENSE).
