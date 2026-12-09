import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Hotel,
  Info,
  RotateCcw,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { getProgramById } from './data/hotelPrograms';
import { calculateStayReturn } from './engine/calculator';
import { CurrencyCode, ValuationOverrides } from './types/loyalty';
import {
  CompareDraftState,
  createDefaultProgramDraft,
  loadProgramDrafts,
  loadSelectedProgramId,
  loadValuationOverrides,
  ProgramDraftState,
  saveProgramDrafts,
  saveSelectedProgramId,
  saveValuationOverrides,
} from './utils/storage';
import { HotelSelector } from './components/HotelSelector';
import { PromotionPanel } from './components/PromotionPanel';
import { ResultCard } from './components/ResultCard';
import { CashVsPointsView } from './components/CashVsPointsView';
import { ValuationSettingsView } from './components/ValuationSettingsView';

type TabKey = 'calculator' | 'compare' | 'valuations';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('calculator');
  const [selectedProgramId, setSelectedProgramId] = useState<string>(() =>
    loadSelectedProgramId()
  );
  const [overrides, setOverrides] = useState<ValuationOverrides>(() =>
    loadValuationOverrides()
  );

  // 每个酒店集团独立维护完整的会员等级、品牌、房价、活动、比价状态，并自动持久化
  const [draftsByProgram, setDraftsByProgram] = useState<
    Record<string, ProgramDraftState>
  >(() => loadProgramDrafts());

  const program = useMemo(
    () => getProgramById(selectedProgramId),
    [selectedProgramId]
  );

  const currentDraft =
    draftsByProgram[program.id] ?? createDefaultProgramDraft(program);

  // 自动持久化估值覆盖、各集团完整草稿、当前选中的集团
  useEffect(() => {
    saveValuationOverrides(overrides);
  }, [overrides]);

  useEffect(() => {
    saveProgramDrafts(draftsByProgram);
  }, [draftsByProgram]);

  useEffect(() => {
    saveSelectedProgramId(selectedProgramId);
  }, [selectedProgramId]);

  const updateCurrentDraft = (patch: Partial<ProgramDraftState>) => {
    setDraftsByProgram((prev) => ({
      ...prev,
      [program.id]: {
        ...(prev[program.id] ?? createDefaultProgramDraft(program)),
        ...patch,
      },
    }));
  };

  const updateCurrentCompare = (patch: Partial<CompareDraftState>) => {
    setDraftsByProgram((prev) => {
      const existing = prev[program.id] ?? createDefaultProgramDraft(program);
      return {
        ...prev,
        [program.id]: {
          ...existing,
          compare: {
            ...existing.compare,
            ...patch,
          },
        },
      };
    });
  };

  const resetCurrentProgramDraft = () => {
    setDraftsByProgram((prev) => ({
      ...prev,
      [program.id]: createDefaultProgramDraft(program),
    }));
  };

  const numericNights = Math.max(1, Math.floor(Number(currentDraft.nights) || 1));
  const parsedTempOverride =
    currentDraft.tempOverride.trim() !== '' &&
    Number.isFinite(Number(currentDraft.tempOverride))
      ? Math.max(0, Number(currentDraft.tempOverride))
      : undefined;

  const stayResult = useMemo(
    () =>
      calculateStayReturn({
        program,
        brandRateId: currentDraft.brandRateId,
        tierId: currentDraft.tierId,
        nights: numericNights,
        priceMode: currentDraft.priceMode,
        inputAmount: Number(currentDraft.inputAmount) || 0,
        inputCurrency: currentDraft.inputCurrency,
        inputIncludesTax: currentDraft.inputIncludesTax,
        taxRatePercent: Number(currentDraft.taxRatePercent) || 0,
        promotions: currentDraft.promotions,
        overrides,
        tempPointValueOverride: parsedTempOverride,
      }),
    [program, currentDraft, numericNights, overrides, parsedTempOverride]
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
                12 大国际/国内集团 · 2026 国内实战基准 · 各集团配置自动记忆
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
            onSelect={setSelectedProgramId}
            overrides={overrides}
            drafts={draftsByProgram}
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
                  <button
                    type="button"
                    className="btn"
                    title="重置当前酒店集团的填写信息与活动"
                    onClick={resetCurrentProgramDraft}
                  >
                    <RotateCcw size={13} />
                    <span>重置本集团</span>
                  </button>
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label className="field-label">品牌倍率档位</label>
                    <select
                      className="select"
                      value={currentDraft.brandRateId}
                      onChange={(e) =>
                        updateCurrentDraft({ brandRateId: e.target.value })
                      }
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
                          program.brandRates.find(
                            (b) => b.id === currentDraft.brandRateId
                          ) ?? program.brandRates[0]
                        ).examples
                      }
                    </span>
                  </div>

                  <div className="form-field">
                    <label className="field-label">会员等级（独立记忆）</label>
                    <select
                      className="select"
                      value={currentDraft.tierId}
                      onChange={(e) =>
                        updateCurrentDraft({ tierId: e.target.value })
                      }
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
                      value={currentDraft.nights}
                      onChange={(e) =>
                        updateCurrentDraft({ nights: e.target.value })
                      }
                    />
                    <div className="quick-tags">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={`quick-tag ${numericNights === n ? 'active' : ''}`}
                          onClick={() => updateCurrentDraft({ nights: String(n) })}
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
                          className={`segmented-btn ${currentDraft.priceMode === 'per_night' ? 'active' : ''}`}
                          onClick={() =>
                            updateCurrentDraft({ priceMode: 'per_night' })
                          }
                        >
                          每晚
                        </button>
                        <button
                          type="button"
                          className={`segmented-btn ${currentDraft.priceMode === 'total_stay' ? 'active' : ''}`}
                          onClick={() =>
                            updateCurrentDraft({ priceMode: 'total_stay' })
                          }
                        >
                          总计
                        </button>
                      </div>
                    </label>
                    <div className="input-row">
                      <select
                        className="select"
                        style={{ width: 92, flexShrink: 0 }}
                        value={currentDraft.inputCurrency}
                        onChange={(e) =>
                          updateCurrentDraft({
                            inputCurrency: e.target.value as CurrencyCode,
                          })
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
                        value={currentDraft.inputAmount}
                        onChange={(e) =>
                          updateCurrentDraft({ inputAmount: e.target.value })
                        }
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
                            className={`segmented-btn ${currentDraft.inputIncludesTax ? 'active' : ''}`}
                            onClick={() =>
                              updateCurrentDraft({ inputIncludesTax: true })
                            }
                          >
                            输入为含税总价
                          </button>
                          <button
                            type="button"
                            className={`segmented-btn ${!currentDraft.inputIncludesTax ? 'active' : ''}`}
                            onClick={() =>
                              updateCurrentDraft({ inputIncludesTax: false })
                            }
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
                          value={currentDraft.taxRatePercent}
                          onChange={(e) =>
                            updateCurrentDraft({ taxRatePercent: e.target.value })
                          }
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
                              className={`quick-tag ${currentDraft.taxRatePercent === rate ? 'active' : ''}`}
                              onClick={() =>
                                updateCurrentDraft({ taxRatePercent: rate })
                              }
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
                promotions={currentDraft.promotions}
                onChange={(nextPromos) =>
                  updateCurrentDraft({ promotions: nextPromos })
                }
              />
            </div>

            {/* 右侧粘性结果汇总卡 */}
            <ResultCard
              program={program}
              result={stayResult}
              nights={numericNights}
              tempOverride={currentDraft.tempOverride}
              onTempOverrideChange={(val) =>
                updateCurrentDraft({ tempOverride: val })
              }
              onOpenValuationSettings={() => setActiveTab('valuations')}
            />
          </div>
        )}

        {activeTab === 'compare' && (
          <CashVsPointsView
            program={program}
            stayResult={stayResult}
            nights={numericNights}
            compareState={currentDraft.compare}
            onChange={updateCurrentCompare}
          />
        )}

        {activeTab === 'valuations' && (
          <ValuationSettingsView overrides={overrides} onChange={setOverrides} />
        )}
      </main>

      <footer className="app-footer">
        酒店常旅客积分价值计算器 · 2026 国内实战基准（支持各集团独立状态记忆与本地自动持久化）
      </footer>
    </div>
  );
}
