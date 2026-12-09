import { describe, expect, it } from 'vitest';
import { DEFAULT_EXCHANGE_RATES, getProgramById } from '../data/hotelPrograms';
import {
  calculateCashVsPoints,
  calculateStayReturn,
  resolvePointValuation,
} from './calculator';
import { ValuationOverrides } from '../types/loyalty';

const defaultOverrides: ValuationOverrides = {
  per10kCny: {},
  exchangeRates: { ...DEFAULT_EXCHANGE_RATES },
};

describe('Hotel Loyalty Points Calculation Engine', () => {
  it('Marriott: pre-tax CNY -> USD, Titanium +75%, stacked Q1 + welcome + 2x base promo', () => {
    const marriott = getProgramById('marriott');
    // 含税总价 1166 CNY (16.6% 税费) => 税前净价 1000 CNY => 1000 / 6.7 = 149.2537 USD
    // 基础分 1493, 钛金 +75% = 1119 (round(1492.537 * 0.75) = 1119)
    // 叠加: 每晚 +1000 (2晚 = 2000) + 欢迎礼 1000 + 2x 基础分 (1493)
    const result = calculateStayReturn({
      program: marriott,
      brandRateId: 'marriott_standard',
      tierId: 'titanium',
      nights: 2,
      priceMode: 'total_stay',
      inputAmount: 1166,
      inputCurrency: 'CNY',
      inputIncludesTax: true,
      taxRatePercent: 16.6,
      promotions: [
        { id: 'p1', name: '每晚+1000', type: 'per_night_flat', value: 1000, enabled: true },
        { id: 'p2', name: '欢迎礼', type: 'per_stay_flat', value: 1000, enabled: true },
        { id: 'p3', name: '2x基础分', type: 'multiplier_base', value: 2, enabled: true },
      ],
      overrides: defaultOverrides,
    });

    expect(result.preTaxSpendCny).toBeCloseTo(1000, 1);
    expect(result.basePoints).toBe(1493);
    expect(result.eliteBonusPoints).toBe(1119);
    expect(result.promoBonusPoints).toBe(2000 + 1000 + 1493);
    expect(result.totalPoints).toBe(1493 + 1119 + 4493);
    // 默认基准 400 元/万分
    expect(result.valuation.effectiveValuePer10kCny).toBe(400);
    expect(result.totalValueCny).toBeCloseTo((result.totalPoints / 10000) * 400, 2);
  });

  it('Hilton: 2026 Diamond Reserve (+120%) + brand tier 5x', () => {
    const hilton = getProgramById('hilton');
    const result = calculateStayReturn({
      program: hilton,
      brandRateId: 'hilton_standard',
      tierId: 'diamond_reserve',
      nights: 1,
      priceMode: 'per_night',
      inputAmount: 200,
      inputCurrency: 'USD',
      inputIncludesTax: false,
      taxRatePercent: 16.6,
      promotions: [],
      overrides: defaultOverrides,
    });

    expect(result.basePoints).toBe(2000);
    expect(result.eliteBonusPoints).toBe(2400); // +120%
    expect(result.totalPoints).toBe(4400);
    expect(result.valuation.effectiveValuePer10kCny).toBe(260);
  });

  it('IHG: repeatable every 2 nights +2000 & 3x designated hotel promo', () => {
    const ihg = getProgramById('ihg');
    const result = calculateStayReturn({
      program: ihg,
      brandRateId: 'ihg_standard',
      tierId: 'diamond', // +100%
      nights: 5,
      priceMode: 'per_night',
      inputAmount: 100,
      inputCurrency: 'USD',
      inputIncludesTax: false,
      taxRatePercent: 0,
      promotions: [
        {
          id: 'ihg_2n',
          name: '每满2晚送2000',
          type: 'every_n_nights_flat',
          value: 2000,
          everyN: 2,
          repeatable: true,
          enabled: true,
        },
        {
          id: 'ihg_3x',
          name: '指定酒店3x',
          type: 'multiplier_base',
          value: 3,
          enabled: true,
        },
      ],
      overrides: defaultOverrides,
    });

    // 5晚 * 100 USD = 500 USD => 基础分 5000, 钻卡 +5000
    // 活动: 每满2晚送2000 (5晚触发2次 = 4000) + 3x基础分 (额外+200% = 10000)
    expect(result.basePoints).toBe(5000);
    expect(result.eliteBonusPoints).toBe(5000);
    expect(result.promoBonusPoints).toBe(14000);
    expect(result.totalPoints).toBe(24000);
    expect(result.valuation.effectiveValuePer10kCny).toBe(336);
  });

  it('Wyndham: 1,000-point minimum guarantee per stay', () => {
    const wyndham = getProgramById('wyndham');
    const result = calculateStayReturn({
      program: wyndham,
      brandRateId: 'wyndham_standard',
      tierId: 'diamond', // +20%
      nights: 1,
      priceMode: 'per_night',
      inputAmount: 60, // 60 USD * 10 = 600 < 1000 => 补齐至 1000
      inputCurrency: 'USD',
      inputIncludesTax: false,
      taxRatePercent: 0,
      promotions: [],
      overrides: defaultOverrides,
    });

    expect(result.rawBasePoints).toBe(600);
    expect(result.basePoints).toBe(1000);
    expect(result.minGuaranteeTopUpPoints).toBe(400);
    expect(result.eliteBonusPoints).toBe(120); // 600 * 20%
    expect(result.totalPoints).toBe(1120);
  });

  it('Accor ALL: EUR settlement, per 10 EUR scale, Section 7.1 rounding, FX-pegged valuation', () => {
    const accor = getProgramById('accor');
    const result = calculateStayReturn({
      program: accor,
      brandRateId: 'accor_standard', // 25 / 10 EUR
      tierId: 'platinum', // +76% => 44 / 10 EUR
      nights: 1,
      priceMode: 'total_stay',
      inputAmount: 100,
      inputCurrency: 'EUR',
      inputIncludesTax: false,
      taxRatePercent: 0,
      promotions: [],
      overrides: defaultOverrides,
    });

    expect(result.basePoints).toBe(250);
    expect(result.eliteBonusPoints).toBe(190); // 250 * 0.76
    expect(result.totalPoints).toBe(440);
    // 1000 分 = 20 EUR, EUR_CNY = 7.3 => 1万分 = 200 * 7.3 = 1460
    expect(result.valuation.effectiveValuePer10kCny).toBe(1460);
  });

  it('Shangri-La Circle: whole USD floor then round, FX-pegged 15 pts = 1 USD', () => {
    const sl = getProgramById('shangrila');
    const result = calculateStayReturn({
      program: sl,
      brandRateId: 'sl_standard',
      tierId: 'jade', // +25%
      nights: 1,
      priceMode: 'total_stay',
      inputAmount: 100.9, // floor(100.9) = 100 base pts
      inputCurrency: 'USD',
      inputIncludesTax: false,
      taxRatePercent: 0,
      promotions: [],
      overrides: defaultOverrides,
    });

    expect(result.basePoints).toBe(100);
    expect(result.eliteBonusPoints).toBe(25);
    expect(result.totalPoints).toBe(125);
    expect(result.valuation.effectiveValuePer10kCny).toBeCloseTo((10000 / 15) * 6.7, 1);
  });

  it('GHA DISCOVERY: percent cashback rounded down to whole D$, min 1 D$ if >0', () => {
    const gha = getProgramById('gha');
    const smallStay = calculateStayReturn({
      program: gha,
      brandRateId: 'gha_standard',
      tierId: 'silver', // 4%
      nights: 1,
      priceMode: 'total_stay',
      inputAmount: 10, // 10 * 4% = 0.4 => 保底 1 D$
      inputCurrency: 'USD',
      inputIncludesTax: false,
      taxRatePercent: 0,
      promotions: [],
      overrides: defaultOverrides,
    });
    expect(smallStay.totalPoints).toBe(1);

    const normalStay = calculateStayReturn({
      program: gha,
      brandRateId: 'gha_standard',
      tierId: 'titanium', // 7%
      nights: 1,
      priceMode: 'total_stay',
      inputAmount: 199, // 199 * 7% = 13.93 => floor = 13 D$
      inputCurrency: 'USD',
      inputIncludesTax: false,
      taxRatePercent: 0,
      promotions: [
        { id: 'brand', name: '跨品牌+50', type: 'per_stay_flat', value: 50, enabled: true },
      ],
      overrides: defaultOverrides,
    });
    expect(normalStay.basePoints).toBe(13);
    expect(normalStay.totalPoints).toBe(63);
    expect(normalStay.valuation.effectiveValuePer10kCny).toBe(6.7);
  });

  it('Domestic chains: Jin Jiang override_multiplier replaces tier bonus; Atour only blackgold gets 2x', () => {
    const jinjiang = getProgramById('jinjiang');
    const jjResult = calculateStayReturn({
      program: jinjiang,
      brandRateId: 'jinjiang_standard',
      tierId: 'platinum', // 正常 2x，但被多倍积分房型 5x 覆盖
      nights: 1,
      priceMode: 'total_stay',
      inputAmount: 300,
      inputCurrency: 'CNY',
      inputIncludesTax: true,
      taxRatePercent: 6,
      promotions: [
        { id: 'jj5x', name: '多倍房型5x', type: 'override_multiplier', value: 5, enabled: true },
      ],
      overrides: defaultOverrides,
    });

    expect(jjResult.hasOverrideMultiplier).toBe(true);
    expect(jjResult.basePoints).toBe(300);
    expect(jjResult.eliteBonusPoints).toBe(0);
    expect(jjResult.promoBonusPoints).toBe(1200);
    expect(jjResult.totalPoints).toBe(1500);
    expect(jjResult.totalValueCny).toBeCloseTo(30, 2); // 200 元/万分

    const atour = getProgramById('atour');
    const atourPlat = calculateStayReturn({
      program: atour,
      brandRateId: 'atour_standard',
      tierId: 'platinum',
      nights: 1,
      priceMode: 'total_stay',
      inputAmount: 500,
      inputCurrency: 'CNY',
      inputIncludesTax: true,
      taxRatePercent: 6,
      promotions: [],
      overrides: defaultOverrides,
    });
    expect(atourPlat.totalPoints).toBe(500); // 铂金常态 1x

    const atourBlack = calculateStayReturn({
      program: atour,
      brandRateId: 'atour_standard',
      tierId: 'blackgold',
      nights: 1,
      priceMode: 'total_stay',
      inputAmount: 500,
      inputCurrency: 'CNY',
      inputIncludesTax: true,
      taxRatePercent: 6,
      promotions: [],
      overrides: defaultOverrides,
    });
    expect(atourBlack.totalPoints).toBe(1000); // 黑金 2x
  });

  it('3-layer valuation override priority: temp > global > system_default', () => {
    const marriott = getProgramById('marriott');
    const customOverrides: ValuationOverrides = {
      per10kCny: { marriott: 450 },
      exchangeRates: DEFAULT_EXCHANGE_RATES,
    };

    const sys = resolvePointValuation(marriott, defaultOverrides);
    expect(sys.source).toBe('system_default');
    expect(sys.effectiveValuePer10kCny).toBe(400);

    const glob = resolvePointValuation(marriott, customOverrides);
    expect(glob.source).toBe('global_override');
    expect(glob.effectiveValuePer10kCny).toBe(450);

    const temp = resolvePointValuation(marriott, customOverrides, 380);
    expect(temp.source).toBe('temp_override');
    expect(temp.effectiveValuePer10kCny).toBe(380);
  });

  it('Cash vs Points comparator with 5th night free and forgone points opportunity cost', () => {
    const marriott = getProgramById('marriott');
    const stay = calculateStayReturn({
      program: marriott,
      brandRateId: 'marriott_standard',
      tierId: 'platinum',
      nights: 5,
      priceMode: 'per_night',
      inputAmount: 1000, // 含税总计 5000 元
      inputCurrency: 'CNY',
      inputIncludesTax: true,
      taxRatePercent: 16.6,
      promotions: [],
      overrides: defaultOverrides,
    });

    // 积分房每晚 20,000 分，5 晚享住五免一 => 实付 80,000 分
    // 80,000 分 * 400/万 = 3200 元 < 现金净成本，应推荐用积分
    const cmp = calculateCashVsPoints({
      stayResult: stay,
      pointsInputMode: 'per_night',
      awardPointsInput: 20000,
      awardCashCopayCny: 0,
      awardDiscountMode: 'stay5_pay4',
      nights: 5,
      includeForgonePoints: true,
    });

    expect(cmp.netAwardPointsRequired).toBe(80000);
    expect(cmp.recommendation).toBe('points');
    expect(cmp.realizedValuePer10kCny).toBeGreaterThan(400);
  });

  it('Bilingual locale support: outputs English notes and summary when locale="en"', () => {
    const ihg = getProgramById('ihg');
    const stayEn = calculateStayReturn({
      program: ihg,
      brandRateId: 'ihg_standard',
      tierId: 'diamond',
      nights: 2,
      priceMode: 'per_night',
      inputAmount: 100,
      inputCurrency: 'USD',
      inputIncludesTax: false,
      taxRatePercent: 0,
      promotions: [
        { ...ihg.presetPromotions[0], enabled: true },
      ],
      overrides: defaultOverrides,
      locale: 'en',
    });

    expect(stayEn.formulaNotes[0]).toContain('Eligible basis: Pre-tax net spend');
    expect(stayEn.promoBreakdown[0].name).toContain('Quarterly Classic');
    expect(stayEn.promoBreakdown[0].detail).toContain('triggered 1×');

    const cmpEn = calculateCashVsPoints({
      stayResult: stayEn,
      pointsInputMode: 'per_night',
      awardPointsInput: 10000,
      awardCashCopayCny: 0,
      awardDiscountMode: 'none',
      nights: 2,
      includeForgonePoints: true,
      locale: 'en',
    });
    expect(cmpEn.summary).toContain('Redeeming points saves');
  });
});
