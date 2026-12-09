import { DEFAULT_EXCHANGE_RATES, HOTEL_PROGRAMS } from '../data/hotelPrograms';
import {
  AwardDiscountMode,
  CurrencyCode,
  HotelProgram,
  Locale,
  PromotionConfig,
  ValuationOverrides,
} from '../types/loyalty';

const OVERRIDES_STORAGE_KEY = 'hotel_loyalty_calc_overrides_v1';
const DRAFTS_STORAGE_KEY = 'hotel_loyalty_calc_drafts_v1';
const SELECTED_PROGRAM_KEY = 'hotel_loyalty_calc_selected_program_v1';
const LOCALE_STORAGE_KEY = 'hotel_loyalty_calc_locale_v1';

export function loadLocale(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // ignore
  }
  return 'zh';
}

export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore
  }
}

export interface CompareDraftState {
  pointsInputMode: 'per_night' | 'total_stay';
  awardPointsInput: string;
  awardCashCopayCny: string;
  awardDiscountMode: AwardDiscountMode;
  customDiscountPercent: string;
  includeForgonePoints: boolean;
}

export interface ProgramDraftState {
  brandRateId: string;
  tierId: string;
  nights: string;
  priceMode: 'per_night' | 'total_stay';
  inputAmount: string;
  inputCurrency: CurrencyCode;
  inputIncludesTax: boolean;
  taxRatePercent: string;
  tempOverride: string;
  promotions: PromotionConfig[];
  compare: CompareDraftState;
}

export function createDefaultProgramDraft(program: HotelProgram): ProgramDraftState {
  const defaultTierIdx = Math.min(3, program.tiers.length - 1);
  return {
    brandRateId: program.brandRates[0].id,
    tierId: program.tiers[defaultTierIdx].id,
    nights: '2',
    priceMode: 'per_night',
    inputAmount: program.region === 'domestic' ? '400' : '800',
    inputCurrency: 'CNY',
    inputIncludesTax: true,
    taxRatePercent: program.region === 'domestic' ? '0' : '16.6',
    tempOverride: '',
    promotions: program.presetPromotions.map((p) => ({ ...p })),
    compare: {
      pointsInputMode: 'per_night',
      awardPointsInput: program.displayPerSingleUnit ? '150' : '20000',
      awardCashCopayCny: '0',
      awardDiscountMode: 'none',
      customDiscountPercent: '15',
      includeForgonePoints: true,
    },
  };
}

export function createInitialDraftsMap(): Record<string, ProgramDraftState> {
  const map: Record<string, ProgramDraftState> = {};
  for (const program of HOTEL_PROGRAMS) {
    map[program.id] = createDefaultProgramDraft(program);
  }
  return map;
}

function mergePromotions(
  program: HotelProgram,
  savedPromos?: PromotionConfig[]
): PromotionConfig[] {
  if (!Array.isArray(savedPromos) || savedPromos.length === 0) {
    return program.presetPromotions.map((p) => ({ ...p }));
  }
  const savedById = new Map(savedPromos.map((p) => [p.id, p]));
  // 保留最新系统预设结构，同时恢复用户保存的勾选状态和修改后的参数
  const mergedPresets = program.presetPromotions.map((preset) => {
    const saved = savedById.get(preset.id);
    return saved ? { ...preset, ...saved, isPreset: true } : { ...preset };
  });
  // 保留用户自定义添加的活动
  const presetIds = new Set(program.presetPromotions.map((p) => p.id));
  const customPromos = savedPromos.filter((p) => !presetIds.has(p.id));
  return [...mergedPresets, ...customPromos];
}

export function loadProgramDrafts(): Record<string, ProgramDraftState> {
  const defaults = createInitialDraftsMap();
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, Partial<ProgramDraftState>>;
    if (!parsed || typeof parsed !== 'object') return defaults;

    for (const program of HOTEL_PROGRAMS) {
      const saved = parsed[program.id];
      if (!saved || typeof saved !== 'object') continue;
      const base = defaults[program.id];

      const validBrandId = program.brandRates.some((b) => b.id === saved.brandRateId)
        ? (saved.brandRateId as string)
        : base.brandRateId;
      const validTierId = program.tiers.some((t) => t.id === saved.tierId)
        ? (saved.tierId as string)
        : base.tierId;

      defaults[program.id] = {
        ...base,
        ...saved,
        brandRateId: validBrandId,
        tierId: validTierId,
        promotions: mergePromotions(program, saved.promotions),
        compare: {
          ...base.compare,
          ...(saved.compare && typeof saved.compare === 'object' ? saved.compare : {}),
        },
      };
    }
    return defaults;
  } catch {
    return defaults;
  }
}

export function saveProgramDrafts(drafts: Record<string, ProgramDraftState>): void {
  try {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSelectedProgramId(): string {
  try {
    const saved = localStorage.getItem(SELECTED_PROGRAM_KEY);
    if (saved && HOTEL_PROGRAMS.some((p) => p.id === saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'marriott';
}

export function saveSelectedProgramId(programId: string): void {
  try {
    localStorage.setItem(SELECTED_PROGRAM_KEY, programId);
  } catch {
    // ignore
  }
}

export function loadValuationOverrides(): ValuationOverrides {
  try {
    const raw = localStorage.getItem(OVERRIDES_STORAGE_KEY);
    if (!raw) {
      return {
        per10kCny: {},
        exchangeRates: { ...DEFAULT_EXCHANGE_RATES },
      };
    }
    const parsed = JSON.parse(raw) as Partial<ValuationOverrides>;
    return {
      per10kCny:
        parsed.per10kCny && typeof parsed.per10kCny === 'object'
          ? parsed.per10kCny
          : {},
      exchangeRates: {
        USD_CNY:
          typeof parsed.exchangeRates?.USD_CNY === 'number' &&
          parsed.exchangeRates.USD_CNY > 0
            ? parsed.exchangeRates.USD_CNY
            : DEFAULT_EXCHANGE_RATES.USD_CNY,
        EUR_CNY:
          typeof parsed.exchangeRates?.EUR_CNY === 'number' &&
          parsed.exchangeRates.EUR_CNY > 0
            ? parsed.exchangeRates.EUR_CNY
            : DEFAULT_EXCHANGE_RATES.EUR_CNY,
      },
    };
  } catch {
    return {
      per10kCny: {},
      exchangeRates: { ...DEFAULT_EXCHANGE_RATES },
    };
  }
}

export function saveValuationOverrides(overrides: ValuationOverrides): void {
  try {
    localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // ignore storage quota errors
  }
}
