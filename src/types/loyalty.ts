export type Locale = 'zh' | 'en';

export type CurrencyCode = 'CNY' | 'USD' | 'EUR';

export type HotelRegion = 'international' | 'domestic';

export type TaxBasis = 'pre_tax' | 'post_tax';

export type RoundingRule =
  | 'round' // 标准四舍五入
  | 'floor' // 向下取整（如 GHA）
  | 'whole_unit_floor_then_round'; // 先对结算币种整单位向下取整，再乘等级倍率四舍五入（如香格里拉）

export type ValuationType =
  | 'floating_cny' // 动态浮动估值（以 元/万分 计）
  | 'fx_pegged' // 外币刚兑（雅高 EUR / 香格里拉 USD / GHA USD）
  | 'fixed_cny'; // 人民币固定抵现（国内4家）

export interface ExchangeRates {
  USD_CNY: number;
  EUR_CNY: number;
}

export interface BrandRateTier {
  id: string;
  name: string;
  examples: string;
  /** 每单位计分基准（默认每1单位货币；雅高为每10 EUR）获得的基础积分，GHA为null（按比例返还D$） */
  basePointsPerUnit: number;
  /** 计分货币单位：默认 1，雅高为 10（每10欧元） */
  spendUnit: number;
}

export interface MembershipTier {
  id: string;
  name: string;
  /** 等级额外加成比例（基于基础分），如 0.5 表示 +50%。GHA 则直接表示返还比例（0.04 = 4%） */
  bonusRate: number;
  /** 简短权益/说明 */
  note?: string;
}

export type PromotionType =
  | 'multiplier_base' // 叠加型多倍基础分：如 2x => 额外 +100% 基础分，3x => +200% 基础分
  | 'override_multiplier' // 覆盖型多倍房型：如锦江多倍积分价（固定倍率覆盖原会员等级倍率）
  | 'per_night_flat' // 每晚固定加赠积分
  | 'per_stay_flat' // 每次入住固定加赠积分（含欢迎礼/跨品牌奖励）
  | 'every_n_nights_flat' // 满 N 晚送 X 分（支持循环或仅触发一次）
  | 'extra_spend_percent'; // 额外消费比例返还（主要用于 GHA 额外 +X% D$）

export interface PromotionConfig {
  id: string;
  name: string;
  description?: string;
  type: PromotionType;
  enabled: boolean;
  /** 是否为系统内置预设 */
  isPreset?: boolean;
  /**
   * 核心数值：
   * - multiplier_base: 倍率（如 2 表示 2x，额外送 1 倍基础分；3 表示 3x）
   * - override_multiplier: 覆盖后的总倍率（如 5 表示 5x，不叠加等级）
   * - per_night_flat: 每晚赠送积分/D$
   * - per_stay_flat: 每次入住赠送积分/D$
   * - every_n_nights_flat: 每满 N 晚赠送的积分/D$
   * - extra_spend_percent: 额外百分比（如 3 表示额外 +3%）
   */
  value: number;
  /** 满 N 晚送 X 分中的 N（仅 every_n_nights_flat 使用） */
  everyN?: number;
  /** every_n_nights_flat 是否循环触发（true: floor(nights/N)*X; false: nights>=N ? X : 0） */
  repeatable?: boolean;
  /** 生效门槛：最少连续入住晚数（默认 1） */
  minNights?: number;
  /** 单次活动奖励上限（可选，0 或 undefined 表示不封顶） */
  cap?: number;
}

export interface HotelProgram {
  id: string;
  name: string;
  englishName: string;
  programName: string;
  region: HotelRegion;
  accentColor: string;
  /** 积分单位名称（如 积分 / 如愿豆 / D$） */
  pointUnitName: string;
  /** 是否以单单位计价（GHA 的 D$ 按 1 D$ 展示，其余按 万分 展示） */
  displayPerSingleUnit?: boolean;
  /** 结算币种 */
  settlementCurrency: CurrencyCode;
  /** 官方计分口径：税前 / 税后含税实付 */
  taxBasis: TaxBasis;
  /** 取整规则 */
  roundingRule: RoundingRule;
  /** 是否为百分比返还型（GHA DISCOVERY） */
  isPercentCashback?: boolean;
  /** 每次入住保底基础积分（如温德姆 1,000 分） */
  minBasePointsPerStay?: number;
  /** 最小非零奖励保底（如 GHA >0 且 <1 时保底 1 D$） */
  minPositiveAward?: number;
  /** 估值类型 */
  valuationType: ValuationType;
  /**
   * 系统默认基准估值（人民币 元/万分；若 displayPerSingleUnit=true 则为 元/单位）
   * 若 valuationType === 'fx_pegged'，则由 fxPeggedUnitValue 与汇率动态算出
   */
  defaultValuePer10kCny: number;
  /** 外币刚兑参数（仅 fx_pegged 使用） */
  fxPeg?: {
    currency: 'USD' | 'EUR';
    /** 每多少积分兑换外币金额（如雅高 1000分=20EUR，香格里拉 15分=1USD，GHA 1D$=1USD） */
    pointsRequired: number;
    foreignAmount: number;
  };
  /** 2026 国内实战参考区间说明 */
  valuationRangeText: string;
  /** 贬值与规则背景简述 */
  valuationNote: string;
  /** 积分规则简述 */
  earningRuleSummary: string;
  /** 品牌分档倍率 */
  brandRates: BrandRateTier[];
  /** 会员等级列表 */
  tiers: MembershipTier[];
  /** 预设促销活动 */
  presetPromotions: PromotionConfig[];
  /** 积分房常见多晚优惠提示（如住五免一） */
  awardDiscountHint?: string;
}

