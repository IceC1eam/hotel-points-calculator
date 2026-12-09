import { DEFAULT_EXCHANGE_RATES } from '../data/hotelPrograms';
import { ValuationOverrides } from '../types/loyalty';

const STORAGE_KEY = 'hotel_loyalty_calc_overrides_v1';

export function loadValuationOverrides(): ValuationOverrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        per10kCny: {},
        exchangeRates: { ...DEFAULT_EXCHANGE_RATES },
      };
    }
    const parsed = JSON.parse(raw) as Partial<ValuationOverrides>;
    return {
      per10kCny: parsed.per10kCny && typeof parsed.per10kCny === 'object' ? parsed.per10kCny : {},
      exchangeRates: {
        USD_CNY:
          typeof parsed.exchangeRates?.USD_CNY === 'number' && parsed.exchangeRates.USD_CNY > 0
            ? parsed.exchangeRates.USD_CNY
            : DEFAULT_EXCHANGE_RATES.USD_CNY,
        EUR_CNY:
          typeof parsed.exchangeRates?.EUR_CNY === 'number' && parsed.exchangeRates.EUR_CNY > 0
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // ignore storage quota errors
  }
}
