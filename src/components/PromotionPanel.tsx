import React, { useState } from 'react';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { HotelProgram, PromotionConfig, PromotionType } from '../types/loyalty';

interface PromotionPanelProps {
  program: HotelProgram;
  promotions: PromotionConfig[];
  onChange: (next: PromotionConfig[]) => void;
}

const PROMO_TYPE_LABELS: Record<PromotionType, string> = {
  per_night_flat: '每晚固定加赠（如闪促/Q1）',
  per_stay_flat: '每次入住固定加赠（如欢迎礼）',
  every_n_nights_flat: '满 N 晚送 X 分（如每 2 晚送 2000）',
  multiplier_base: '基础分多倍（如 2x / 3x）',
  override_multiplier: '覆盖型多倍房型（不叠加等级）',
  extra_spend_percent: '额外消费比例返还（如 +3% D$）',
};

export const PromotionPanel: React.FC<PromotionPanelProps> = ({
  program,
  promotions,
  onChange,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<PromotionType>('per_night_flat');
  const [newValue, setNewValue] = useState('2000');
  const [newEveryN, setNewEveryN] = useState('2');
  const [newRepeatable, setNewRepeatable] = useState(true);
  const [newMinNights, setNewMinNights] = useState('1');
  const [newCap, setNewCap] = useState('');

  const updatePromo = (id: string, patch: Partial<PromotionConfig>) => {
    onChange(promotions.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removePromo = (id: string) => {
    onChange(promotions.filter((p) => p.id !== id));
  };

  const handleAddCustom = () => {
    const val = Number(newValue);
    if (!Number.isFinite(val) || val <= 0) return;

    const customPromo: PromotionConfig = {
      id: `custom_${Date.now()}`,
      name: newName.trim() || `自定义：${PROMO_TYPE_LABELS[newType].split('（')[0]}`,
      description: '用户自定义叠加活动',
      type: newType,
      value: val,
      everyN: newType === 'every_n_nights_flat' ? Math.max(1, Number(newEveryN) || 2) : undefined,
      repeatable: newType === 'every_n_nights_flat' ? newRepeatable : undefined,
      minNights: Math.max(1, Number(newMinNights) || 1),
      cap: newCap.trim() ? Math.max(0, Number(newCap) || 0) : undefined,
      enabled: true,
      isPreset: false,
    };

    onChange([...promotions, customPromo]);
    setNewName('');
    setShowAddForm(false);
  };

  const enabledCount = promotions.filter((p) => p.enabled).length;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Sparkles size={16} color="var(--primary)" />
            <span>常见促销活动与奖励叠加</span>
            {enabledCount > 0 && (
              <span className="badge-dot">{enabledCount} 项生效</span>
            )}
          </h3>
          <p className="card-subtitle">
            支持多活动同时勾选；国际集团 2x/3x 默认基于基础分翻倍，不重复乘会员等级加成
          </p>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => setShowAddForm((v) => !v)}
        >
          <Plus size={14} />
          <span>自定义活动</span>
        </button>
      </div>

      {showAddForm && (
        <div
          className="rule-banner"
          style={{ marginBottom: 14, padding: 14, gap: 10 }}
        >
          <div className="form-grid">
            <div className="form-field">
              <label className="field-label">活动名称</label>
              <input
                className="input"
                placeholder="例如：飞猪双11闪促 / 定向任务"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="field-label">活动类型</label>
              <select
                className="select"
                value={newType}
                onChange={(e) => setNewType(e.target.value as PromotionType)}
              >
                {Object.entries(PROMO_TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="field-label">
                {newType === 'multiplier_base' || newType === 'override_multiplier'
                  ? '总倍率（如 2 表示 2x，3 表示 3x）'
                  : newType === 'extra_spend_percent'
                    ? '额外返还比例（%）'
                    : `赠送数值（${program.pointUnitName}）`}
              </label>
              <input
                type="number"
                className="input"
                min={0}
                step="any"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
              />
            </div>

            {newType === 'every_n_nights_flat' && (
              <div className="form-field">
                <label className="field-label">每满 N 晚触发</label>
                <div className="input-row">
                  <input
                    type="number"
                    className="input"
                    min={1}
                    value={newEveryN}
                    onChange={(e) => setNewEveryN(e.target.value)}
                  />
                  <select
                    className="select"
                    value={newRepeatable ? 'loop' : 'once'}
                    onChange={(e) => setNewRepeatable(e.target.value === 'loop')}
                  >
                    <option value="loop">循环触发</option>
                    <option value="once">仅触发 1 次</option>
                  </select>
                </div>
              </div>
            )}

            <div className="form-field">
              <label className="field-label">最少连住晚数门槛</label>
              <input
                type="number"
                className="input"
                min={1}
                value={newMinNights}
                onChange={(e) => setNewMinNights(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="field-label">
                奖励上限（可选，留空不封顶）
              </label>
              <input
                type="number"
                className="input"
                min={0}
                placeholder="不限"
                value={newCap}
                onChange={(e) => setNewCap(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button
              type="button"
              className="btn"
              onClick={() => setShowAddForm(false)}
            >
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAddCustom}
            >
              添加并启用
            </button>
          </div>
        </div>
      )}

      <div className="promo-list">
        {promotions.map((promo) => (
          <div
            key={promo.id}
            className={`promo-item ${promo.enabled ? 'enabled' : ''}`}
          >
            <div className="promo-top">
              <label className="promo-check">
                <input
                  type="checkbox"
                  checked={promo.enabled}
                  onChange={(e) =>
                    updatePromo(promo.id, { enabled: e.target.checked })
                  }
                />
                <div>
                  <div className="promo-name">{promo.name}</div>
                  {promo.description && (
                    <div className="promo-desc">{promo.description}</div>
                  )}
                </div>
              </label>
              {!promo.isPreset && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  title="删除自定义活动"
                  onClick={() => removePromo(promo.id)}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            {promo.enabled && (
              <div className="promo-inline-edit">
                {(promo.type === 'per_night_flat' ||
                  promo.type === 'per_stay_flat') && (
                  <>
                    <span>
                      {promo.type === 'per_night_flat' ? '每晚赠送：' : '每次入住赠送：'}
                    </span>
                    <input
                      type="number"
                      className="mini-input tabular"
                      min={0}
                      value={promo.value}
                      onChange={(e) =>
                        updatePromo(promo.id, {
                          value: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                    <span>{program.pointUnitName}</span>
                  </>
                )}

                {promo.type === 'every_n_nights_flat' && (
                  <>
                    <span>每满</span>
                    <input
                      type="number"
                      className="mini-input tabular"
                      style={{ width: 56 }}
                      min={1}
                      value={promo.everyN ?? 2}
                      onChange={(e) =>
                        updatePromo(promo.id, {
                          everyN: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                    />
                    <span>晚送</span>
                    <input
                      type="number"
                      className="mini-input tabular"
                      min={0}
                      value={promo.value}
                      onChange={(e) =>
                        updatePromo(promo.id, {
                          value: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                    <span>{program.pointUnitName}</span>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(promo.repeatable)}
                        onChange={(e) =>
                          updatePromo(promo.id, { repeatable: e.target.checked })
                        }
                      />
                      循环触发
                    </label>
                  </>
                )}

                {(promo.type === 'multiplier_base' ||
                  promo.type === 'override_multiplier') && (
                  <>
                    <span>
                      {promo.type === 'override_multiplier'
                        ? '房型固定总倍率：'
                        : '基础分总倍率：'}
                    </span>
                    <input
                      type="number"
                      className="mini-input tabular"
                      style={{ width: 68 }}
                      min={1}
                      step={0.5}
                      value={promo.value}
                      onChange={(e) =>
                        updatePromo(promo.id, {
                          value: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                    />
                    <span>x</span>
                  </>
                )}

                {promo.type === 'extra_spend_percent' && (
                  <>
                    <span>额外返还比例：</span>
                    <input
                      type="number"
                      className="mini-input tabular"
                      style={{ width: 68 }}
                      min={0}
                      step={0.5}
                      value={promo.value}
                      onChange={(e) =>
                        updatePromo(promo.id, {
                          value: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                    <span>%</span>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