export interface ValuationOverrides {
  /** 用户全局自定义覆盖的积分单价（元/万分；GHA 为 元/D$） */
  per10kCny: Record<string, number>;
  /** 用户自定义汇率 */
  exchangeRates: ExchangeRates;
}

export interface StayCalculationInput {
  program: HotelProgram;
  brandRateId: string;
  tierId: string;
  /** 入住晚数 */
  nights: number;
  /** 价格输入模式：每晚单价 或 本次入住总价 */
  priceMode: 'per_night' | 'total_stay';
  /** 输入的价格金额 */
  inputAmount: number;
  /** 输入金额的币种 */
  inputCurrency: CurrencyCode;
  /** 输入价格是否含税 */
  inputIncludesTax: boolean;
  /** 综合税费率（%），例如 16.6 表示 10% 服务费 + 6% 增值税，6 表示 6% 增值税 */
  taxRatePercent: number;
  /** 参与计算的活动列表（仅 enabled=true 生效） */
  promotions: PromotionConfig[];
  /** 全局估值与汇率设置 */
  overrides: ValuationOverrides;
  /** 单次试算临时覆盖的积分单价（元/万分；GHA 为 元/D$），undefined 表示不临时覆盖 */
  tempPointValueOverride?: number;
  /** 输出说明语言（默认 zh） */
  locale?: Locale;
}

export interface PromotionBreakdownItem {
  id: string;
  name: string;
  points: number;
  detail: string;
  isOverrideMultiplier?: boolean;
}

export interface ValuationResolution {
  /** 最终采用的积分单价（元/万分；GHA 为 元/D$） */
  effectiveValuePer10kCny: number;
  /** 单点价值（元/分 或 元/D$） */
  valuePerSinglePointCny: number;
  /** 来源层级 */
  source: 'temp_override' | 'global_override' | 'system_default';
  /** 系统默认基准值（元/万分；GHA 为 元/D$） */
  systemDefaultValuePer10kCny: number;
}

export interface StayCalculationResult {
  /** 含税总实付（折合 CNY） */
  totalCashPaidCny: number;
  /** 税前净消费（折合 CNY） */
  preTaxSpendCny: number;
  /** 计分基数（已按集团税前/税后口径与结算币种折算） */
  eligibleSpendInSettlement: number;
  settlementCurrency: CurrencyCode;
  /** 基础积分（不含保底补齐前） */
  rawBasePoints: number;
  /** 实际基础积分（含保底，如温德姆 1000） */
  basePoints: number;
  /** 温德姆等保底补齐的额外积分 */
  minGuaranteeTopUpPoints: number;
  /** 会员等级加成积分（若被覆盖型多倍房型替代则为 0） */
  eliteBonusPoints: number;
  /** 活动奖励总积分 */
  promoBonusPoints: number;
  /** 各活动明细 */
  promoBreakdown: PromotionBreakdownItem[];
  /** 是否触发了覆盖型多倍房型（如锦江多倍价） */
  hasOverrideMultiplier: boolean;
  /** 本次入住最终总积分（或总 D$） */
  totalPoints: number;
  /** 估值解析信息 */
  valuation: ValuationResolution;
  /** 总积分折合人民币价值（元） */
  totalValueCny: number;
  /** 回血率（总积分价值 / 含税总实付，百分比 0~100+） */
  returnRatePercent: number;
  /** 等效净总价（含税总实付 - 回血价值） */
  effectiveNetTotalCny: number;
  /** 等效净单晚价 */
  effectiveNetPerNightCny: number;
  /** 公式拆解说明 */
  formulaNotes: string[];
}

export type AwardDiscountMode = 'none' | 'stay5_pay4' | 'stay4_pay3' | 'custom_percent';

export interface CashVsPointsInput {
  stayResult: StayCalculationResult;
  /** 积分房每晚所需积分（或总积分） */
  pointsInputMode: 'per_night' | 'total_stay';
  awardPointsInput: number;
  /** 积分房需额外支付的现金税费/杂费（CNY） */
  awardCashCopayCny: number;
  /** 积分房连住优惠 */
  awardDiscountMode: AwardDiscountMode;
  /** 自定义折扣百分比（如 15 表示 85 折） */
  customDiscountPercent?: number;
  nights: number;
  /** 是否将“选择积分房而放弃的现金入住回血积分”计入机会成本 */
  includeForgonePoints: boolean;
  /** 输出结论语言（默认 zh） */
  locale?: Locale;
}

export interface CashVsPointsResult {
  /** 折后实际消耗总积分 */
  netAwardPointsRequired: number;
  /** 现金订等效净成本（CNY） */
  cashOptionNetCostCny: number;
  /** 积分订等效总成本（按当前估值折算 + 额外现金杂费，CNY） */
  pointsOptionCostCny: number;
  /** 积分实际用出的单价（元/万分；GHA 为 元/D$） */
  realizedValuePer10kCny: number;
  /** 相对当前基准估值的溢价/折价率（%） */
  vsBenchmarkPercent: number;
  /** 推荐结论 */
  recommendation: 'points' | 'cash' | 'neutral';
  /** 差额（正数表示推荐选项省下的 CNY） */
  savingsCny: number;
  /** 结论说明 */
  summary: string;
}
