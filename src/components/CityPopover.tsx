import React from 'react';
import { X, MapPin, History } from 'lucide-react';
import { HistoricalCity } from '../types/history';
import { getCityAncientNameForYear } from '../data/cities';

interface CityPopoverProps {
  city: HistoricalCity;
  currentYear: number;
  onClose: () => void;
  onJumpToYear: (year: number) => void;
}

export const CityPopover: React.FC<CityPopoverProps> = ({
  city,
  currentYear,
  onClose,
  onJumpToYear,
}) => {
  const currentAncient = getCityAncientNameForYear(city, currentYear);

  return (
    <aside className="city-popover" data-testid="city-popover" aria-label="历史名城古今演变卡片">
      <div className="city-popover-header">
        <div>
          <div className="city-popover-kicker">
            <MapPin size={13} />
            <span>古今名城对照</span>
          </div>
          <h3 className="city-popover-title">
            {currentAncient}
            {currentAncient !== city.modernName && (
              <span className="city-modern-tag">今 {city.modernName}</span>
            )}
          </h3>
          <div className="city-coords-line">
            {city.modernProvince} · {city.coords[0].toFixed(2)}°E, {city.coords[1].toFixed(2)}°N
          </div>
        </div>
        <button
          type="button"
          className="icon-close-btn"
          onClick={onClose}
          aria-label="关闭城市详情"
        >
          <X size={16} />
        </button>
      </div>

      <p className="city-summary">{city.summary}</p>

      <div className="city-evolution-section">
        <div className="section-mini-title">
          <History size={13} />
          <span>历代称谓演变（点击可跳转该时期）</span>
        </div>
        <ul className="city-evolution-list">
          {city.evolution.map((stage, idx) => {
            const isActive =
              currentYear >= stage.fromYear && currentYear <= stage.toYear;
            const rangeText = `${
              stage.fromYear < 0 ? `前${Math.abs(stage.fromYear)}` : stage.fromYear
            }–${stage.toYear < 0 ? `前${Math.abs(stage.toYear)}` : stage.toYear}`;
            const midYear = Math.round((stage.fromYear + stage.toYear) / 2);

            return (
              <li
                key={`${stage.ancientName}-${idx}`}
                className={`evolution-item ${isActive ? 'active' : ''}`}
              >
                <button
                  type="button"
                  className="evolution-btn"
                  onClick={() => onJumpToYear(midYear)}
                >
                  <span className="evo-dot" />
                  <span className="evo-name">{stage.ancientName}</span>
                  <span className="evo-years">{rangeText}</span>
                  {stage.role && <span className="evo-role">{stage.role}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};
