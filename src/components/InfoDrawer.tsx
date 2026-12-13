import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Layers,
  GitCompare,
  Milestone,
  Landmark,
  Map as MapIcon,
} from 'lucide-react';
import { HISTORICAL_EPOCHS } from '../data/epochs';
import { CITIES_BY_ID } from '../data/cities';
import { PRC_PROVINCES_META } from '../data/geo/prc-admin';
import {
  HistoricalCity,
  MapLayerConfig,
  PlaceNameMode,
  TimelineFrameState,
} from '../types/history';

interface InfoDrawerProps {
  frame: TimelineFrameState;
  isOpen: boolean;
  onToggleOpen: () => void;
  layerConfig: MapLayerConfig;
  onUpdateLayerConfig: (patch: Partial<MapLayerConfig>) => void;
  highlightedPolityId: string | null;
  selectedCityId: string | null;
  onSelectPolity: (polityId: string | null, focusCoords?: [number, number]) => void;
  onFocusCity: (city: HistoricalCity) => void;
  onJumpToYear: (year: number) => void;
}

const PLACE_MODES: Array<{ value: PlaceNameMode; label: string }> = [
  { value: 'both', label: '古今对照' },
  { value: 'ancient', label: '仅古名' },
  { value: 'modern', label: '仅今名' },
];

