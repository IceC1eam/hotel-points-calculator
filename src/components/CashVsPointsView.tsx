import React, { useMemo, useState } from 'react';
import { Scale } from 'lucide-react';
import { calculateCashVsPoints } from '../engine/calculator';
import {
  AwardDiscountMode,
  HotelProgram,
  StayCalculationResult,
} from '../types/loyalty';

interface CashVsPointsViewProps {
  program: HotelProgram;
  stayResult: StayCalculationResult;
  nights: number;
}

export const CashVsPointsView: React.FC<CashVsPointsViewProps> = ({
  program,
  stayResult,
  nights,
}) => {
  const [pointsInputMode, setPointsInputMode] = useState<'per_night' | 'total_stay'>('per_night');
  const [awardPointsInput, setAwardPointsInput] = useState<string>(
    program.displayPerSingleUnit ? '150' : '20000'
  );
  const [awardCashCopayCny, setAwardCashCopayCny] = useState<string>('0');
  const [awardDiscountMode, setAwardDiscountMode] = useState<AwardDiscountMode>('none');
  const [customDiscountPercent, setCustomDiscountPercent] = useState<string>('15');
  const [includeForgonePoints, setIncludeForgonePoints] = useState<boolean>(true);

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
    ]
  );

  const unitLabel = program.displayPerSingleUnit
    ? `元 / ${program.pointUnitName}`
    : '元 / 万分';

  return (
    <div className="calc-layout">
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Scale size={16} color="var(--primary)" />
              <span>现金订 vs 积分房比价参数</span>
            </h3>
            <p className="card-subtitle">
              自动关联「入住回血计算」中的 {program.name} 现金房价（¥
              {stayResult.totalCashPaidCny.toFixed(0)} / {nights} 晚）与回血积分（
              {stayResult.totalPoints.toLocaleString()} {program.pointUnitName}）
            </p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label className="field-label">
              <span>积分房所需{program.pointUnitName}</span>
              <div className="segmented">
                <button
                  type="button"
                  className={`segmented-btn ${pointsInputMode === 'per_night' ? 'active' : ''}`}
                  onClick={() => setPointsInputMode('per_night')}
                >
                  每晚
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${pointsInputMode === 'total_stay' ? 'active' : ''}`}
                  onClick={() => setPointsInputMode('total_stay')}
                >
                  总计
                </button>
              </div>
            </label>
            <input
              type="number"
              className="input tabular"
              min={0}
              value={awardPointsInput}
              onChange={(e) => setAwardPointsInput(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="field-label">
              <span>积分房额外现金税费/杂费（CNY）</span>
            </label>
            <input
              type="number"
              className="input tabular"
              min={0}
              value={awardCashCopayCny}
              onChange={(e) => setAwardCashCopayCny(e.target.value)}
            />
          </div>

          <div className="form-field full">
            <label className="field-label">
              <span>连住积分优惠</span>
              {program.awardDiscountHint && (
                <span className="field-hint">{program.awardDiscountHint}</span>
              )}
            </label>
            <div className="quick-tags">
              {(
                [
                  ['none', '无额外优惠'],
                  ['stay5_pay4', '住五免一（需 ≥ 5 晚）'],
                  ['stay4_pay3', '住四免一（需 ≥ 4 晚）'],
                  ['custom_percent', '自定义积分折扣'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={`quick-tag ${awardDiscountMode === mode ? 'active' : ''}`}
                  onClick={() => setAwardDiscountMode(mode)}
                >
                  {label}
                </button>
              ))}
            </div>
            {awardDiscountMode === 'custom_percent' && (
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  减免比例（%）：
                </span>
                <input
                  type="number"
                  className="mini-input tabular"
                  min={0}
                  max={90}
                  value={customDiscountPercent}
                  onChange={(e) => setCustomDiscountPercent(e.target.value)}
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
                onChange={(e) => setIncludeForgonePoints(e.target.checked)}
              />
              <span>
                将「改用积分房而放弃的现金入住回血积分（约 ¥
                {stayResult.totalValueCny.toFixed(0)}）」计入机会成本（推荐开启）
              </span>
            </label>
          </div>
        </div>
      </div>

      <div className="card">
        <div className={`verdict-banner ${cmp.recommendation}`}>
          <h3 className="verdict-title">
            {cmp.recommendation === 'points'
              ? '建议：积分兑换更划算'
              : cmp.recommendation === 'cash'
                ? '建议：直接现金预订更划算'
                : '建议：两者成本基本持平'}
          </h3>
          <p className="verdict-desc">{cmp.summary}</p>
        </div>

        <div className="kpi-grid">
          <div className="kpi-box">
            <div className="kpi-label">实际用出单价</div>
            <div className="kpi-val highlight tabular">
              ¥{cmp.realizedValuePer10kCny.toFixed(program.displayPerSingleUnit ? 2 : 0)}
            </div>
            <div className="breakdown-sub">{unitLabel}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">现金订等效净成本</div>
            <div className="kpi-val tabular">¥{cmp.cashOptionNetCostCny.toFixed(0)}</div>
            <div className="breakdown-sub">
              {includeForgonePoints ? '已扣除回血价值' : '未扣回血价值'}
            </div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">积分订等效成本</div>
            <div className="kpi-val tabular">¥{cmp.pointsOptionCostCny.toFixed(0)}</div>
            <div className="breakdown-sub">
              消耗 {cmp.netAwardPointsRequired.toLocaleString()} {program.pointUnitName}
            </div>
          </div>
        </div>

        <div className="rule-banner">
          <div>
            • 当前基准估值：
            <strong>
              ¥{stayResult.valuation.effectiveValuePer10kCny.toFixed(
                program.displayPerSingleUnit ? 2 : 0
              )}{' '}
              {unitLabel}
            </strong>
          </div>
          <div>
            • 本次兑换相对基准：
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
