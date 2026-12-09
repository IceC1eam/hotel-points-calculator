import React from 'react';
import { RefreshCw, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DEFAULT_EXCHANGE_RATES, HOTEL_PROGRAMS } from '../data/hotelPrograms';
import { getSystemDefaultPointValue } from '../engine/calculator';
import { ValuationOverrides } from '../types/loyalty';

interface ValuationSettingsViewProps {
  overrides: ValuationOverrides;
  onChange: (next: ValuationOverrides) => void;
}

export const ValuationSettingsView: React.FC<ValuationSettingsViewProps> = ({
  overrides,
  onChange,
}) => {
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
              <span>基准汇率设置（实时联动外币结算与刚兑型积分）</span>
            </h3>
            <p className="card-subtitle">
              修改汇率后，国际 8 家消费折算及雅高 / 香格里拉 / GHA 刚兑默认估值会自动同步更新
            </p>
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
              <span>全部恢复 2026 默认</span>
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <SlidersHorizontal size={16} color="var(--primary)" />
              <span>12 大酒店集团积分估值覆盖表</span>
              {customCount > 0 && (
                <span className="badge-dot">{customCount} 项已覆盖</span>
              )}
            </h3>
            <p className="card-subtitle">
              留空则使用系统默认基准（自动保存在本地浏览器）；输入自定义值将全局覆盖该集团估值
            </p>
          </div>
        </div>

        <div className="val-table-wrap">
          <table className="val-table">
            <thead>
              <tr>
                <th>酒店集团 / 计划</th>
                <th>结算与口径</th>
                <th>2026 系统默认基准</th>
                <th>全局自定义覆盖</th>
                <th>贬值背景与官方规则要点</th>
              </tr>
            </thead>
            <tbody>
              {HOTEL_PROGRAMS.map((program) => {
                const sysDefault = getSystemDefaultPointValue(
                  program,
                  overrides.exchangeRates
                );
                const customVal = overrides.per10kCny[program.id];
                const isOverridden = typeof customVal === 'number';
                const unitLabel = program.displayPerSingleUnit
                  ? `元/${program.pointUnitName}`
                  : '元/万分';

                return (
                  <tr key={program.id}>
                    <td style={{ minWidth: 160 }}>
                      <div style={{ fontWeight: 700 }}>{program.name}</div>
                      <div className="breakdown-sub">{program.programName}</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div>
                        {program.settlementCurrency} ·{' '}
                        {program.taxBasis === 'pre_tax' ? '税前净消费' : '含税实付'}
                      </div>
                      <div className="breakdown-sub">
                        {program.valuationRangeText}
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
                            title="恢复默认"
                            onClick={() => setProgramOverride(program.id, '')}
                          >
                            <RotateCcw size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                    <td style={{ minWidth: 280, fontSize: 12, color: 'var(--text-secondary)' }}>
                      <div>{program.valuationNote}</div>
                      <div className="breakdown-sub" style={{ marginTop: 4 }}>
                        规则：{program.earningRuleSummary}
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
