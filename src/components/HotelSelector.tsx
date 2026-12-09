import React from 'react';
import { Building2, Globe } from 'lucide-react';
import { HOTEL_PROGRAMS } from '../data/hotelPrograms';
import { resolvePointValuation } from '../engine/calculator';
import { localizeProgram, localizeTier } from '../i18n/programEn';
import { getUiText } from '../i18n/translations';
import { Locale, ValuationOverrides } from '../types/loyalty';
import { ProgramDraftState } from '../utils/storage';

interface HotelSelectorProps {
  selectedProgramId: string;
  onSelect: (programId: string) => void;
  overrides: ValuationOverrides;
  drafts: Record<string, ProgramDraftState>;
  locale: Locale;
}

export const HotelSelector: React.FC<HotelSelectorProps> = ({
  selectedProgramId,
  onSelect,
  overrides,
  drafts,
  locale,
}) => {
  const t = getUiText(locale);
  const international = HOTEL_PROGRAMS.filter((p) => p.region === 'international');
  const domestic = HOTEL_PROGRAMS.filter((p) => p.region === 'domestic');

  const renderGroup = (
    title: string,
    icon: React.ReactNode,
    programs: typeof HOTEL_PROGRAMS
  ) => (
    <div className="region-row">
      <div className="region-label">
        {icon}
        <span>{title}</span>
      </div>
      <div className="hotel-grid">
        {programs.map((program) => {
          const val = resolvePointValuation(program, overrides);
          const locProg = localizeProgram(program, locale);
          const isActive = program.id === selectedProgramId;
          const draft = drafts[program.id];
          const tierId = draft?.tierId ?? program.tiers[0].id;
          const locTier = localizeTier(program, tierId, locale);
          const shortTierName =
            locale === 'zh'
              ? locTier.name.split(' ')[0].split('（')[0]
              : locTier.name.replace(' Elite', '').replace(' (Invite)', '');
          const activePromoCount =
            draft?.promotions.filter((p) => p.enabled).length ?? 0;

          const unitLabel = program.displayPerSingleUnit
            ? `¥${val.effectiveValuePer10kCny.toFixed(2)}/${locProg.pointUnitName}`
            : `¥${val.effectiveValuePer10kCny.toFixed(0)}/${locale === 'zh' ? '万分' : '10k'}`;

          return (
            <button
              key={program.id}
              type="button"
              className={`hotel-chip ${isActive ? 'active' : ''}`}
              style={{ ['--chip-accent' as string]: program.accentColor }}
              onClick={() => onSelect(program.id)}
            >
              <div className="hotel-chip-bar" />
              <div className="hotel-chip-name">
                <span>{locProg.name}</span>
                {activePromoCount > 0 && (
                  <span className="promo-count-pill">
                    {t.activePromoChip(activePromoCount)}
                  </span>
                )}
              </div>
              <div className="hotel-chip-val tabular">
                <span>{unitLabel}</span>
                <span>·</span>
                <span>{shortTierName}</span>
                {val.source === 'global_override' && (
                  <span className="override-pill">{t.customBadge}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="card hotel-selector-wrap">
      {renderGroup(t.intlGroupTitle, <Globe size={14} />, international)}
      {renderGroup(t.domGroupTitle, <Building2 size={14} />, domestic)}
    </div>
  );
};
