import React from 'react';
import { RefreshCw, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DEFAULT_EXCHANGE_RATES, HOTEL_PROGRAMS } from '../data/hotelPrograms';
import { getSystemDefaultPointValue } from '../engine/calculator';
import { localizeProgram } from '../i18n/programEn';
import { getUiText } from '../i18n/translations';
import { Locale, ValuationOverrides } from '../types/loyalty';

interface ValuationSettingsViewProps {
  overrides: ValuationOverrides;
  onChange: (next: ValuationOverrides) => void;
  locale: Locale;
}

export const ValuationSettingsView: React.FC<ValuationSettingsViewProps> = ({
  overrides,
  onChange,
  locale,
}) => {
  const t = getUiText(locale);
  const customCount = Object.keys(overrides.per10kCny).length;

  const setProgramOverride = (programId: string, rawVal: string) => {
    const trimmed = rawVal.trim();
    const nextMap = { ...overrides.per10kCny };
    if (trimmed === '') {
      delete nextMap[programId];
    } else {
      const num = Number(trimmed);
      if (Number.isFinite(num) && num >= 0) {
        nextMap[programId] = num;
      }
    }
    onChange({ ...overrides, per10kCny: nextMap });
  };

  const resetAll = () => {
    onChange({
      per10kCny: {},
      exchangeRates: { ...DEFAULT_EXCHANGE_RATES },
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card">
        <div className="fx-bar" style={{ marginBottom: 0 }}>
          <div>
            <h3 className="card-title">
              <RefreshCw size={16} color="var(--primary)" />
              <span>{t.fxTitle}</span>
            </h3>
            <p className="card-subtitle">{t.fxSubtitle}</p>
          </div>
          <div className="fx-inputs">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <span>1 USD =</span>
              <input
                type="number"
                className="mini-input tabular"
                step={0.01}
                min={0.1}
                value={overrides.exchangeRates.USD_CNY}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (v > 0) {
                    onChange({
                      ...overrides,
                      exchangeRates: { ...overrides.exchangeRates, USD_CNY: v },
                    });
                  }
                }}
              />
              <span>CNY</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <span>1 EUR =</span>
              <input
                type="number"
                className="mini-input tabular"
                step={0.01}
                min={0.1}
                value={overrides.exchangeRates.EUR_CNY}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (v > 0) {
                    onChange({
                      ...overrides,
                      exchangeRates: { ...overrides.exchangeRates, EUR_CNY: v },
                    });
                  }
                }}
              />
              <span>CNY</span>
            </label>

            <button type="button" className="btn" onClick={resetAll}>
              <RotateCcw size={13} />
              <span>{t.resetAllBtn}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <SlidersHorizontal size={16} color="var(--primary)" />
              <span>{t.valTableTitle}</span>
              {customCount > 0 && (
                <span className="badge-dot">{t.overriddenCount(customCount)}</span>
              )}
            </h3>
            <p className="card-subtitle">{t.valTableSubtitle}</p>
          </div>
        </div>

        <div className="val-table-wrap">
          <table className="val-table">
            <thead>
              <tr>
                <th>{t.colGroup}</th>
                <th>{t.colSettlement}</th>
                <th>{t.colDefault}</th>
                <th>{t.colOverride}</th>
                <th>{t.colNotes}</th>
              </tr>
            </thead>
            <tbody>
              {HOTEL_PROGRAMS.map((program) => {
                const locProg = localizeProgram(program, locale);
                const sysDefault = getSystemDefaultPointValue(
                  program,
                  overrides.exchangeRates
                );
                const customVal = overrides.per10kCny[program.id];
                const isOverridden = typeof customVal === 'number';
                const unitLabel = program.displayPerSingleUnit
                  ? t.unitPerSingle(locProg.pointUnitName)
                  : t.unitPer10k;

                return (
                  <tr key={program.id}>
                    <td style={{ minWidth: 160 }}>
                      <div style={{ fontWeight: 700 }}>{locProg.name}</div>
                      <div className="breakdown-sub">{locProg.programName}</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div>
                        {program.settlementCurrency} ·{' '}
                        {program.taxBasis === 'pre_tax'
                          ? t.preTaxShort
                          : t.postTaxShort}
                      </div>
                      <div className="breakdown-sub">
                        {locProg.valuationRangeText}
                      </div>
                    </td>
                    <td className="tabular" style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                      ¥{sysDefault.toFixed(program.displayPerSingleUnit ? 2 : 0)}{' '}
                      <span className="breakdown-sub">{unitLabel}</span>
                    </td>
                    <td style={{ minWidth: 185 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input
                          type="number"
                          className="mini-input tabular"
                          style={{ width: 96 }}
                          min={0}
                          step="any"
                          placeholder={`${sysDefault}`}
                          value={isOverridden ? customVal : ''}
                          onChange={(e) =>
                            setProgramOverride(program.id, e.target.value)
                          }
                        />
                        {isOverridden && (
                          <button
                            type="button"
                            className="btn btn-ghost"
                            title={t.resetSingleTitle}
                            onClick={() => setProgramOverride(program.id, '')}
                          >
                            <RotateCcw size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                    <td style={{ minWidth: 280, fontSize: 12, color: 'var(--text-secondary)' }}>
                      <div>{locProg.valuationNote}</div>
                      <div className="breakdown-sub" style={{ marginTop: 4 }}>
                        {t.rulePrefix}
                        {locProg.earningRuleSummary}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
