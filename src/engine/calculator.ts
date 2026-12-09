import {
  CashVsPointsInput,
  CashVsPointsResult,
  CurrencyCode,
  ExchangeRates,
  HotelProgram,
  PromotionBreakdownItem,
  StayCalculationInput,
  StayCalculationResult,
  ValuationOverrides,
  ValuationResolution,
} from '../types/loyalty';

/**
 * 货币换算工具：将任意支持币种转换为目标币种
 */
export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: ExchangeRates
): number {
  if (from === to) return amount;
  // 先转为 CNY
  let amountInCny = amount;
  if (from === 'USD') amountInCny = amount * rates.USD_CNY;
  else if (from === 'EUR') amountInCny = amount * rates.EUR_CNY;

  // 再转为目标币种
  if (to === 'CNY') return amountInCny;
  if (to === 'USD') return amountInCny / rates.USD_CNY;
  return amountInCny / rates.EUR_CNY;
}

/**
 * 计算集团的系统默认基准估值（元/万分；GHA 为 元/D$）
 * 对于外币刚兑型（雅高 / 香格里拉 / GHA），动态随当前汇率联动
 */
export function getSystemDefaultPointValue(
  program: HotelProgram,
  rates: ExchangeRates
): number {
  if (program.valuationType === 'fx_pegged' && program.fxPeg) {
    const fxRate =
      program.fxPeg.currency === 'USD' ? rates.USD_CNY : rates.EUR_CNY;
    const valuePerSinglePoint =
      (program.fxPeg.foreignAmount * fxRate) / program.fxPeg.pointsRequired;
    if (program.displayPerSingleUnit) {
      return Number(valuePerSinglePoint.toFixed(2));
    }
    return Number((valuePerSinglePoint * 10000).toFixed(2));
  }
  return program.defaultValuePer10kCny;
}

/**
 * 三层优先级解析最终采用的积分单价：
 * 1. 单次试算临时覆盖 (tempPointValueOverride)
 * 2. 全局用户自定义覆盖 (overrides.per10kCny[program.id])
 * 3. 系统默认基准 (支持汇率联动)
 */
export function resolvePointValuation(
  program: HotelProgram,
  overrides: ValuationOverrides,
  tempOverride?: number
): ValuationResolution {
  const systemDefault = getSystemDefaultPointValue(
    program,
    overrides.exchangeRates
  );
  const unitDivisor = program.displayPerSingleUnit ? 1 : 10000;

  if (
    typeof tempOverride === 'number' &&
    Number.isFinite(tempOverride) &&
    tempOverride >= 0
  ) {
    return {
      effectiveValuePer10kCny: tempOverride,
      valuePerSinglePointCny: tempOverride / unitDivisor,
      source: 'temp_override',
      systemDefaultValuePer10kCny: systemDefault,
    };
  }

  const globalVal = overrides.per10kCny[program.id];
  if (typeof globalVal === 'number' && Number.isFinite(globalVal) && globalVal >= 0) {
    return {
      effectiveValuePer10kCny: globalVal,
      valuePerSinglePointCny: globalVal / unitDivisor,
      source: 'global_override',
      systemDefaultValuePer10kCny: systemDefault,
    };
  }

  return {
    effectiveValuePer10kCny: systemDefault,
    valuePerSinglePointCny: systemDefault / unitDivisor,
    source: 'system_default',
    systemDefaultValuePer10kCny: systemDefault,
  };
}

function applyRounding(
  val: number,
  rule: HotelProgram['roundingRule'],
  minPositiveAward?: number
): number {
  if (val <= 0) return 0;
  if (rule === 'floor') {
    const floored = Math.floor(val);
    if (floored === 0 && minPositiveAward && val > 0) {
      return minPositiveAward;
    }
    return floored;
  }
  return Math.round(val);
}

/**
 * 核心引擎：计算单次入住（Stay）的积分回血与人民币等效价值
 */
