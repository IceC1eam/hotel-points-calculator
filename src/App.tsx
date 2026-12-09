import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Hotel,
  Info,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { getProgramById, HOTEL_PROGRAMS } from './data/hotelPrograms';
import { calculateStayReturn } from './engine/calculator';
import {
  CurrencyCode,
  PromotionConfig,
  ValuationOverrides,
} from './types/loyalty';
import {
  loadValuationOverrides,
  saveValuationOverrides,
} from './utils/storage';
import { HotelSelector } from './components/HotelSelector';
import { PromotionPanel } from './components/PromotionPanel';
import { ResultCard } from './components/ResultCard';
import { CashVsPointsView } from './components/CashVsPointsView';
import { ValuationSettingsView } from './components/ValuationSettingsView';

type TabKey = 'calculator' | 'compare' | 'valuations';

function buildInitialPromosMap(): Record<string, PromotionConfig[]> {
  const map: Record<string, PromotionConfig[]> = {};
  for (const p of HOTEL_PROGRAMS) {
    map[p.id] = p.presetPromotions.map((item) => ({ ...item }));
  }
  return map;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('calculator');
  const [selectedProgramId, setSelectedProgramId] = useState<string>('marriott');
  const [overrides, setOverrides] = useState<ValuationOverrides>(() =>
    loadValuationOverrides()
  );

  // 每个集团独立维护活动配置
  const [promosByProgram, setPromosByProgram] = useState<
    Record<string, PromotionConfig[]>
  >(() => buildInitialPromosMap());

  const program = useMemo(
    () => getProgramById(selectedProgramId),
    [selectedProgramId]
  );

  const [brandRateId, setBrandRateId] = useState<string>(
    program.brandRates[0].id
  );
  const [tierId, setTierId] = useState<string>(
    program.tiers[Math.min(3, program.tiers.length - 1)].id
  );
  const [nights, setNights] = useState<string>('2');
  const [priceMode, setPriceMode] = useState<'per_night' | 'total_stay'>('per_night');
  const [inputAmount, setInputAmount] = useState<string>('800');
  const [inputCurrency, setInputCurrency] = useState<CurrencyCode>('CNY');
  const [inputIncludesTax, setInputIncludesTax] = useState<boolean>(true);
  const [taxRatePercent, setTaxRatePercent] = useState<string>('16.6');
  const [tempOverride, setTempOverride] = useState<string>('');

  // 持久化估值覆盖
  useEffect(() => {
    saveValuationOverrides(overrides);
  }, [overrides]);

  // 切换酒店集团时同步品牌档位、会员等级、默认税费设置并清空单次临时覆盖
  const handleSelectProgram = (nextId: string) => {
    const nextProgram = getProgramById(nextId);
    setSelectedProgramId(nextId);
    setBrandRateId(nextProgram.brandRates[0].id);
    // 默认选一个中高等级方便直观体验，或选最后一个
    const defaultTierIdx = Math.min(3, nextProgram.tiers.length - 1);
    setTierId(nextProgram.tiers[defaultTierIdx].id);
    setTempOverride('');

    if (nextProgram.region === 'domestic') {
      setInputCurrency('CNY');
      setInputIncludesTax(true);
      setTaxRatePercent('0');
    } else {
      if (taxRatePercent === '0') {
        setTaxRatePercent('16.6');
      }
    }
  };

  const currentPromos = promosByProgram[program.id] ?? [];

  const handlePromosChange = (nextPromos: PromotionConfig[]) => {
    setPromosByProgram((prev) => ({
      ...prev,
      [program.id]: nextPromos,
    }));
  };

  const numericNights = Math.max(1, Math.floor(Number(nights) || 1));
  const parsedTempOverride =
    tempOverride.trim() !== '' && Number.isFinite(Number(tempOverride))
      ? Math.max(0, Number(tempOverride))
      : undefined;

  const stayResult = useMemo(
    () =>
      calculateStayReturn({
        program,
        brandRateId,
        tierId,
        nights: numericNights,
        priceMode,
        inputAmount: Number(inputAmount) || 0,
        inputCurrency,
        inputIncludesTax,
        taxRatePercent: Number(taxRatePercent) || 0,
        promotions: currentPromos,
        overrides,
        tempPointValueOverride: parsedTempOverride,
      }),
    [
      program,
      brandRateId,
      tierId,
      numericNights,
      priceMode,
      inputAmount,
      inputCurrency,
      inputIncludesTax,
      taxRatePercent,
      currentPromos,
      overrides,
      parsedTempOverride,
    ]
  );

  const customOverrideCount = Object.keys(overrides.per10kCny).length;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-block">
            <div className="brand-icon">
              <Hotel size={22} />
            </div>
            <div>
              <h1 className="brand-title">酒店常旅客积分价值计算器</h1>
              <p className="brand-subtitle">
                12 大国际/国内集团 · 2026 国内实战基准 · 官方精确规则与活动叠加
              </p>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="主导航">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'calculator' ? 'active' : ''}`}
              onClick={() => setActiveTab('calculator')}
            >
              <Calculator size={15} />
              <span>入住回血计算</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'compare' ? 'active' : ''}`}
              onClick={() => setActiveTab('compare')}
            >
              <Scale size={15} />
              <span>现金 vs 积分比价</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'valuations' ? 'active' : ''}`}
              onClick={() => setActiveTab('valuations')}
            >
              <SlidersHorizontal size={15} />
              <span>积分估值与汇率</span>
              {customOverrideCount > 0 && (
                <span className="badge-dot">{customOverrideCount}</span>
              )}
            </button>
          </nav>
        </div>
      </header>

      <main className="main-container">
        {activeTab !== 'valuations' && (
          <HotelSelector
            selectedProgramId={selectedProgramId}
            onSelect={handleSelectProgram}
            overrides={overrides}
          />
        )}

        {activeTab === 'calculator' && (
          <div className="calc-layout">
            <div className="left-stack">
              {/* 入住基础参数卡 */}
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">
                      <span>{program.name}</span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 500,
                          color: 'var(--text-muted)',
                        }}
                      >
                        ({program.programName})
                      </span>
                    </h3>
                    <p className="card-subtitle">{program.earningRuleSummary}</p>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label className="field-label">品牌倍率档位</label>
                    <select
                      className="select"
                      value={brandRateId}
                      onChange={(e) => setBrandRateId(e.target.value)}
                    >
                      {program.brandRates.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                    <span className="field-hint">
                      {
                        (
                          program.brandRates.find((b) => b.id === brandRateId) ??
                          program.brandRates[0]
                        ).examples
                      }
                    </span>
                  </div>

                  <div className="form-field">
                    <label className="field-label">会员等级</label>
                    <select
                      className="select"
                      value={tierId}
                      onChange={(e) => setTierId(e.target.value)}
                    >
                      {program.tiers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                          {t.note ? `（${t.note}）` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="field-label">入住晚数（Nights）</label>
                    <input
                      type="number"
                      className="input tabular"
                      min={1}
                      max={90}
                      value={nights}
                      onChange={(e) => setNights(e.target.value)}
                    />
                    <div className="quick-tags">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={`quick-tag ${numericNights === n ? 'active' : ''}`}
                          onClick={() => setNights(String(n))}
                        >
                          {n} 晚
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label className="field-label">
                      <span>房价金额</span>
                      <div className="segmented">
                        <button
                          type="button"
                          className={`segmented-btn ${priceMode === 'per_night' ? 'active' : ''}`}
                          onClick={() => setPriceMode('per_night')}
                        >
                          每晚
                        </button>
                        <button
                          type="button"
                          className={`segmented-btn ${priceMode === 'total_stay' ? 'active' : ''}`}
                          onClick={() => setPriceMode('total_stay')}
                        >
                          总计
                        </button>
                      </div>
                    </label>
                    <div className="input-row">
                      <select
                        className="select"
                        style={{ width: 92, flexShrink: 0 }}
                        value={inputCurrency}
                        onChange={(e) =>
                          setInputCurrency(e.target.value as CurrencyCode)
                        }
                      >
                        <option value="CNY">CNY ¥</option>
                        <option value="USD">USD $</option>
                        <option value="EUR">EUR €</option>
                      </select>
                      <input
                        type="number"
                        className="input tabular"
                        min={0}
                        step="any"
                        value={inputAmount}
                        onChange={(e) => setInputAmount(e.target.value)}
                      />
                    </div>
                  </div>

                  {program.taxBasis === 'pre_tax' ? (
                    <div className="form-field full">
                      <label className="field-label">
                        <span>税费口径（该集团按税前净消费计分）</span>
                        <div className="segmented">
                          <button
                            type="button"
                            className={`segmented-btn ${inputIncludesTax ? 'active' : ''}`}
                            onClick={() => setInputIncludesTax(true)}
                          >
                            输入为含税总价
                          </button>
                          <button
                            type="button"
                            className={`segmented-btn ${!inputIncludesTax ? 'active' : ''}`}
                            onClick={() => setInputIncludesTax(false)}
                          >
                            输入为税前净价
                          </button>
                        </div>
                      </label>
                      <div className="input-row" style={{ alignItems: 'center' }}>
                        <input
                          type="number"
                          className="input tabular"
                          style={{ maxWidth: 140 }}
                          min={0}
                          max={50}
                          step={0.1}
                          value={taxRatePercent}
                          onChange={(e) => setTaxRatePercent(e.target.value)}
                        />
                        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          % 综合税费率
                        </span>
                        <div className="quick-tags" style={{ marginTop: 0 }}>
                          {[
                            ['16.6', '国内星级 16.6% (10%服务费+6%税)'],
                            ['6', '国内无服务费 6%'],
                            ['10', '海外常见 10%'],
                            ['0', '0%'],
                          ].map(([rate, label]) => (
                            <button
                              key={rate}
                              type="button"
                              className={`quick-tag ${taxRatePercent === rate ? 'active' : ''}`}
                              onClick={() => setTaxRatePercent(rate)}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="form-field full">
                      <div className="rule-banner">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Info size={14} color="var(--primary)" />
                          <span>
                            国内本土集团按 App <strong>实付含税有效房费（CNY）</strong>直接计分，无需扣除增值税或换算外币。
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 促销活动面板 */}
              <PromotionPanel
                program={program}
                promotions={currentPromos}
                onChange={handlePromosChange}
              />
            </div>

            {/* 右侧粘性结果汇总卡 */}
            <ResultCard
              program={program}
              result={stayResult}
              nights={numericNights}
              tempOverride={tempOverride}
              onTempOverrideChange={setTempOverride}
              onOpenValuationSettings={() => setActiveTab('valuations')}
            />
          </div>
        )}

        {activeTab === 'compare' && (
          <CashVsPointsView
            program={program}
            stayResult={stayResult}
            nights={numericNights}
          />
        )}

        {activeTab === 'valuations' && (
          <ValuationSettingsView overrides={overrides} onChange={setOverrides} />
        )}
      </main>

      <footer className="app-footer">
        酒店常旅客积分价值计算器 · 2026 国内实战基准（支持三层估值覆盖：单次临时覆盖 &gt; 全局自定义 &gt; 系统默认）
      </footer>
    </div>
  );
}
