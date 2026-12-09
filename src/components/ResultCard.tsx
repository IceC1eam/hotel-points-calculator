import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { HotelProgram, StayCalculationResult } from '../types/loyalty';

interface ResultCardProps {
  program: HotelProgram;
  result: StayCalculationResult;
  nights: number;
  tempOverride: string;
  onTempOverrideChange: (val: string) => void;
  onOpenValuationSettings: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  program,
  result,
  nights,
  tempOverride,
  onTempOverrideChange,
  onOpenValuationSettings,
}) => {
  const unitSuffix = program.displayPerSingleUnit
    ? `元 / ${program.pointUnitName}`
    : '元 / 万分';

  const sourceBadge =
    result.valuation.source === 'temp_override'
      ? '单次临时覆盖'
      : result.valuation.source === 'global_override'
        ? '全局自定义估值'
        : '2026 系统默认基准';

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
            {program.programName} · 共 {nights} 晚
          </span>
          <span>{sourceBadge}</span>
        </div>
        <div className="hero-main-row">
          <div className="tabular">
            <span className="hero-points">
              {result.totalPoints.toLocaleString()}
            </span>
            <span className="hero-unit">{program.pointUnitName}</span>
          </div>
          <div className="hero-cny tabular">
            ≈ ¥{result.totalValueCny.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-box">
          <div className="kpi-label">综合回血率</div>
          <div className="kpi-val highlight tabular">
            {result.returnRatePercent.toFixed(1)}%
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">等效净总价</div>
          <div className="kpi-val tabular">
            ¥{result.effectiveNetTotalCny.toFixed(0)}
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">等效净单晚</div>
          <div className="kpi-val tabular">
            ¥{result.effectiveNetPerNightCny.toFixed(0)}
          </div>
        </div>
      </div>

      <div className="breakdown-list">
        <div className="breakdown-row">
          <div>
            <div className="breakdown-label">实付含税总房费</div>
            <div className="breakdown-sub">
              {program.taxBasis === 'pre_tax'
                ? `税前计分基数：${result.eligibleSpendInSettlement.toFixed(2)} ${result.settlementCurrency}`
                : `含税计分基数：${result.eligibleSpendInSettlement.toFixed(2)} ${result.settlementCurrency}`}
            </div>
          </div>
          <div className="breakdown-val tabular">
            ¥{result.totalCashPaidCny.toFixed(2)}
          </div>
        </div>

        <div className="breakdown-row">
          <div>
            <div className="breakdown-label">
              {program.isPercentCashback ? '等级基础返还' : '基础积分'}
            </div>
            {result.minGuaranteeTopUpPoints > 0 && (
              <div className="breakdown-sub">
                含官方保底补齐 +{result.minGuaranteeTopUpPoints.toLocaleString()}
              </div>
            )}
          </div>
          <div className="breakdown-val tabular">
            +{result.basePoints.toLocaleString()} {program.pointUnitName}
          </div>
        </div>

        {!program.isPercentCashback && (
          <div className="breakdown-row">
            <div>
              <div className="breakdown-label">会员等级加成</div>
              {result.hasOverrideMultiplier && (
                <div className="breakdown-sub">
                  已启用多倍积分房型，不叠加等级倍率
                </div>
              )}
            </div>
            <div className="breakdown-val tabular">
              +{result.eliteBonusPoints.toLocaleString()} {program.pointUnitName}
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
              style={{ color: item.points > 0 ? 'var(--primary)' : 'var(--text-muted)' }}
            >
              +{item.points.toLocaleString()} {program.pointUnitName}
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
            当前估值：{result.valuation.effectiveValuePer10kCny.toFixed(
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
            <span>全局估值设置</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="number"
            className="input tabular"
            style={{ height: 32, fontSize: 12 }}
            min={0}
            step="any"
            placeholder={`临时覆盖本次单价（默认 ${result.valuation.systemDefaultValuePer10kCny}）`}
            value={tempOverride}
            onChange={(e) => onTempOverrideChange(e.target.value)}
          />
          {tempOverride.trim() !== '' && (
            <button
              type="button"
              className="btn"
              style={{ height: 32, padding: '0 10px' }}
              title="清除单次临时覆盖"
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
            官方口径与取整说明
          </div>
          {result.formulaNotes.map((note, idx) => (
            <div key={idx}>• {note}</div>
          ))}
        </div>
      )}
    </div>
  );
};
