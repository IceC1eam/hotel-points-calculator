import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { localizeProgram } from '../i18n/programEn';
import { getUiText } from '../i18n/translations';
import { HotelProgram, Locale, StayCalculationResult } from '../types/loyalty';

interface ResultCardProps {
  program: HotelProgram;
  result: StayCalculationResult;
  nights: number;
  tempOverride: string;
  onTempOverrideChange: (val: string) => void;
  onOpenValuationSettings: () => void;
  locale: Locale;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  program,
  result,
  nights,
  tempOverride,
  onTempOverrideChange,
  onOpenValuationSettings,
  locale,
}) => {
  const t = getUiText(locale);
  const locProg = localizeProgram(program, locale);
  const unitSuffix = program.displayPerSingleUnit
    ? t.unitPerSingle(locProg.pointUnitName)
    : t.unitPer10k;

  const sourceBadge =
    result.valuation.source === 'temp_override'
      ? t.sourceTemp
      : result.valuation.source === 'global_override'
        ? t.sourceGlobal
        : t.sourceDefault;

  return (
    <div className="card sticky-panel">
      <div
        className="hero-result"
        style={{
          background: `linear-gradient(135deg, #0f172a 0%, ${program.accentColor} 160%)`,
        }}
      >
        <div className="hero-top-tag">
          <span>
            {locProg.programName} · {t.totalNightsTag(nights)}
          </span>
          <span>{sourceBadge}</span>
        </div>
        <div className="hero-main-row">
          <div className="tabular">
            <span className="hero-points">
              {result.totalPoints.toLocaleString()}
            </span>
            <span className="hero-unit">{locProg.pointUnitName}</span>
          </div>
          <div className="hero-cny tabular">
            ≈ ¥{result.totalValueCny.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-box">
          <div className="kpi-label">{t.returnRate}</div>
          <div className="kpi-val highlight tabular">
            {result.returnRatePercent.toFixed(1)}%
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">{t.effectiveNetTotal}</div>
          <div className="kpi-val tabular">
            ¥{result.effectiveNetTotalCny.toFixed(0)}
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">{t.effectiveNetPerNight}</div>
          <div className="kpi-val tabular">
            ¥{result.effectiveNetPerNightCny.toFixed(0)}
          </div>
        </div>
      </div>

      <div className="breakdown-list">
        <div className="breakdown-row">
          <div>
            <div className="breakdown-label">{t.totalCashPaid}</div>
            <div className="breakdown-sub">
              {program.taxBasis === 'pre_tax'
                ? t.preTaxBasisText(
                    result.eligibleSpendInSettlement.toFixed(2),
                    result.settlementCurrency
                  )
                : t.postTaxBasisText(
                    result.eligibleSpendInSettlement.toFixed(2),
                    result.settlementCurrency
                  )}
            </div>
          </div>
          <div className="breakdown-val tabular">
            ¥{result.totalCashPaidCny.toFixed(2)}
          </div>
        </div>

        <div className="breakdown-row">
          <div>
            <div className="breakdown-label">
              {program.isPercentCashback ? t.baseCashbackLabel : t.basePointsLabel}
            </div>
            {result.minGuaranteeTopUpPoints > 0 && (
              <div className="breakdown-sub">
                {t.minGuaranteeSub(result.minGuaranteeTopUpPoints.toLocaleString())}
              </div>
            )}
          </div>
          <div className="breakdown-val tabular">
            +{result.basePoints.toLocaleString()} {locProg.pointUnitName}
          </div>
        </div>

        {!program.isPercentCashback && (
          <div className="breakdown-row">
            <div>
              <div className="breakdown-label">{t.eliteBonusLabel}</div>
              {result.hasOverrideMultiplier && (
                <div className="breakdown-sub">{t.overrideEliteSub}</div>
              )}
            </div>
            <div className="breakdown-val tabular">
              +{result.eliteBonusPoints.toLocaleString()} {locProg.pointUnitName}
            </div>
          </div>
        )}

        {result.promoBreakdown.map((item) => (
          <div className="breakdown-row" key={item.id}>
            <div>
              <div className="breakdown-label">{item.name}</div>
              <div className="breakdown-sub">{item.detail}</div>
            </div>
            <div
              className="breakdown-val tabular"
              style={{
                color: item.points > 0 ? 'var(--primary)' : 'var(--text-muted)',
              }}
            >
              +{item.points.toLocaleString()} {locProg.pointUnitName}
            </div>
          </div>
        ))}
      </div>

      {/* 单次试算临时覆盖估值 */}
      <div
        className={`temp-override-box ${
          result.valuation.source === 'temp_override' ? '' : 'default-state'
        }`}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
            gap: 8,
          }}
        >
          <span style={{ fontWeight: 700 }}>
            {t.currentValuation}
            {result.valuation.effectiveValuePer10kCny.toFixed(
              program.displayPerSingleUnit ? 2 : 0
            )}{' '}
            {unitSuffix}
          </span>
          <button
            type="button"
            className="btn"
            style={{ height: 26, padding: '0 8px', fontSize: 11 }}
            onClick={onOpenValuationSettings}
          >
            <SlidersHorizontal size={12} />
            <span>{t.globalValBtn}</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="number"
            className="input tabular"
            style={{ height: 32, fontSize: 12 }}
            min={0}
            step="any"
            placeholder={t.tempOverridePlaceholder(
              result.valuation.systemDefaultValuePer10kCny
            )}
            value={tempOverride}
            onChange={(e) => onTempOverrideChange(e.target.value)}
          />
          {tempOverride.trim() !== '' && (
            <button
              type="button"
              className="btn"
              style={{ height: 32, padding: '0 10px' }}
              title={t.clearTempTitle}
              onClick={() => onTempOverrideChange('')}
            >
              <RotateCcw size={13} />
            </button>
          )}
        </div>
      </div>

      {result.formulaNotes.length > 0 && (
        <div className="rule-banner" style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 600, color: 'var(--text)' }}>
            {t.formulaNotesTitle}
          </div>
          {result.formulaNotes.map((note, idx) => (
            <div key={idx}>• {note}</div>
          ))}
        </div>
      )}
    </div>
  );
};
