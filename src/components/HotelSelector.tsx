import React from 'react';
import { Building2, Globe } from 'lucide-react';
import { HOTEL_PROGRAMS } from '../data/hotelPrograms';
import { resolvePointValuation } from '../engine/calculator';
import { ValuationOverrides } from '../types/loyalty';
import { ProgramDraftState } from '../utils/storage';

interface HotelSelectorProps {
  selectedProgramId: string;
  onSelect: (programId: string) => void;
  overrides: ValuationOverrides;
  drafts: Record<string, ProgramDraftState>;
}

export const HotelSelector: React.FC<HotelSelectorProps> = ({
  selectedProgramId,
  onSelect,
  overrides,
  drafts,
}) => {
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
          const isActive = program.id === selectedProgramId;
          const draft = drafts[program.id];
          const tier =
            program.tiers.find((t) => t.id === draft?.tierId) ?? program.tiers[0];
          const shortTierName = tier.name.split(' ')[0].split('（')[0];
          const activePromoCount =
            draft?.promotions.filter((p) => p.enabled).length ?? 0;

          const unitLabel = program.displayPerSingleUnit
            ? `¥${val.effectiveValuePer10kCny.toFixed(2)}/${program.pointUnitName}`
            : `¥${val.effectiveValuePer10kCny.toFixed(0)}/万分`;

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
                <span>{program.name}</span>
                {activePromoCount > 0 && (
                  <span className="promo-count-pill">+{activePromoCount}活动</span>
                )}
              </div>
              <div className="hotel-chip-val tabular">
                <span>{unitLabel}</span>
                <span>·</span>
                <span>{shortTierName}</span>
                {val.source === 'global_override' && (
                  <span className="override-pill">自定义</span>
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
      {renderGroup('国际主流酒店集团（8 家 · 税前外币结算）', <Globe size={14} />, international)}
      {renderGroup('国内本土酒店集团（4 家 · 人民币实付结算）', <Building2 size={14} />, domestic)}
    </div>
  );
};
