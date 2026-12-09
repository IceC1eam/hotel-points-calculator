import React, { useMemo } from 'react';
import { Scale } from 'lucide-react';
import { calculateCashVsPoints } from '../engine/calculator';
import { localizeProgram } from '../i18n/programEn';
import { getUiText } from '../i18n/translations';
import {
  AwardDiscountMode,
  HotelProgram,
  Locale,
  StayCalculationResult,
} from '../types/loyalty';
import { CompareDraftState } from '../utils/storage';

interface CashVsPointsViewProps {
  program: HotelProgram;
  stayResult: StayCalculationResult;
  nights: number;
  compareState: CompareDraftState;
  onChange: (patch: Partial<CompareDraftState>) => void;
  locale: Locale;
}

export const CashVsPointsView: React.FC<CashVsPointsViewProps> = ({
  program,
  stayResult,
  nights,
  compareState,
  onChange,
  locale,
}) => {
  const t = getUiText(locale);
  const locProg = localizeProgram(program, locale);
  const {
    pointsInputMode,
    awardPointsInput,
    awardCashCopayCny,
    awardDiscountMode,
    customDiscountPercent,
    includeForgonePoints,
  } = compareState;

  const cmp = useMemo(
    () =>
      calculateCashVsPoints({
        stayResult,
        pointsInputMode,
        awardPointsInput: Number(awardPointsInput) || 0,
        awardCashCopayCny: Number(awardCashCopayCny) || 0,
        awardDiscountMode,
        customDiscountPercent: Number(customDiscountPercent) || 0,
        nights,
        includeForgonePoints,
        locale,
      }),
    [
      stayResult,
      pointsInputMode,
      awardPointsInput,
      awardCashCopayCny,
      awardDiscountMode,
      customDiscountPercent,
      nights,
      includeForgonePoints,
      locale,
    ]
  );

  const unitLabel = program.displayPerSingleUnit
    ? t.unitPerSingle(locProg.pointUnitName)
    : t.unitPer10k;

  return (
    <div className="calc-layout">
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Scale size={16} color="var(--primary)" />
              <span>{t.compareTitle}</span>
            </h3>
            <p className="card-subtitle">
              {t.compareSubtitle(
                locProg.name,
                stayResult.totalCashPaidCny.toFixed(0),
                nights,
                stayResult.totalPoints.toLocaleString(),
                locProg.pointUnitName
              )}
            </p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label className="field-label">
              <span>{t.awardPointsLabel(locProg.pointUnitName)}</span>
              <div className="segmented">
                <button
                  type="button"
                  className={`segmented-btn ${pointsInputMode === 'per_night' ? 'active' : ''}`}
                  onClick={() => onChange({ pointsInputMode: 'per_night' })}
                >
                  {t.perNight}
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${pointsInputMode === 'total_stay' ? 'active' : ''}`}
                  onClick={() => onChange({ pointsInputMode: 'total_stay' })}
                >
                  {t.totalStay}
                </button>
              </div>
            </label>
            <input
              type="number"
              className="input tabular"
              min={0}
              value={awardPointsInput}
              onChange={(e) => onChange({ awardPointsInput: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="field-label">
              <span>{t.awardCopayLabel}</span>
            </label>
            <input
              type="number"
              className="input tabular"
              min={0}
              value={awardCashCopayCny}
              onChange={(e) => onChange({ awardCashCopayCny: e.target.value })}
            />
          </div>

          <div className="form-field full">
            <label className="field-label">
              <span>{t.awardDiscountLabel}</span>
              {locProg.awardDiscountHint && (
                <span className="field-hint">{locProg.awardDiscountHint}</span>
              )}
            </label>
            <div className="quick-tags">
              {t.awardDiscountModes.map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={`quick-tag ${awardDiscountMode === mode ? 'active' : ''}`}
                  onClick={() =>
                    onChange({ awardDiscountMode: mode as AwardDiscountMode })
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            {awardDiscountMode === 'custom_percent' && (
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {t.customDiscountLabel}
                </span>
                <input
                  type="number"
                  className="mini-input tabular"
                  min={0}
                  max={90}
                  value={customDiscountPercent}
                  onChange={(e) => onChange({ customDiscountPercent: e.target.value })}
                />
              </div>
            )}
          </div>

          <div className="form-field full">
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={includeForgonePoints}
                onChange={(e) => onChange({ includeForgonePoints: e.target.checked })}
              />
              <span>{t.forgonePointsLabel(stayResult.totalValueCny.toFixed(0))}</span>
            </label>
          </div>
        </div>
      </div>

      <div className="card">
        <div className={`verdict-banner ${cmp.recommendation}`}>
          <h3 className="verdict-title">
            {cmp.recommendation === 'points'
              ? t.verdictPoints
              : cmp.recommendation === 'cash'
                ? t.verdictCash
                : t.verdictNeutral}
          </h3>
          <p className="verdict-desc">{cmp.summary}</p>
        </div>

        <div className="kpi-grid">
          <div className="kpi-box">
            <div className="kpi-label">{t.realizedValueLabel}</div>
            <div className="kpi-val highlight tabular">
              ¥{cmp.realizedValuePer10kCny.toFixed(program.displayPerSingleUnit ? 2 : 0)}
            </div>
            <div className="breakdown-sub">{unitLabel}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">{t.cashOptionCostLabel}</div>
            <div className="kpi-val tabular">¥{cmp.cashOptionNetCostCny.toFixed(0)}</div>
            <div className="breakdown-sub">
              {includeForgonePoints ? t.forgoneIncluded : t.forgoneExcluded}
            </div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">{t.pointsOptionCostLabel}</div>
            <div className="kpi-val tabular">¥{cmp.pointsOptionCostCny.toFixed(0)}</div>
            <div className="breakdown-sub">
              {t.pointsConsumedSub(
                cmp.netAwardPointsRequired.toLocaleString(),
                locProg.pointUnitName
              )}
            </div>
          </div>
        </div>

        <div className="rule-banner">
          <div>
            • {t.benchmarkLine}
            <strong>
              ¥{stayResult.valuation.effectiveValuePer10kCny.toFixed(
                program.displayPerSingleUnit ? 2 : 0
              )}{' '}
              {unitLabel}
            </strong>
          </div>
          <div>
            • {t.vsBenchmarkLine}
            <strong>
              {cmp.vsBenchmarkPercent >= 0 ? '+' : ''}
              {cmp.vsBenchmarkPercent.toFixed(1)}%
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};