export const InfoDrawer: React.FC<InfoDrawerProps> = ({
  frame,
  isOpen,
  onToggleOpen,
  layerConfig,
  onUpdateLayerConfig,
  highlightedPolityId,
  selectedCityId,
  onSelectPolity,
  onFocusCity,
  onJumpToYear,
}) => {
  const epoch = frame.activeEpoch;
  const [adminQuery, setAdminQuery] = useState('');

  const filteredAdminDivisions = useMemo(() => {
    const q = adminQuery.trim();
    if (!q) return PRC_PROVINCES_META;
    return PRC_PROVINCES_META.filter(
      (m) =>
        m.fullName.includes(q) ||
        m.shortName.includes(q) ||
        m.capitalName.includes(q),
    );
  }, [adminQuery]);

  return (
    <>
      <button
        type="button"
        className={`drawer-toggle-btn ${isOpen ? 'open' : 'closed'}`}
        onClick={onToggleOpen}
        title={isOpen ? '收起图例与对照面板' : '展开图例与对照面板'}
        aria-label={isOpen ? '收起图例与对照面板' : '展开图例与对照面板'}
        data-testid="drawer-toggle"
      >
        {isOpen ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        {!isOpen && <span>图例 · 古今对照</span>}
      </button>

      <aside
        className={`info-drawer ${isOpen ? 'open' : 'collapsed'}`}
        aria-label="朝代政权图例与古今对照控制面板"
      >
        <div className="drawer-scroll">
          {/* Epoch Narrative */}
          <section className="drawer-section">
            <div className="drawer-section-header">
              <Landmark size={15} />
              <h3>时期概览</h3>
            </div>
            <p className="epoch-summary-text">{epoch.summary}</p>
            <div className="governance-chip">{epoch.governance}</div>
          </section>

          {/* Active Polities (or PRC 34 Provincial Directory) */}
          {epoch.id === 'prc' && (
            <section className="drawer-section" data-testid="prc-directory-section">
              <div className="drawer-section-header">
                <MapIcon size={15} />
                <h3>34 省级行政区与省会（点击聚焦）</h3>
              </div>
              <input
                type="search"
                className="prc-search-input"
                placeholder="筛选省区或省会（如：四川、杭州、银川）"
                value={adminQuery}
                onChange={(e) => setAdminQuery(e.target.value)}
                aria-label="筛选省级行政区或省会"
                data-testid="prc-search-input"
              />
              <div className="prc-directory-grid">
                {filteredAdminDivisions.map((m) => {
                  const capCity = CITIES_BY_ID[m.capitalCityId];
                  const isActive = selectedCityId === m.capitalCityId;
                  const subLabel =
                    m.kind === 'capital'
                      ? '首都'
                      : m.kind === 'municipality'
                        ? '直辖市'
                        : m.kind === 'sar'
                          ? '特别行政区'
                          : m.capitalName;
                  return (
                    <button
                      key={m.adcode}
                      type="button"
                      className={`prc-directory-item ${isActive ? 'active' : ''}`}
                      data-testid={`prc-dir-${m.adcode}`}
                      onClick={() => {
                        if (capCity) onFocusCity(capCity);
                      }}
                    >
                      <span
                        className="prc-dir-swatch"
                        style={{ backgroundColor: m.fillColor }}
                      />
                      <span className="prc-dir-prov">{m.shortName}</span>
                      <span className="prc-dir-cap">{subLabel}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <section className="drawer-section">
            <div className="drawer-section-header">
              <span className="section-dot" style={{ backgroundColor: epoch.themeColor }} />
              <h3>政权格局（点击聚焦）</h3>
            </div>
            <ul className="polity-legend-list">
              {epoch.polities.map((p) => {
                const capCity = p.capitalCityId ? CITIES_BY_ID[p.capitalCityId] : null;
                const isSelected = highlightedPolityId === p.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      className={`polity-legend-item ${isSelected ? 'selected' : ''}`}
                      onClick={() =>
                        onSelectPolity(isSelected ? null : p.id, p.labelCoords)
                      }
                    >
                      <span
                        className="polity-swatch"
                        style={{ backgroundColor: p.color }}
                      />
                      <div className="polity-legend-info">
                        <div className="polity-legend-name">{p.fullName}</div>
                        {(p.capitalAncientName || capCity) && (
                          <div className="polity-legend-cap">
                            都：{p.capitalAncientName || capCity?.modernName}
                            {capCity &&
                              p.capitalAncientName &&
                              !p.capitalAncientName.includes(capCity.modernName) &&
                              `（今${capCity.modernName}）`}
                          </div>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Milestones */}
          <section className="drawer-section">
            <div className="drawer-section-header">
              <Milestone size={15} />
              <h3>关键转折（点击跳转）</h3>
            </div>
            <div className="milestones-list">
              {epoch.milestones.map((m) => {
                const isNear = Math.abs(frame.year - m.year) <= 10;
                return (
                  <button
                    key={`${m.year}-${m.title}`}
                    type="button"
                    className={`milestone-card ${isNear ? 'active' : ''}`}
                    onClick={() => onJumpToYear(m.year)}
                  >
                    <div className="milestone-card-head">
                      <span className="m-year">
                        {m.year < 0 ? `前${Math.abs(m.year)}年` : `${m.year}年`}
                      </span>
                      <span className="m-title">{m.title}</span>
                    </div>
                    <p className="m-detail">{m.detail}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Ancient-Modern Comparison Controls */}
          <section className="drawer-section">
            <div className="drawer-section-header">
              <Layers size={15} />
              <h3>古今对照与底图图层</h3>
            </div>

            <div className="control-block">
              <label className="control-label">地名显示模式</label>
              <div className="segmented-control" role="group" aria-label="地名显示模式">
                {PLACE_MODES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    className={`seg-btn ${
                      layerConfig.placeNameMode === m.value ? 'active' : ''
                    }`}
                    onClick={() => onUpdateLayerConfig({ placeNameMode: m.value })}
                    data-testid={`placemode-${m.value}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-block">
              <div className="toggle-row">
                <label htmlFor="toggle-provinces" className="control-label">
                  现代中国 34 省界叠层
                </label>
                <input
                  id="toggle-provinces"
                  type="checkbox"
                  checked={layerConfig.showModernProvinces}
                  onChange={(e) =>
                    onUpdateLayerConfig({ showModernProvinces: e.target.checked })
                  }
                />
              </div>
              {layerConfig.showModernProvinces && (
                <div className="slider-row">
                  <span>省界透明度</span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={layerConfig.modernProvinceOpacity}
                    onChange={(e) =>
                      onUpdateLayerConfig({
                        modernProvinceOpacity: Number(e.target.value),
                      })
                    }
                    aria-label="现代省界透明度"
                    data-testid="province-opacity-slider"
                  />
                  <span>{Math.round(layerConfig.modernProvinceOpacity * 100)}%</span>
                </div>
              )}
            </div>

            <div className="layer-checkbox-grid">
              <label className="chip-toggle">
                <input
                  type="checkbox"
                  checked={layerConfig.showTerrain}
                  onChange={(e) =>
                    onUpdateLayerConfig({ showTerrain: e.target.checked })
                  }
                />
                <span>自然地形/山脉</span>
              </label>
              <label className="chip-toggle">
                <input
                  type="checkbox"
                  checked={layerConfig.showRivers}
                  onChange={(e) =>
                    onUpdateLayerConfig({ showRivers: e.target.checked })
                  }
                />
                <span>水系与黄河改道</span>
              </label>
              <label className="chip-toggle">
                <input
                  type="checkbox"
                  checked={layerConfig.showGreatWall}
                  onChange={(e) =>
                    onUpdateLayerConfig({ showGreatWall: e.target.checked })
                  }
                />
                <span>历代长城防线</span>
              </label>
              <label className="chip-toggle">
                <input
                  type="checkbox"
                  checked={layerConfig.showGraticule}
                  onChange={(e) =>
                    onUpdateLayerConfig({ showGraticule: e.target.checked })
                  }
                />
                <span>经纬网格</span>
              </label>
            </div>
          </section>

          {/* Ghost Epoch Comparison */}
          <section className="drawer-section">
            <div className="drawer-section-header">
              <GitCompare size={15} />
              <h3>历史疆域叠影对比</h3>
            </div>
            <p className="control-hint">
              将指定朝代的版图轮廓以虚线叠印在当前画面上，直观比较历代消长。
            </p>
            <select
              className="comparison-select"
              value={layerConfig.comparisonEpochId ?? ''}
              onChange={(e) =>
                onUpdateLayerConfig({
                  comparisonEpochId: e.target.value || null,
                })
              }
              aria-label="选择叠影对比朝代"
              data-testid="comparison-select"
            >
              <option value="">关闭叠影对比</option>
              {HISTORICAL_EPOCHS.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  叠加：{ep.name}（
                  {ep.startYear < 0 ? `前${Math.abs(ep.startYear)}` : ep.startYear}–
                  {ep.endYear < 0 ? `前${Math.abs(ep.endYear)}` : ep.endYear}）
                </option>
              ))}
            </select>
          </section>
        </div>
      </aside>
    </>
  );
};