export function calculateStayReturn(
  input: StayCalculationInput
): StayCalculationResult {
  const {
    program,
    brandRateId,
    tierId,
    nights: rawNights,
    priceMode,
    inputAmount: rawAmount,
    inputCurrency,
    inputIncludesTax,
    taxRatePercent: rawTaxRate,
    promotions,
    overrides,
    tempPointValueOverride,
  } = input;

  const nights = Math.max(1, Math.floor(rawNights || 1));
  const inputAmount = Math.max(0, Number.isFinite(rawAmount) ? rawAmount : 0);
  const taxRate = Math.max(0, Number.isFinite(rawTaxRate) ? rawTaxRate : 0) / 100;
  const rates = overrides.exchangeRates;

  const brandRate =
    program.brandRates.find((b) => b.id === brandRateId) ?? program.brandRates[0];
  const tier =
    program.tiers.find((t) => t.id === tierId) ?? program.tiers[0];

  const formulaNotes: string[] = [];

  // 1. 统一算出本次入住的含税总价与税前净价（按输入币种）
  const grossInputTotal =
    priceMode === 'per_night' ? inputAmount * nights : inputAmount;

  let totalCashPaidInInputCurrency: number;
  let preTaxSpendInInputCurrency: number;

  if (inputIncludesTax) {
    totalCashPaidInInputCurrency = grossInputTotal;
    preTaxSpendInInputCurrency =
      taxRate > 0 ? grossInputTotal / (1 + taxRate) : grossInputTotal;
  } else {
    preTaxSpendInInputCurrency = grossInputTotal;
    totalCashPaidInInputCurrency = grossInputTotal * (1 + taxRate);
  }

  const totalCashPaidCny = convertCurrency(
    totalCashPaidInInputCurrency,
    inputCurrency,
    'CNY',
    rates
  );
  const preTaxSpendCny = convertCurrency(
    preTaxSpendInInputCurrency,
    inputCurrency,
    'CNY',
    rates
  );

  // 2. 根据集团官方口径（pre_tax vs post_tax）换算为结算币种计分基数
  const eligibleBaseInInputCurrency =
    program.taxBasis === 'pre_tax'
      ? preTaxSpendInInputCurrency
      : totalCashPaidInInputCurrency;

  const eligibleSpendInSettlement = convertCurrency(
    eligibleBaseInInputCurrency,
    inputCurrency,
    program.settlementCurrency,
    rates
  );

  formulaNotes.push(
    program.taxBasis === 'pre_tax'
      ? `计分口径：税前净消费 = ${eligibleSpendInSettlement.toFixed(2)} ${program.settlementCurrency}`
      : `计分口径：实付含税房费 = ${eligibleSpendInSettlement.toFixed(2)} ${program.settlementCurrency}`
  );

  // 3. 检查是否存在生效的“覆盖型多倍房型”（如锦江多倍积分价）
  const activePromos = promotions.filter((p) => {
    if (!p.enabled) return false;
    const minN = p.minNights ?? 1;
    return nights >= minN;
  });

  const overridePromo = activePromos.find(
    (p) => p.type === 'override_multiplier' && p.value > 0
  );
  const hasOverrideMultiplier = Boolean(overridePromo);

  // 4. 计算基础积分 & 会员等级加成
  let rawBasePoints = 0;
  let basePoints = 0;
  let minGuaranteeTopUpPoints = 0;
  let eliteBonusPoints = 0;

  if (program.isPercentCashback) {
    // GHA DISCOVERY：直接按税前 USD × 等级返还比例，向下取整
    const exactCashback = eligibleSpendInSettlement * tier.bonusRate;
    rawBasePoints = applyRounding(
      exactCashback,
      program.roundingRule,
      program.minPositiveAward
    );
    basePoints = rawBasePoints;
    eliteBonusPoints = 0; // GHA 的等级返还本身就是基础返还
    formulaNotes.push(
      `GHA 返还：${eligibleSpendInSettlement.toFixed(2)} USD × ${(tier.bonusRate * 100).toFixed(0)}% = ${exactCashback.toFixed(2)} → 向下取整 ${basePoints} D$`
    );
  } else if (program.roundingRule === 'whole_unit_floor_then_round') {
    // 香格里拉会：先对整美元向下取整得基础分，再乘等级加成四舍五入
    const wholeUnits = Math.floor(eligibleSpendInSettlement / brandRate.spendUnit);
    rawBasePoints = wholeUnits * brandRate.basePointsPerUnit;
    basePoints = rawBasePoints;
    eliteBonusPoints = hasOverrideMultiplier
      ? 0
      : Math.round(rawBasePoints * tier.bonusRate);
    formulaNotes.push(
      `香格里拉整美元规则：floor(${eligibleSpendInSettlement.toFixed(2)} USD) = ${wholeUnits} 基础分；等级加成 +${(tier.bonusRate * 100).toFixed(0)}% = ${eliteBonusPoints}`
    );
  } else {
    // 标准计分（万豪 / 希尔顿 / IHG / 凯悦 / 温德姆 / 雅高 / 国内 4 家）
    const exactBase =
      (eligibleSpendInSettlement / brandRate.spendUnit) *
      brandRate.basePointsPerUnit;
    rawBasePoints = applyRounding(exactBase, program.roundingRule);

    if (
      program.minBasePointsPerStay &&
      eligibleSpendInSettlement > 0 &&
      rawBasePoints < program.minBasePointsPerStay
    ) {
      basePoints = program.minBasePointsPerStay;
      minGuaranteeTopUpPoints = program.minBasePointsPerStay - rawBasePoints;
      formulaNotes.push(
        `保底规则触发：消费基础分 ${rawBasePoints} < ${program.minBasePointsPerStay}，官方自动补齐 +${minGuaranteeTopUpPoints}`
      );
    } else {
      basePoints = rawBasePoints;
    }

    if (hasOverrideMultiplier) {
      eliteBonusPoints = 0;
    } else {
      // 等级加成基于实际消费基础分（温德姆保底补齐部分不享受等级加成）
      const exactElite = exactBase * tier.bonusRate;
      eliteBonusPoints = applyRounding(exactElite, program.roundingRule);
    }
  }

  // 5. 计算各项促销活动奖励
  const promoBreakdown: PromotionBreakdownItem[] = [];
  let promoBonusPoints = 0;

  for (const promo of activePromos) {
    let pts = 0;
    let detail = '';

    if (promo.type === 'override_multiplier') {
      // 仅第一条生效的覆盖型多倍房型起效
      if (promo.id !== overridePromo?.id) continue;
      const extraMultiplier = Math.max(0, promo.value - 1);
      pts = applyRounding(rawBasePoints * extraMultiplier, program.roundingRule);
      detail = `房型固定 ${promo.value}x（覆盖原会员等级倍率，基础分额外 +${(extraMultiplier * 100).toFixed(0)}%）`;
    } else if (promo.type === 'multiplier_base') {
      const extraMultiplier = Math.max(0, promo.value - 1);
      if (program.isPercentCashback) {
        const exactPromo =
          eligibleSpendInSettlement * tier.bonusRate * extraMultiplier;
        pts = applyRounding(exactPromo, program.roundingRule);
        detail = `基础返还 ${promo.value}x（额外 +${(extraMultiplier * 100).toFixed(0)}%）`;
      } else {
        const exactBase =
          program.roundingRule === 'whole_unit_floor_then_round'
            ? rawBasePoints
            : (eligibleSpendInSettlement / brandRate.spendUnit) *
              brandRate.basePointsPerUnit;
        pts = applyRounding(exactBase * extraMultiplier, program.roundingRule);
        detail = `基础分 ${promo.value}x（额外 +${(extraMultiplier * 100).toFixed(0)}% 基础分，不重复乘等级）`;
      }
    } else if (promo.type === 'per_night_flat') {
      pts = Math.round(promo.value * nights);
      detail = `${nights} 晚 × ${promo.value.toLocaleString()} ${program.pointUnitName}/晚`;
    } else if (promo.type === 'per_stay_flat') {
      pts = Math.round(promo.value);
      detail = `单次入住固定奖励 ${promo.value.toLocaleString()} ${program.pointUnitName}`;
    } else if (promo.type === 'every_n_nights_flat') {
      const n = Math.max(1, Math.floor(promo.everyN ?? 2));
      const triggers = promo.repeatable
        ? Math.floor(nights / n)
        : nights >= n
          ? 1
          : 0;
      pts = Math.round(triggers * promo.value);
      detail =
        triggers > 0
          ? `入住 ${nights} 晚，${promo.repeatable ? '每满' : '满'} ${n} 晚触发 ${triggers} 次 × ${promo.value.toLocaleString()}`
          : `需满 ${n} 晚触发（当前 ${nights} 晚未达标）`;
    } else if (promo.type === 'extra_spend_percent') {
      const pct = Math.max(0, promo.value) / 100;
      const exactExtra = eligibleSpendInSettlement * pct;
      pts = applyRounding(exactExtra, program.roundingRule);
      detail = `税前消费 ${eligibleSpendInSettlement.toFixed(2)} ${program.settlementCurrency} × ${promo.value}%`;
    }

    if (promo.cap && promo.cap > 0 && pts > promo.cap) {
      pts = promo.cap;
      detail += `（触达上限 ${promo.cap.toLocaleString()}）`;
    }

    promoBonusPoints += pts;
    promoBreakdown.push({
      id: promo.id,
      name: promo.name,
      points: pts,
      detail,
      isOverrideMultiplier: promo.type === 'override_multiplier',
    });
  }

  // 6. 汇总总积分与人民币回血价值
  const totalPoints = basePoints + eliteBonusPoints + promoBonusPoints;
  const valuation = resolvePointValuation(
    program,
    overrides,
    tempPointValueOverride
  );
  const totalValueCny = totalPoints * valuation.valuePerSinglePointCny;
  const returnRatePercent =
    totalCashPaidCny > 0 ? (totalValueCny / totalCashPaidCny) * 100 : 0;
  const effectiveNetTotalCny = Math.max(0, totalCashPaidCny - totalValueCny);
  const effectiveNetPerNightCny = effectiveNetTotalCny / nights;

  return {
    totalCashPaidCny,
    preTaxSpendCny,
    eligibleSpendInSettlement,
    settlementCurrency: program.settlementCurrency,
    rawBasePoints,
    basePoints,
    minGuaranteeTopUpPoints,
    eliteBonusPoints,
    promoBonusPoints,
    promoBreakdown,
    hasOverrideMultiplier,
    totalPoints,
    valuation,
    totalValueCny,
    returnRatePercent,
    effectiveNetTotalCny,
    effectiveNetPerNightCny,
    formulaNotes,
  };
}

