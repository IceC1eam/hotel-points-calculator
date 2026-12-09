import { HotelProgram, Locale, PromotionConfig } from '../types/loyalty';

interface ProgramEnCopy {
  name: string;
  programName: string;
  pointUnitName: string;
  valuationRangeText: string;
  valuationNote: string;
  earningRuleSummary: string;
  awardDiscountHint?: string;
  brandRates: Record<string, { name: string; examples: string }>;
  tiers: Record<string, { name: string; note?: string }>;
  presets: Record<string, { name: string; description: string }>;
}

const PROGRAM_EN_MAP: Record<string, ProgramEnCopy> = {
  marriott: {
    name: 'Marriott',
    programName: 'Marriott Bonvoy',
    pointUnitName: 'pts',
    valuationRangeText: '¥350 – ¥450 / 10k pts',
    valuationNote:
      'Multiple dynamic pricing adjustments in 2025–2026 pushed typical China business redemptions below ¥350/10k; baseline lowered to ¥400/10k. 5th Night Free & peak luxury still yield higher.',
    earningRuleSummary:
      'Pre-tax USD spend; 10 pts/$ standard, 5 pts/$ extended-stay, 2.5 pts/$ Exec Apartments; standard rounding.',
    awardDiscountHint: 'Stay for 5, Pay for 4 on award stays (all members)',
    brandRates: {
      marriott_standard: {
        name: 'Standard Brands (10 pts/USD)',
        examples: 'JW Marriott, Ritz-Carlton, W, St. Regis, Edition, Westin, Sheraton, Marriott, Courtyard, Four Points',
      },
      marriott_extended: {
        name: 'Extended-Stay / Select (5 pts/USD)',
        examples: 'Element, Residence Inn, TownePlace Suites, Protea, City Express',
      },
      marriott_exec_apt: {
        name: 'Marriott Executive Apartments (2.5 pts/USD)',
        examples: 'Marriott Executive Apartments',
      },
    },
    tiers: {
      member: { name: 'Member' },
      silver: { name: 'Silver Elite', note: '+10% base' },
      gold: { name: 'Gold Elite', note: '+25% base' },
      platinum: { name: 'Platinum Elite', note: '+50% base' },
      titanium: { name: 'Titanium Elite', note: '+75% base' },
      ambassador: { name: 'Ambassador Elite', note: '+75% base' },
    },
    presets: {
      marriott_q1_1000: {
        name: 'Q1 Global Promo: +1,000 pts / night',
        description: 'Classic Marriott Q1 per-night bonus points promo',
      },
      marriott_fliggy_2000: {
        name: 'Flash Sale: +2,000 pts / night',
        description: 'Common China/Fliggy flash sale bonus (+1,000 to +5,000/night)',
      },
      marriott_every2_2000: {
        name: 'Targeted: +2,000 pts every 2 nights',
        description: 'Targeted milestone bonus (editable N nights & points)',
      },
      marriott_welcome_1000: {
        name: 'Elite Welcome Gift: +1,000 pts / stay',
        description: '1,000 pts at full-service brands (500 pts at select brands)',
      },
      marriott_2x: {
        name: '2x Base Points Promo',
        description: 'Extra +100% base points (does not multiply elite bonus)',
      },
    },
  },
  hilton: {
    name: 'Hilton',
    programName: 'Hilton Honors',
    pointUnitName: 'pts',
    valuationRangeText: '¥240 – ¥280 / 10k pts',
    valuationNote:
      '2025–2026 dynamic pricing raised midscale & popular city thresholds; 100% buy-points promo (~¥335/10k) rarely breaks even in China. Practical baseline ~¥260/10k.',
    earningRuleSummary:
      'Pre-tax USD spend; 10/5/3 pts/$ by brand; includes 2026 Diamond Reserve (+120%); standard rounding.',
    awardDiscountHint: '5th Night Free on award stays (Silver Elite & above)',
    brandRates: {
      hilton_standard: {
        name: 'Standard Brands (10 pts/USD)',
        examples: 'Waldorf Astoria, LXR, Conrad, Hilton, DoubleTree, Canopy, Curio, Hilton Garden Inn',
      },
      hilton_extended: {
        name: 'Extended-Stay / Value (5 pts/USD)',
        examples: 'Home2 Suites, Homewood Suites, Tru, Spark by Hilton',
      },
      hilton_livsmart: {
        name: 'LivSmart Studios (3 pts/USD)',
        examples: 'LivSmart Studios',
      },
    },
    tiers: {
      member: { name: 'Member' },
      silver: { name: 'Silver', note: '+20% base' },
      gold: { name: 'Gold', note: '+80% base' },
      diamond: { name: 'Diamond', note: '+100% base' },
      diamond_reserve: { name: 'Diamond Reserve', note: '2026 top tier +120%' },
    },
    presets: {
      hilton_stay_2000: {
        name: 'Quarterly Promo: +2,000 pts / stay',
        description: 'Classic Hilton per-stay bonus (+2,000 to +2,500 pts)',
      },
      hilton_2x: {
        name: '2x Base Points Promo',
        description: 'Extra +100% base points (stacks with Diamond for 30 pts/$)',
      },
      hilton_new_hotel_1000: {
        name: 'New Hotel Bonus: +1,000 pts / night',
        description: 'Extra per-night bonus at newly opened properties',
      },
      hilton_welcome_1000: {
        name: 'MyWay Welcome Gift: +1,000 pts / stay',
        description: '1,000 pts at full-service brands (250–750 at select brands)',
      },
    },
  },
  ihg: {
    name: 'IHG',
    programName: 'IHG One Rewards',
    pointUnitName: 'pts',
    valuationRangeText: '¥320 – ¥350 / 10k pts',
    valuationNote:
      'Most stable valuation among international chains; 100% buy-points promo is $50/10k (~¥336/10k at 2026 FX), closely matching real-world redemptions.',
    earningRuleSummary:
      'Pre-tax USD spend; 10 pts/$ standard, 5 pts/$ Staybridge & Candlewood; standard rounding.',
    awardDiscountHint: '4th Night Free with eligible US Chase IHG credit cards',
    brandRates: {
      ihg_standard: {
        name: 'Standard Brands (10 pts/USD)',
        examples: 'Six Senses, Regent, InterContinental, Kimpton, Indigo, Crowne Plaza, HUALUXE, Holiday Inn',
      },
      ihg_extended: {
        name: 'Extended-Stay (5 pts/USD)',
        examples: 'Staybridge Suites, Candlewood Suites',
      },
    },
    tiers: {
      club: { name: 'Club Member' },
      silver: { name: 'Silver Elite', note: '+20% base' },
      gold: { name: 'Gold Elite', note: '+40% base' },
      platinum: { name: 'Platinum Elite', note: '+60% base' },
      diamond: { name: 'Diamond Elite', note: '+100% base' },
    },
    presets: {
      ihg_every2_2000: {
        name: 'Quarterly Classic: +2,000 pts every 2 nights',
        description: 'Repeatable every 2 nights (IHG pick-your-promo A)',
      },
      ihg_every4_8000: {
        name: 'Quarterly Classic: +8,000 pts every 4 nights',
        description: 'Repeatable every 4 nights (IHG pick-your-promo B)',
      },
      ihg_2x: {
        name: '2x Base Points Promo',
        description: 'Extra +100% base points (does not multiply elite bonus)',
      },
      ihg_3x: {
        name: 'Designated / New Hotel: 3x Base Points',
        description: 'Extra +200% base points at participating hotels',
      },
      ihg_fliggy_2000: {
        name: 'Flash Sale: +2,000 pts / night',
        description: 'Common China/Fliggy flash sale bonus (editable)',
      },
      ihg_welcome_500: {
        name: 'Platinum/Diamond Welcome: +500 pts / stay',
        description: '500 pts at mainstream brands (600 pts at IC/Regent)',
      },
    },
  },
  hyatt: {
    name: 'Hyatt',
    programName: 'World of Hyatt',
    pointUnitName: 'pts',
    valuationRangeText: '¥1,000 – ¥1,200 / 10k pts',
    valuationNote:
      'Expanded from 3 to 5 award tiers (Lowest–Top) in May 2026 with peak hikes up to 50%–67%; average valuation moderated to ¥1,050/10k, though Lowest/Low luxury dates remain strong.',
    earningRuleSummary:
      'Pre-tax USD spend; 5 pts/$ standard, 2.5 pts/$ Hyatt Studios; standard rounding.',
    awardDiscountHint: 'Resort fees waived on award stays for all members',
    brandRates: {
      hyatt_standard: {
        name: 'Standard Brands (5 pts/USD)',
        examples: 'Park Hyatt, Grand Hyatt, Hyatt Regency, Andaz, Alila, Unbound Collection, Hyatt Place/House',
      },
      hyatt_studios: {
        name: 'Hyatt Studios (2.5 pts/USD)',
        examples: 'Hyatt Studios extended-stay',
      },
    },
    tiers: {
      member: { name: 'Member' },
      discoverist: { name: 'Discoverist', note: '+10% base' },
      explorist: { name: 'Explorist', note: '+20% base' },
      globalist: { name: 'Globalist', note: '+30% base' },
    },
    presets: {
      hyatt_bj_2000: {
        name: 'Bonus Journeys: +2,000 pts every 2 nights',
        description: 'Classic Hyatt quarterly promo (repeatable)',
      },
      hyatt_2x: {
        name: 'Brand / APAC Promo: 2x Base Points',
        description: 'Extra +100% base points (+5 pts/USD)',
      },
      hyatt_3x: {
        name: 'Designated Hotel: 3x Base Points',
        description: 'Extra +200% base points (+10 pts/USD)',
      },
      hyatt_new_500: {
        name: 'New Hotel Bonus: +500 pts / night',
        description: 'Evergreen new-property opening bonus',
      },
    },
  },
  wyndham: {
    name: 'Wyndham',
    programName: 'Wyndham Rewards',
    pointUnitName: 'pts',
    valuationRangeText: '¥420 – ¥500 / 10k pts',
    valuationNote:
      'Tighter tier structure and uneven domestic franchise participation; practical baseline ¥450/10k, with sweet spots at overseas peak destinations.',
    earningRuleSummary:
      'Pre-tax USD room rate; 10 pts/$ (5 pts/$ extended) with official 1,000-pt minimum per stay; standard rounding.',
    brandRates: {
      wyndham_standard: {
        name: 'Standard Brands (10 pts/USD, min 1,000)',
        examples: 'Wyndham Grand, Wyndham, Ramada, Days Inn, Howard Johnson, Super 8',
      },
      wyndham_waterwalk: {
        name: 'Extended-Stay Suites (5 pts/USD, min 1,000)',
        examples: 'WaterWalk Extended Stay',
      },
    },
    tiers: {
      blue: { name: 'Blue' },
      gold: { name: 'Gold', note: '+10% base' },
      platinum: { name: 'Platinum', note: '+15% base' },
      diamond: { name: 'Diamond', note: '+20% base' },
    },
    presets: {
      wyndham_2n_7500: {
        name: 'Quarterly Promo: +7,500 pts every 2 nights',
        description: 'Earn a free Tier-1 night (7,500 pts) every 2 nights',
      },
      wyndham_2x: {
        name: '2x Base Points Promo',
        description: 'Extra +100% base points',
      },
    },
  },
  accor: {
    name: 'Accor',
    programName: 'ALL - Accor Live Limitless',
    pointUnitName: 'pts',
    valuationRangeText: 'Fixed 1,000 pts = €20',
    valuationNote:
      'Fixed cash-offset model (lowered to 1,000 pts = €20). Zero chart devaluation; CNY value tracks EUR/CNY FX rate directly.',
    earningRuleSummary:
      'Pre-tax EUR spend per €10 block (25/12.5/10/5 pts by brand); official Section 7.1 standard rounding.',
    brandRates: {
      accor_standard: {
        name: 'Standard & Luxury (25 pts / €10)',
        examples: 'Raffles, Fairmont, Sofitel, MGallery, Pullman, Swissôtel, Novotel, Mercure',
      },
      accor_ibis: {
        name: 'ibis Family (12.5 pts / €10)',
        examples: 'ibis, ibis Styles, Mama Shelter',
      },
      accor_adagio: {
        name: 'Long-Stay / Mantra (10 pts / €10)',
        examples: 'Adagio Original, Mantra, Peppers, BreakFree',
      },
      accor_budget: {
        name: 'Budget / Hostel (5 pts / €10)',
        examples: 'Adagio Access, JO&JOE, Greet, ibis budget',
      },
    },
    tiers: {
      classic: { name: 'Classic', note: '25 / €10' },
      silver: { name: 'Silver', note: '+24% (31/€10)' },
      gold: { name: 'Gold', note: '+48% (37/€10)' },
      platinum: { name: 'Platinum', note: '+76% (44/€10)' },
      diamond: { name: 'Diamond / Limitless', note: '+100% (50/€10)' },
    },
    presets: {
      accor_2x: {
        name: '2x Reward Points Promo',
        description: 'Extra +100% of Classic base points',
      },
      accor_3x: {
        name: 'APAC / Selected 3x Promo',
        description: 'Extra +200% of Classic base points',
      },
      accor_stay_500: {
        name: 'Stay Bonus: +500 pts / stay',
        description: 'Tiered stay promo bonus (500 / 1,500 / 3,000 pts)',
      },
    },
  },
  shangrila: {
    name: 'Shangri-La',
    programName: 'Shangri-La Circle',
    pointUnitName: 'pts',
    valuationRangeText: 'Fixed 15 pts = $1 USD',
    valuationNote:
      'Fixed redemption value (15 pts = $1 USD for rooms, dining & spa). Zero chart devaluation; CNY value tracks USD/CNY FX rate.',
    earningRuleSummary:
      'Pre-tax whole USD spend (floor to whole USD = 1 base pt/$), multiplied by tier bonus then rounded.',
    brandRates: {
      sl_standard: {
        name: 'All Brands (1 pt / whole USD)',
        examples: 'Shangri-La, Kerry, JEN, Traders',
      },
    },
    tiers: {
      gold: { name: 'Gold', note: '1.0x base' },
      jade: { name: 'Jade', note: '1.25x (+25%)' },
      diamond: { name: 'Diamond', note: '1.5x (+50%)' },
      polaris: { name: 'Polaris (Invite)', note: '1.5x (+50%)' },
    },
    presets: {
      sl_2x: {
        name: 'Member Day / Promo: 2x Base Points',
        description: 'Extra +100% base points',
      },
      sl_3x: {
        name: 'Selected Hotel: 3x Base Points',
        description: 'Extra +200% base points',
      },
      sl_stay_500: {
        name: 'Targeted Stay Bonus: +500 pts',
        description: 'Flat stay bonus (500 pts ≈ $33.3 USD)',
      },
    },
  },
  gha: {
    name: 'GHA DISCOVERY',
    programName: 'GHA DISCOVERY (D$)',
    pointUnitName: 'D$',
    valuationRangeText: 'Fixed D$1 = $1 USD',
    valuationNote:
      'DISCOVERY Dollars (D$) redeem 1:1 with USD against hotel bills. Zero devaluation; CNY value tracks USD/CNY FX rate.',
    earningRuleSummary:
      'Pre-tax USD spend earns 4%–7% D$ by tier; rounded down to whole D$ (min D$1 if >0).',
    brandRates: {
      gha_standard: {
        name: 'All Alliance Brands (4%–7% D$)',
        examples: 'Kempinski, Anantara, Niccolo, Marco Polo, Pan Pacific, Capella, LHW',
      },
    },
    tiers: {
      silver: { name: 'Silver', note: '4% D$ back' },
      gold: { name: 'Gold', note: '5% D$ back' },
      platinum: { name: 'Platinum', note: '6% D$ back' },
      titanium: { name: 'Titanium', note: '7% D$ back' },
    },
    presets: {
      gha_brand_50: {
        name: 'Multi-Brand Promo: +D$50 / stay',
        description: 'Classic GHA cross-brand bonus (editable to D$75 / D$100)',
      },
      gha_double: {
        name: 'Double D$ Promo (2x)',
        description: 'Doubles your tier base D$ cashback rate',
      },
      gha_extra_3pct: {
        name: 'Limited Promo: Extra +3% D$',
        description: 'Additional 3% D$ back on eligible pre-tax USD spend',
      },
    },
  },
  huazhu: {
    name: 'H World (Huazhu)',
    programName: 'H Rewards',
    pointUnitName: 'pts',
    valuationRangeText: 'Fixed 100 pts = ¥1',
    valuationNote:
      'Official cash offset at 100 pts = ¥1 (¥100/10k). Override higher if redeeming promo coupons or award nights.',
    earningRuleSummary:
      'CNY tax-included paid room rate; 1 pt/¥ base, 1.0x–2.5x by tier; standard rounding.',
    brandRates: {
      huazhu_standard: {
        name: 'All Brands (1 pt / CNY)',
        examples: 'Hanting, JI Hotel, Orange, Crystal Orange, Starway, Blossom House, IntercityHotel',
      },
    },
    tiers: {
      star: { name: 'Star', note: '1.0x (5% off)' },
      silver: { name: 'Silver', note: '1.5x (8% off)' },
      gold: { name: 'Gold', note: '2.0x (12% off)' },
      platinum: { name: 'Platinum', note: '2.5x (15% off)' },
    },
    presets: {
      huazhu_2x: {
        name: 'Promo: 2x Base Points (+1x)',
        description: 'Extra +100% base points during promo',
      },
      huazhu_stay_500: {
        name: 'Member Day / Promo: +500 pts / stay',
        description: 'Flat per-stay bonus points',
      },
    },
  },
  jinjiang: {
    name: 'Jin Jiang',
    programName: 'Jin Jiang Club',
    pointUnitName: 'pts',
    valuationRangeText: 'Fixed 50 pts = ¥1 (min 500)',
    valuationNote:
      'Highest direct cash value among China domestic chains: 500 pts = ¥10 (¥200/10k), full room offset supported.',
    earningRuleSummary:
      'CNY tax-included paid room rate; 1 pt/¥ base, 1.0x–2.0x by tier; multi-point rate packages override tier multiplier.',
    brandRates: {
      jinjiang_standard: {
        name: 'All Brands (1 pt / CNY)',
        examples: 'Vienna, Radisson, Metropolo, Jinjiang Inn, 7 Days, Hampton by Hilton (China)',
      },
    },
    tiers: {
      blue: { name: 'Blue', note: '1.0x' },
      silver: { name: 'Silver', note: '1.2x' },
      gold: { name: 'Gold', note: '1.5x' },
      platinum: { name: 'Platinum', note: '2.0x' },
    },
    presets: {
      jinjiang_multi_5x: {
        name: 'Multi-Point Rate Package (Override 5x)',
        description: 'Official 3x/5x/8x/10x rate package (replaces elite tier bonus)',
      },
      jinjiang_night_500: {
        name: 'Promo Bonus: +500 pts / night',
        description: 'Flat per-night bonus points',
      },
    },
  },
  atour: {
    name: 'Atour',
    programName: 'Atour ACARD',
    pointUnitName: 'pts',
    valuationRangeText: 'Fixed 100 pts = ¥1',
    valuationNote:
      'Official offset at 100 pts = ¥1 for room rates or Atour Planet pillows & bedding.',
    earningRuleSummary:
      'CNY tax-included paid room rate; 1 pt/¥ base; officially only Black Gold earns 2x (all other tiers 1x); standard rounding.',
    brandRates: {
      atour_standard: {
        name: 'All Brands (1 pt / CNY)',
        examples: 'Atour, Atour S, A.T.House, Atour Light, ZHOTEL',
      },
    },
    tiers: {
      member: { name: 'Member', note: '1.0x' },
      silver: { name: 'Silver', note: '1.0x standard' },
      gold: { name: 'Gold', note: '1.0x standard' },
      platinum: { name: 'Platinum', note: '1.0x standard' },
      blackgold: { name: 'Black Gold (Invite)', note: '2.0x' },
    },
    presets: {
      atour_2x: {
        name: 'Promo: 2x Base Points (+1x)',
        description: 'Temporary double points campaign',
      },
      atour_night_300: {
        name: 'New Hotel / Promo: +300 pts / night',
        description: 'Flat per-night bonus points',
      },
    },
  },
  btg_homeinns: {
    name: 'BTG Homeinns',
    programName: 'Ru LIFE Club',
    pointUnitName: 'Beans',
    valuationRangeText: 'Fixed 100 Beans = ¥1',
    valuationNote:
      'Rainbow Wish Beans offset room rates at 100 Beans = ¥1 (¥100/10k) or redeem in lifestyle mall.',
    earningRuleSummary:
      'Official mobile app/mini-program CNY paid room rate; 1 Bean/¥ base, 1.0x–2.5x by tier; standard rounding.',
    brandRates: {
      homeinns_mobile: {
        name: 'Official Mobile Booking (1 Bean / CNY)',
        examples: 'Homeinns, Homeinns Neo, Yitel, Jianguo, UrCove, Fairyland',
      },
    },
    tiers: {
      member: { name: 'Member', note: '1.0x (2% off)' },
      silver: { name: 'Silver', note: '1.2x (8% off)' },
      gold: { name: 'Gold', note: '1.8x (15% off)' },
      platinum: { name: 'Platinum', note: '2.2x (18% off)' },
      diamond: { name: 'Diamond', note: '2.5x (20% off)' },
    },
    presets: {
      homeinns_2x: {
        name: 'Promo: 2x Base Beans (+1x)',
        description: 'Extra +100% base Beans during promo',
      },
      homeinns_night_300: {
        name: 'Promo Bonus: +300 Beans / night',
        description: 'Flat per-night bonus Beans',
      },
    },
  },
};

