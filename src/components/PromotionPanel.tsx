import React, { useState } from 'react';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { localizeProgram, localizePromo } from '../i18n/programEn';
import { getUiText } from '../i18n/translations';
import {
  HotelProgram,
  Locale,
  PromotionConfig,
  PromotionType,
} from '../types/loyalty';

interface PromotionPanelProps {
  program: HotelProgram;
  promotions: PromotionConfig[];
  onChange: (next: PromotionConfig[]) => void;
  locale: Locale;
}

export const PromotionPanel: React.FC<PromotionPanelProps> = ({
  program,
  promotions,
  onChange,
  locale,
}) => {
  const t = getUiText(locale);
  const locProg = localizeProgram(program, locale);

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

    const fallbackName = t.promoTypeLabels[newType].split('（')[0].split(' (')[0];
    const customPromo: PromotionConfig = {
      id: `custom_${Date.now()}`,
      name: newName.trim() || `${t.customPromoPrefix}${fallbackName}`,
      description: t.customPromoDesc,
      type: newType,
      value: val,
      everyN:
        newType === 'every_n_nights_flat'
          ? Math.max(1, Number(newEveryN) || 2)
          : undefined,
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
            <span>{t.promoTitle}</span>
            {enabledCount > 0 && (
              <span className="badge-dot">{t.promoActiveCount(enabledCount)}</span>
            )}
          </h3>
          <p className="card-subtitle">{t.promoSubtitle}</p>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => setShowAddForm((v) => !v)}
        >
          <Plus size={14} />
          <span>{t.addCustomPromo}</span>
        </button>
      </div>

      {showAddForm && (
        <div
          className="rule-banner"
          style={{ marginBottom: 14, padding: 14, gap: 10 }}
        >
          <div className="form-grid">
            <div className="form-field">
              <label className="field-label">{t.promoNameLabel}</label>
              <input
                className="input"
                placeholder={t.promoNamePlaceholder}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="field-label">{t.promoTypeLabel}</label>
              <select
                className="select"
                value={newType}
                onChange={(e) => setNewType(e.target.value as PromotionType)}
              >
                {Object.entries(t.promoTypeLabels).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="field-label">
                {newType === 'multiplier_base' || newType === 'override_multiplier'
                  ? t.promoMultiplierLabel
                  : newType === 'extra_spend_percent'
                    ? t.promoPercentLabel
                    : t.promoPointsLabel(locProg.pointUnitName)}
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
                <label className="field-label">{t.promoEveryNLabel}</label>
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
                    <option value="loop">{t.promoLoop}</option>
                    <option value="once">{t.promoOnce}</option>
                  </select>
                </div>
              </div>
            )}

            <div className="form-field">
              <label className="field-label">{t.promoMinNightsLabel}</label>
              <input
                type="number"
                className="input"
                min={1}
                value={newMinNights}
                onChange={(e) => setNewMinNights(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="field-label">{t.promoCapLabel}</label>
              <input
                type="number"
                className="input"
                min={0}
                placeholder={t.promoCapPlaceholder}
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
              {t.cancel}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAddCustom}
            >
              {t.addAndEnable}
            </button>
          </div>
        </div>
      )}

      <div className="promo-list">
        {promotions.map((promo) => {
          const locPromo = localizePromo(program, promo, locale);
          return (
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
                    <div className="promo-name">{locPromo.name}</div>
                    {locPromo.description && (
                      <div className="promo-desc">{locPromo.description}</div>
                    )}
                  </div>
                </label>
                {!promo.isPreset && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    title={t.deleteCustomPromo}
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
                        {promo.type === 'per_night_flat'
                          ? t.inlinePerNight
                          : t.inlinePerStay}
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
                      <span>{locProg.pointUnitName}</span>
                    </>
                  )}

                  {promo.type === 'every_n_nights_flat' && (
                    <>
                      <span>{t.inlineEvery}</span>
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
                      <span>{t.inlineNightsGive}</span>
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
                      <span>{locProg.pointUnitName}</span>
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
                        {t.promoLoop}
                      </label>
                    </>
                  )}

                  {(promo.type === 'multiplier_base' ||
                    promo.type === 'override_multiplier') && (
                    <>
                      <span>
                        {promo.type === 'override_multiplier'
                          ? t.inlineOverrideMult
                          : t.inlineBaseMult}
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
                      <span>{t.inlineExtraPct}</span>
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
          );
        })}
      </div>
    </div>
  );
};