/**
 * 现金订 vs 积分房比价引擎
 */
export function calculateCashVsPoints(
  input: CashVsPointsInput
): CashVsPointsResult {
  const {
    stayResult,
    pointsInputMode,
    awardPointsInput,
    awardCashCopayCny,
    awardDiscountMode,
    customDiscountPercent = 0,
    nights: rawNights,
    includeForgonePoints,
  } = input;

  const nights = Math.max(1, Math.floor(rawNights || 1));
  const rawPts = Math.max(0, Number.isFinite(awardPointsInput) ? awardPointsInput : 0);
  const copay = Math.max(0, Number.isFinite(awardCashCopayCny) ? awardCashCopayCny : 0);

  let grossAwardPoints =
    pointsInputMode === 'per_night' ? rawPts * nights : rawPts;

  // 应用积分房连住优惠（如住五免一 / 住四免一）
  let netAwardPointsRequired = grossAwardPoints;
  if (awardDiscountMode === 'stay5_pay4' && nights >= 5) {
    const freeNights = Math.floor(nights / 5);
    const avgPerNight = grossAwardPoints / nights;
    netAwardPointsRequired = Math.round(grossAwardPoints - freeNights * avgPerNight);
  } else if (awardDiscountMode === 'stay4_pay3' && nights >= 4) {
    const freeNights = Math.floor(nights / 4);
    const avgPerNight = grossAwardPoints / nights;
    netAwardPointsRequired = Math.round(grossAwardPoints - freeNights * avgPerNight);
  } else if (awardDiscountMode === 'custom_percent' && customDiscountPercent > 0) {
    const ratio = Math.max(0, 1 - customDiscountPercent / 100);
    netAwardPointsRequired = Math.round(grossAwardPoints * ratio);
  }

  // 现金订等效净成本 = 含税现金总价 -（如计入机会成本则扣除现金回血价值）
  const cashOptionNetCostCny = includeForgonePoints
    ? stayResult.totalCashPaidCny - stayResult.totalValueCny
    : stayResult.totalCashPaidCny;

  // 积分订等效成本 = 消耗积分按基准估值折算的人民币 + 积分房需付杂费
  const pointsOptionCostCny =
    netAwardPointsRequired * stayResult.valuation.valuePerSinglePointCny + copay;

  // 实际用出的单价：选积分房实际替你省下了多少净现金 / 消耗了多少积分
  const netCashReplacedCny = cashOptionNetCostCny - copay;
  const isSingleUnit =
    stayResult.valuation.effectiveValuePer10kCny ===
    stayResult.valuation.valuePerSinglePointCny;
  const unitFactor = isSingleUnit ? 1 : 10000;

  const realizedValuePer10kCny =
    netAwardPointsRequired > 0
      ? (netCashReplacedCny / netAwardPointsRequired) * unitFactor
      : 0;

  const benchmark = stayResult.valuation.effectiveValuePer10kCny;
  const vsBenchmarkPercent =
    benchmark > 0 ? ((realizedValuePer10kCny - benchmark) / benchmark) * 100 : 0;

  const diff = cashOptionNetCostCny - pointsOptionCostCny;
  let recommendation: CashVsPointsResult['recommendation'] = 'neutral';
  let summary = '现金与积分成本基本持平，可按保级需求或手头积分余量决定。';

  if (netAwardPointsRequired <= 0) {
    recommendation = 'neutral';
    summary = '请输入积分房所需积分数以开始比价。';
  } else if (diff > 5) {
    recommendation = 'points';
    summary = `推荐用积分兑换！可比现金等效省约 ¥${diff.toFixed(0)}，实际用出价值高于基准 ${vsBenchmarkPercent.toFixed(1)}%。`;
  } else if (diff < -5) {
    recommendation = 'cash';
    summary = `推荐直接付现金！现金（含回血）等效更省约 ¥${Math.abs(diff).toFixed(0)}，用积分低于基准 ${Math.abs(vsBenchmarkPercent).toFixed(1)}%。`;
  }

  return {
    netAwardPointsRequired,
    cashOptionNetCostCny,
    pointsOptionCostCny,
    realizedValuePer10kCny,
    vsBenchmarkPercent,
    recommendation,
    savingsCny: Math.abs(diff),
    summary,
  };
}