export function localizeProgram(program: HotelProgram, locale: Locale) {
  if (locale === 'zh') {
    return {
      name: program.name,
      programName: program.programName,
      pointUnitName: program.pointUnitName,
      valuationRangeText: program.valuationRangeText,
      valuationNote: program.valuationNote,
      earningRuleSummary: program.earningRuleSummary,
      awardDiscountHint: program.awardDiscountHint,
    };
  }
  const en = PROGRAM_EN_MAP[program.id];
  if (!en) {
    return {
      name: program.englishName,
      programName: program.programName,
      pointUnitName: program.pointUnitName,
      valuationRangeText: program.valuationRangeText,
      valuationNote: program.valuationNote,
      earningRuleSummary: program.earningRuleSummary,
      awardDiscountHint: program.awardDiscountHint,
    };
  }
  return {
    name: en.name,
    programName: en.programName,
    pointUnitName: en.pointUnitName,
    valuationRangeText: en.valuationRangeText,
    valuationNote: en.valuationNote,
    earningRuleSummary: en.earningRuleSummary,
    awardDiscountHint: en.awardDiscountHint,
  };
}

export function localizeBrandRate(
  program: HotelProgram,
  brandId: string,
  locale: Locale
): { name: string; examples: string } {
  const brand =
    program.brandRates.find((b) => b.id === brandId) ?? program.brandRates[0];
  if (locale === 'zh') {
    return { name: brand.name, examples: brand.examples };
  }
  const enBrand = PROGRAM_EN_MAP[program.id]?.brandRates[brand.id];
  return enBrand ?? { name: brand.name, examples: brand.examples };
}

export function localizeTier(
  program: HotelProgram,
  tierId: string,
  locale: Locale
): { name: string; note?: string } {
  const tier = program.tiers.find((t) => t.id === tierId) ?? program.tiers[0];
  if (locale === 'zh') {
    return { name: tier.name, note: tier.note };
  }
  const enTier = PROGRAM_EN_MAP[program.id]?.tiers[tier.id];
  return enTier ?? { name: tier.name, note: tier.note };
}

export function localizePromo(
  program: HotelProgram,
  promo: PromotionConfig,
  locale: Locale
): { name: string; description?: string } {
  if (locale === 'zh' || !promo.isPreset) {
    return { name: promo.name, description: promo.description };
  }
  const enPreset = PROGRAM_EN_MAP[program.id]?.presets[promo.id];
  return enPreset ?? { name: promo.name, description: promo.description };
}
