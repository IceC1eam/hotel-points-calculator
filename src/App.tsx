import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Hotel,
  Info,
  Languages,
  RotateCcw,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { getProgramById } from './data/hotelPrograms';
import { calculateStayReturn } from './engine/calculator';
import {
  localizeBrandRate,
  localizeProgram,
  localizeTier,
} from './i18n/programEn';
import { getUiText } from './i18n/translations';
import { CurrencyCode, Locale, ValuationOverrides } from './types/loyalty';
import {
  CompareDraftState,
  createDefaultProgramDraft,
  loadLocale,
  loadProgramDrafts,
  loadSelectedProgramId,
  loadValuationOverrides,
  ProgramDraftState,
  saveLocale,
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
  const [locale, setLocale] = useState<Locale>(() => loadLocale());
  const [activeTab, setActiveTab] = useState<TabKey>('calculator');
  const [selectedProgramId, setSelectedProgramId] = useState<string>(() =>
    loadSelectedProgramId()
  );
  const [overrides, setOverrides] = useState<ValuationOverrides>(() =>
    loadValuationOverrides()
  );
  const [draftsByProgram, setDraftsByProgram] = useState<
    Record<string, ProgramDraftState>
  >(() => loadProgramDrafts());

  const t = getUiText(locale);
  const program = useMemo(
    () => getProgramById(selectedProgramId),
    [selectedProgramId]
  );
  const locProg = useMemo(
    () => localizeProgram(program, locale),
    [program, locale]
  );

  const currentDraft =
    draftsByProgram[program.id] ?? createDefaultProgramDraft(program);

  useEffect(() => {
    saveLocale(locale);
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title =
      locale === 'zh'
        ? '酒店常旅客积分价值计算器 | 12大集团官方规则与回血引擎'
        : 'Hotel Loyalty Points Calculator | 12 Hotel Groups Official Rules';
  }, [locale]);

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
        locale,
      }),
    [program, currentDraft, numericNights, overrides, parsedTempOverride, locale]
  );

  const customOverrideCount = Object.keys(overrides.per10kCny).length;
  const currentBrandLoc = localizeBrandRate(
    program,
    currentDraft.brandRateId,
    locale
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-block">
            <div className="brand-icon">
              <Hotel size={22} />
            </div>
            <div>
              <h1 className="brand-title">{t.appTitle}</h1>
              <p className="brand-subtitle">{t.appSubtitle}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <nav className="nav-tabs" aria-label="Main navigation">
              <button
                type="button"
                className={`nav-tab ${activeTab === 'calculator' ? 'active' : ''}`}
                onClick={() => setActiveTab('calculator')}
              >
                <Calculator size={15} />
                <span>{t.tabCalculator}</span>
              </button>
              <button
                type="button"
                className={`nav-tab ${activeTab === 'compare' ? 'active' : ''}`}
                onClick={() => setActiveTab('compare')}
              >
                <Scale size={15} />
                <span>{t.tabCompare}</span>
              </button>
              <button
                type="button"
                className={`nav-tab ${activeTab === 'valuations' ? 'active' : ''}`}
                onClick={() => setActiveTab('valuations')}
              >
                <SlidersHorizontal size={15} />
                <span>{t.tabValuations}</span>
                {customOverrideCount > 0 && (
                  <span className="badge-dot">{customOverrideCount}</span>
                )}
              </button>
            </nav>

            <button
              type="button"
              className="btn"
              onClick={() => setLocale((prev) => (prev === 'zh' ? 'en' : 'zh'))}
              title={locale === 'zh' ? 'Switch to English' : '切换为中文'}
            >
              <Languages size={14} />
              <span>{locale === 'zh' ? 'EN' : '中文'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeTab !== 'valuations' && (
          <HotelSelector
            selectedProgramId={selectedProgramId}
            onSelect={setSelectedProgramId}
            overrides={overrides}
            drafts={draftsByProgram}
            locale={locale}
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
                      <span>{locProg.name}</span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 500,
                          color: 'var(--text-muted)',
                        }}
                      >
                        ({locProg.programName})
                      </span>
                    </h3>
                    <p className="card-subtitle">{locProg.earningRuleSummary}</p>
                  </div>
                  <button
                    type="button"
                    className="btn"
                    title={t.resetGroupTitle}
                    onClick={resetCurrentProgramDraft}
                  >
                    <RotateCcw size={13} />
                    <span>{t.resetGroupBtn}</span>
                  </button>
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label className="field-label">{t.brandRateLabel}</label>
                    <select
                      className="select"
                      value={currentDraft.brandRateId}
                      onChange={(e) =>
                        updateCurrentDraft({ brandRateId: e.target.value })
                      }
                    >
                      {program.brandRates.map((b) => {
                        const lb = localizeBrandRate(program, b.id, locale);
                        return (
                          <option key={b.id} value={b.id}>
                            {lb.name}
                          </option>
                        );
                      })}
                    </select>
                    <span className="field-hint">{currentBrandLoc.examples}</span>
                  </div>

                  <div className="form-field">
                    <label className="field-label">{t.tierLabel}</label>
                    <select
                      className="select"
                      value={currentDraft.tierId}
                      onChange={(e) =>
                        updateCurrentDraft({ tierId: e.target.value })
                      }
                    >
                      {program.tiers.map((tier) => {
                        const lt = localizeTier(program, tier.id, locale);
                        return (
                          <option key={tier.id} value={tier.id}>
                            {lt.name}
                            {lt.note
                              ? locale === 'zh'
                                ? `（${lt.note}）`
                                : ` (${lt.note})`
                              : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="field-label">{t.nightsLabel}</label>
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
                          {n} {t.nightUnit}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label className="field-label">
                      <span>{t.priceLabel}</span>
                      <div className="segmented">
                        <button
                          type="button"
                          className={`segmented-btn ${currentDraft.priceMode === 'per_night' ? 'active' : ''}`}
                          onClick={() =>
                            updateCurrentDraft({ priceMode: 'per_night' })
                          }
                        >
                          {t.perNight}
                        </button>
                        <button
                          type="button"
                          className={`segmented-btn ${currentDraft.priceMode === 'total_stay' ? 'active' : ''}`}
                          onClick={() =>
                            updateCurrentDraft({ priceMode: 'total_stay' })
                          }
                        >
                          {t.totalStay}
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
                        <span>{t.taxSectionLabel}</span>
                        <div className="segmented">
                          <button
                            type="button"
                            className={`segmented-btn ${currentDraft.inputIncludesTax ? 'active' : ''}`}
                            onClick={() =>
                              updateCurrentDraft({ inputIncludesTax: true })
                            }
                          >
                            {t.inputIncludesTax}
                          </button>
                          <button
                            type="button"
                            className={`segmented-btn ${!currentDraft.inputIncludesTax ? 'active' : ''}`}
                            onClick={() =>
                              updateCurrentDraft({ inputIncludesTax: false })
                            }
                          >
                            {t.inputExcludesTax}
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
                          {t.taxRateSuffix}
                        </span>
                        <div className="quick-tags" style={{ marginTop: 0 }}>
                          {t.taxPresets.map(([rate, label]) => (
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
                          <span>{t.domesticTaxNote}</span>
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
                locale={locale}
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
              locale={locale}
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
            locale={locale}
          />
        )}

        {activeTab === 'valuations' && (
          <ValuationSettingsView
            overrides={overrides}
            onChange={setOverrides}
            locale={locale}
          />
        )}
      </main>

      <footer className="app-footer">{t.footerText}</footer>
    </div>
  );
}
