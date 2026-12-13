import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, zoomTransform, ZoomBehavior, ZoomTransform } from 'd3-zoom';
import { CITIES_BY_ID, getCityAncientNameForYear, HISTORICAL_CITIES } from '../data/cities';
import { EPOCHS_BY_ID } from '../data/epochs';
import { getActiveGreatWalls } from '../data/geo/great-wall';
import {
  PRC_META_BY_ADCODE,
  PRC_META_BY_CITY_ID,
  PRC_PROVINCES_META,
} from '../data/geo/prc-admin';
import {
  getYellowRiverCourse,
  GRAND_CANAL_MAIN,
  GRAND_CANAL_SUI_LUOYANG_BRANCH,
  MAJOR_LAKES,
  MAJOR_RIVERS,
  YELLOW_RIVER_UPPER_MIDDLE,
} from '../data/geo/rivers';
import { MOUNTAIN_RANGES, TERRAIN_REGIONS } from '../data/geo/terrain';
import { buildMorphedPolities, getPolitySvgPath } from '../engine/morph';
import {
  getBaseMapGeometry,
  lineToSvgPath,
  projectPoint,
  ringsToSvgPath,
  VIEWBOX_HEIGHT,
  VIEWBOX_WIDTH,
} from '../engine/projection';
import { HistoricalCity, MapLayerConfig, TimelineFrameState } from '../types/history';

export interface MapCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  flyToLonLat: (lonLat: [number, number], scale: number) => void;
}

interface MapCanvasProps {
  frame: TimelineFrameState;
  layerConfig: MapLayerConfig;
  selectedCityId: string | null;
  highlightedPolityId: string | null;
  onSelectCity: (city: HistoricalCity | null) => void;
  onSelectPolity: (polityId: string | null) => void;
  onZoomChange?: (scale: number) => void;
}

const StaticGeographyBackdrop = React.memo<{
  showGraticule: boolean;
  showTerrain: boolean;
}>(({ showGraticule, showTerrain }) => {
  const baseMap = useMemo(() => getBaseMapGeometry(), []);

  const terrainShapes = useMemo(
    () =>
      TERRAIN_REGIONS.map((reg) => ({
        ...reg,
        path: ringsToSvgPath([reg.ring]),
        labelPoint: projectPoint(reg.labelCoords),
      })),
    [],
  );

  const mountainShapes = useMemo(
    () =>
      MOUNTAIN_RANGES.map((m) => ({
        ...m,
        path: lineToSvgPath(m.coords),
        labelPoint: projectPoint(m.labelCoords),
      })),
    [],
  );

  return (
    <g className="static-geography-layer">
      {/* Ocean */}
      <rect
        x={-2000}
        y={-2000}
        width={VIEWBOX_WIDTH + 4000}
        height={VIEWBOX_HEIGHT + 4000}
        fill="#CFE0EC"
      />

      {/* Graticule */}
      {showGraticule && (
        <path
          d={baseMap.graticulePath}
          fill="none"
          stroke="rgba(70, 96, 122, 0.16)"
          strokeWidth={0.65}
          strokeDasharray="3 4"
        />
      )}

      {/* Real East & Central Asia Landmass */}
      <path d={baseMap.landPath} fill="#F3EFE4" stroke="#B6B09F" strokeWidth={0.8} />

      {/* Subtle Terrain Relief */}
      {showTerrain && (
        <g clipPath="url(#east-asia-land-clip)" className="terrain-layer">
          {terrainShapes.map((reg) => (
            <path
              key={reg.id}
              d={reg.path}
              fill={reg.fill}
              fillOpacity={reg.opacity}
              stroke="none"
            />
          ))}
          {mountainShapes.map((m) => (
            <g key={m.id}>
              <path
                d={m.path}
                fill="none"
                stroke="#A5937A"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeDasharray="2 5"
                opacity={0.75}
              />
              {m.labelPoint && (
                <text
                  x={m.labelPoint[0]}
                  y={m.labelPoint[1]}
                  transform={
                    m.angle
                      ? `rotate(${m.angle}, ${m.labelPoint[0]}, ${m.labelPoint[1]})`
                      : undefined
                  }
                  className="mountain-label"
                  textAnchor="middle"
                >
                  ▲ {m.name}
                </text>
              )}
            </g>
          ))}
        </g>
      )}

      {/* Modern Neighboring Country Hairlines */}
      <path
        d={baseMap.countryBordersPath}
        fill="none"
        stroke="rgba(128, 120, 102, 0.25)"
        strokeWidth={0.65}
      />
    </g>
  );
});

const StaticRiversBackdrop = React.memo(() => {
  const rivers = useMemo(
    () =>
      MAJOR_RIVERS.map((r) => ({
        ...r,
        path: lineToSvgPath(r.coords),
        labelPoint: r.labelCoords ? projectPoint(r.labelCoords) : null,
      })),
    [],
  );

  const lakes = useMemo(
    () =>
      MAJOR_LAKES.map((l) => ({
        ...l,
        path: ringsToSvgPath([l.ring]),
        labelPoint: l.labelCoords ? projectPoint(l.labelCoords) : null,
      })),
    [],
  );

  return (
    <g className="static-rivers-layer" pointerEvents="none">
      {rivers.map((r) => (
        <g key={r.id}>
          <path
            d={r.path}
            fill="none"
            stroke="#5D92B8"
            strokeWidth={r.strokeWidth ?? 1.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.8}
          />
          {r.labelPoint && (
            <text
              x={r.labelPoint[0]}
              y={r.labelPoint[1] - 4}
              className="river-label"
              textAnchor="middle"
            >
              {r.name}
            </text>
          )}
        </g>
      ))}
      {lakes.map((l) => (
        <g key={l.id}>
          <path
            d={l.path}
            fill="#95BEDB"
            stroke="#5D92B8"
            strokeWidth={0.8}
            opacity={0.85}
          />
          {l.labelPoint && (
            <text
              x={l.labelPoint[0]}
              y={l.labelPoint[1] - 6}
              className="river-label"
              textAnchor="middle"
            >
              {l.name}
            </text>
          )}
        </g>
      ))}
    </g>
  );
});

export const MapCanvas = forwardRef<MapCanvasHandle, MapCanvasProps>(
  (
    {
      frame,
      layerConfig,
      selectedCityId,
      highlightedPolityId,
      onSelectCity,
      onSelectPolity,
      onZoomChange,
    },
    ref,
  ) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const zoomGroupRef = useRef<SVGGElement>(null);
    const zoomBehaviorRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
    const [zoomK, setZoomK] = useState(1);
    const [hoveredPolity, setHoveredPolity] = useState<{
      name: string;
      fullName: string;
      capital?: string;
      capitalPrefix?: string;
    } | null>(null);

    const baseMap = useMemo(() => getBaseMapGeometry(), []);

    useEffect(() => {
      const svgEl = svgRef.current;
      const gEl = zoomGroupRef.current;
      if (!svgEl || !gEl) return;

      const behavior = zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.85, 7])
        .on('zoom', (event) => {
          const { x, y, k } = event.transform;
          gEl.setAttribute('transform', `translate(${x}, ${y}) scale(${k})`);
          setZoomK(k);
          onZoomChange?.(k);
        });

      zoomBehaviorRef.current = behavior;
      select(svgEl).call(behavior).on('dblclick.zoom', null);

      return () => {
        if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
        select(svgEl).on('.zoom', null);
      };
    }, [onZoomChange]);

    const animRafRef = useRef<number>(0);

    const animateToTransform = (target: ZoomTransform, durationMs = 420) => {
      const svgEl = svgRef.current;
      const behavior = zoomBehaviorRef.current;
      if (!svgEl || !behavior) return;
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);

      const start = zoomTransform(svgEl);
      const startTime = performance.now();

      const step = (now: number) => {
        const rawT = Math.min(1, (now - startTime) / durationMs);
        const eased =
          rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
        const k = start.k + (target.k - start.k) * eased;
        const x = start.x + (target.x - start.x) * eased;
        const y = start.y + (target.y - start.y) * eased;
        select(svgEl).call(behavior.transform, zoomIdentity.translate(x, y).scale(k));
        if (rawT < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = 0;
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    };

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        if (!svgRef.current) return;
        const cur = zoomTransform(svgRef.current);
        const nextK = Math.min(7, cur.k * 1.45);
        const factor = nextK / cur.k;
        const cx = 555;
        const cy = 430;
        const nx = cx - (cx - cur.x) * factor;
        const ny = cy - (cy - cur.y) * factor;
        animateToTransform(zoomIdentity.translate(nx, ny).scale(nextK), 280);
      },
      zoomOut: () => {
        if (!svgRef.current) return;
        const cur = zoomTransform(svgRef.current);
        const nextK = Math.max(0.85, cur.k / 1.45);
        const factor = nextK / cur.k;
        const cx = 555;
        const cy = 430;
        const nx = cx - (cx - cur.x) * factor;
        const ny = cy - (cy - cur.y) * factor;
        animateToTransform(zoomIdentity.translate(nx, ny).scale(nextK), 280);
      },
      resetZoom: () => {
        animateToTransform(zoomIdentity, 440);
      },
      flyToLonLat: (lonLat: [number, number], scale: number) => {
        if (scale <= 1.05) {
          animateToTransform(zoomIdentity, 480);
          return;
        }
        const pt = projectPoint(lonLat);
        if (!pt) return;
        const tx = 490 - pt[0] * scale;
        const ty = 425 - pt[1] * scale;
        animateToTransform(zoomIdentity.translate(tx, ty).scale(scale), 520);
      },
    }));

    const renderedPolities = useMemo(
      () => buildMorphedPolities(frame.fromEpoch, frame.toEpoch, frame.morphT),
      [frame.fromEpoch, frame.toEpoch, frame.morphT],
    );

    const yellowRiver = useMemo(() => {
      const info = getYellowRiverCourse(frame.year);
      const upperPath = lineToSvgPath(YELLOW_RIVER_UPPER_MIDDLE);
      const lowerPath = lineToSvgPath(info.lowerCoords);
      const mouthCoord = info.lowerCoords[info.lowerCoords.length - 1];
      const mouthPt = projectPoint(mouthCoord);
      return { ...info, upperPath, lowerPath, mouthPt };
    }, [frame.year]);

    const grandCanal = useMemo(() => {
      if (frame.year < 605) return null;
      return {
        mainPath: lineToSvgPath(GRAND_CANAL_MAIN),
        suiBranchPath:
          frame.year <= 1280 ? lineToSvgPath(GRAND_CANAL_SUI_LUOYANG_BRANCH) : null,
        labelPt: projectPoint([118.2, 34.9]),
      };
    }, [frame.year]);

    const activeGreatWalls = useMemo(() => {
      if (!layerConfig.showGreatWall) return [];
      return getActiveGreatWalls(frame.year).map((era) => ({
        ...era,
        paths: era.segments.map((seg) => lineToSvgPath(seg)),
      }));
    }, [frame.year, layerConfig.showGreatWall]);

    const comparisonPolities = useMemo(() => {
      if (!layerConfig.comparisonEpochId) return null;
      const cmpEpoch = EPOCHS_BY_ID[layerConfig.comparisonEpochId];
      if (!cmpEpoch) return null;
      return {
        epochName: cmpEpoch.name,
        isExactModern: cmpEpoch.id === 'prc',
        polities: cmpEpoch.polities
          .filter((p) => p.category !== 'neighbor')
          .map((p) => ({
            id: p.id,
            name: p.name,
            path: getPolitySvgPath(cmpEpoch.id, p),
          })),
      };
    }, [layerConfig.comparisonEpochId]);

    const formatCityLabel = (
      ancientRaw: string,
      modernRaw: string,
      mode: MapLayerConfig['placeNameMode'],
    ): string => {
      const cleanAncient = ancientRaw.replace(/（[^）]*）/g, '').trim() || ancientRaw;
      const cleanModern = modernRaw.replace(/（[^）]*）/g, '').trim() || modernRaw;
      if (mode === 'modern') return cleanModern;
      if (mode === 'ancient') return cleanAncient;
      if (cleanAncient === cleanModern || cleanAncient.includes(cleanModern)) {
        return cleanAncient;
      }
      return `${cleanAncient}·今${cleanModern}`;
    };

    // City markers
    const visibleCities = useMemo(() => {
      const featuredMap = new Map(
        frame.activeEpoch.featuredCities.map((fc) => [fc.cityId, fc]),
      );

      const list: Array<{
        city: HistoricalCity;
        point: [number, number];
        label: string;
        isCapital: boolean;
        isSecondaryCapital: boolean;
      }> = [];

      for (const fc of frame.activeEpoch.featuredCities) {
        const city = CITIES_BY_ID[fc.cityId];
        if (!city) continue;
        const pt = projectPoint(city.coords);
        if (!pt) continue;
        const ancient = getCityAncientNameForYear(city, frame.year, fc.ancientName);
        list.push({
          city,
          point: pt,
          label: formatCityLabel(ancient, city.modernName, layerConfig.placeNameMode),
          isCapital: Boolean(fc.isCapital),
          isSecondaryCapital: Boolean(fc.isSecondaryCapital),
        });
      }

      // Reveal extra regional cities when zoomed in (skip ancient ruins in modern PRC 34-province mode)
      if (zoomK >= 1.65 && !(frame.fromEpoch.id === 'prc' && frame.morphT <= 0.001)) {
        for (const city of HISTORICAL_CITIES) {
          if (featuredMap.has(city.id)) continue;
          const pt = projectPoint(city.coords);
          if (!pt) continue;
          const ancient = getCityAncientNameForYear(city, frame.year);
          list.push({
            city,
            point: pt,
            label: formatCityLabel(ancient, city.modernName, layerConfig.placeNameMode),
            isCapital: false,
            isSecondaryCapital: false,
          });
        }
      }

      return list;
    }, [frame.activeEpoch, frame.year, layerConfig.placeNameMode, zoomK]);

    // Capital move arcs
    const capitalMoveArcs = useMemo(() => {
      const moves = frame.activeEpoch.capitalMoves;
      if (!moves || moves.length === 0) return [];
      return moves
        .map((move) => {
          const fromCity = CITIES_BY_ID[move.fromCityId];
          const toCity = CITIES_BY_ID[move.toCityId];
          if (!fromCity || !toCity) return null;
          const p1 = projectPoint(fromCity.coords);
          const p2 = projectPoint(toCity.coords);
          if (!p1 || !p2) return null;
          const mx = (p1[0] + p2[0]) / 2;
          const my = (p1[1] + p2[1]) / 2;
          const dx = p2[0] - p1[0];
          const dy = p2[1] - p1[1];
          const cx = mx + dy * 0.24;
          const cy = my - dx * 0.24;
          return {
            ...move,
            d: `M ${p1[0]} ${p1[1]} Q ${cx} ${cy} ${p2[0]} ${p2[1]}`,
            labelPt: [(p1[0] + 2 * cx + p2[0]) / 4, (p1[1] + 2 * cy + p2[1]) / 4] as [
              number,
              number,
            ],
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
    }, [frame.activeEpoch]);

    const invScale = 1 / Math.pow(zoomK, 0.72);
    const isExactPrcAtRest =
      frame.fromEpoch.id === 'prc' && frame.morphT <= 0.001;

    const selectedProvinceAdcode =
      isExactPrcAtRest && selectedCityId
        ? (PRC_META_BY_CITY_ID[selectedCityId]?.adcode ?? null)
        : null;

    const prcProvinceLabels = useMemo(
      () =>
        PRC_PROVINCES_META.filter((m) => m.provinceLabelCoords !== null).map((m) => ({
          ...m,
          point: projectPoint(m.provinceLabelCoords!),
        })),
      [],
    );

    return (
      <div className="map-canvas-container">
        <svg
          ref={svgRef}
          className="atlas-svg"
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
          preserveAspectRatio="xMidYMid slice"
          onClick={() => {
            onSelectCity(null);
            onSelectPolity(null);
          }}
        >
          <defs>
            <clipPath id="east-asia-land-clip">
              <path d={baseMap.landPath} />
            </clipPath>
            <marker
              id="move-arrow"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#B92B27" />
            </marker>
          </defs>

          <g ref={zoomGroupRef}>
            <StaticGeographyBackdrop
              showGraticule={layerConfig.showGraticule}
              showTerrain={layerConfig.showTerrain}
            />

            {/* Dynamic Historical Polities (Clipped to True Coastlines) */}
            <g clipPath="url(#east-asia-land-clip)" className="polities-layer">
              {isExactPrcAtRest ? (
                <g className="prc-provinces-fill-layer">
                  {baseMap.provinces.map((prov) => {
                    const meta = PRC_META_BY_ADCODE[prov.adcode];
                    const isSelectedProv = selectedProvinceAdcode === prov.adcode;
                    const capCity = meta ? CITIES_BY_ID[meta.capitalCityId] : undefined;
                    const capPrefix =
                      meta?.kind === 'autonomous'
                        ? '首府'
                        : meta?.kind === 'province'
                          ? '省会'
                          : meta?.kind === 'capital'
                            ? '首都'
                            : '行政中心';
                    return (
                      <path
                        key={prov.adcode}
                        d={prov.path}
                        fill={meta?.fillColor ?? '#E8B8A2'}
                        fillOpacity={isSelectedProv ? 0.96 : 0.86}
                        stroke={isSelectedProv ? '#1D2432' : '#FFFDF7'}
                        strokeWidth={(isSelectedProv ? 1.9 : 0.95) * invScale}
                        className="prc-province-path"
                        data-testid={`prc-province-${prov.adcode}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (capCity) onSelectCity(capCity);
                        }}
                        onMouseEnter={() =>
                          setHoveredPolity({
                            name: meta?.shortName ?? prov.shortName,
                            fullName: meta?.fullName ?? prov.name,
                            capital: meta?.capitalName,
                            capitalPrefix: capPrefix,
                          })
                        }
                        onMouseLeave={() => setHoveredPolity(null)}
                      />
                    );
                  })}
                </g>
              ) : (
                renderedPolities.map((p) => {
                  const isHighlighted = highlightedPolityId === p.id;
                  const dimOthers =
                    highlightedPolityId !== null && !isHighlighted;
                  return (
                    <path
                      key={p.key}
                      d={p.path}
                      fill={p.color}
                      fillOpacity={dimOthers ? p.opacity * 0.42 : p.opacity}
                      stroke={isHighlighted ? '#1C2430' : 'rgba(255,255,255,0.68)'}
                      strokeWidth={(isHighlighted ? 2.1 : 1.05) * invScale}
                      className="polity-path"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPolity(isHighlighted ? null : p.id);
                      }}
                      onMouseEnter={() =>
                        setHoveredPolity({
                          name: p.name,
                          fullName: p.fullName,
                          capital: p.capitalAncientName,
                        })
                      }
                      onMouseLeave={() => setHoveredPolity(null)}
                    />
                  );
                })
              )}
            </g>

            {/* Rivers & Yellow River Historical Course */}
            {layerConfig.showRivers && (
              <g pointerEvents="none">
                <StaticRiversBackdrop />

                {/* Dynamic Yellow River */}
                <path
                  d={yellowRiver.upperPath}
                  fill="none"
                  stroke="#3E82B5"
                  strokeWidth={1.85}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={yellowRiver.lowerPath}
                  fill="none"
                  stroke="#2B72A8"
                  strokeWidth={1.95}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {yellowRiver.mouthPt && (
                  <text
                    x={yellowRiver.mouthPt[0] + 6}
                    y={yellowRiver.mouthPt[1] - 4}
                    className="yellow-river-note"
                    fontSize={9.5 * invScale}
                  >
                    {yellowRiver.label}
                  </text>
                )}

                {/* Grand Canal (605 CE+) */}
                {grandCanal && (
                  <g>
                    <path
                      d={grandCanal.mainPath}
                      fill="none"
                      stroke="#2D7D8C"
                      strokeWidth={1.35 * invScale}
                      strokeDasharray="4 2"
                    />
                    {grandCanal.suiBranchPath && (
                      <path
                        d={grandCanal.suiBranchPath}
                        fill="none"
                        stroke="#2D7D8C"
                        strokeWidth={1.15 * invScale}
                        strokeDasharray="3 3"
                        opacity={0.85}
                      />
                    )}
                    {grandCanal.labelPt && (
                      <text
                        x={grandCanal.labelPt[0] + 6}
                        y={grandCanal.labelPt[1]}
                        className="river-label"
                        fontSize={8.5 * invScale}
                      >
                        大运河
                      </text>
                    )}
                  </g>
                )}
              </g>
            )}

            {/* Dynamic Great Wall */}
            {activeGreatWalls.map((wall) => (
              <g key={wall.id} pointerEvents="none" className="great-wall-layer">
                {wall.paths.map((d, idx) => (
                  <g key={idx}>
                    <path
                      d={d}
                      fill="none"
                      stroke="rgba(255,248,235,0.75)"
                      strokeWidth={3.4 * invScale}
                      strokeLinecap="round"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke="#6E472B"
                      strokeWidth={1.8 * invScale}
                      strokeDasharray={`${5 * invScale} ${2.5 * invScale}`}
                      strokeLinecap="square"
                    />
                  </g>
                ))}
              </g>
            ))}

            {/* Modern China 34 Provinces Overlay (for historical eras) */}
            {layerConfig.showModernProvinces && !isExactPrcAtRest && (
              <g
                className="modern-provinces-layer"
                pointerEvents="none"
                style={{ opacity: layerConfig.modernProvinceOpacity }}
              >
                {baseMap.provinces.map((prov) => (
                  <g key={prov.adcode}>
                    <path
                      d={prov.path}
                      fill="none"
                      stroke="#273647"
                      strokeWidth={0.8 * invScale}
                      strokeDasharray={`${3.5 * invScale} ${2.5 * invScale}`}
                    />
                    {prov.labelPoint && zoomK >= 1.1 && (
                      <text
                        x={prov.labelPoint[0]}
                        y={prov.labelPoint[1]}
                        className="province-name-label"
                        textAnchor="middle"
                        fontSize={8.5 * invScale}
                      >
                        {prov.shortName}
                      </text>
                    )}
                  </g>
                ))}
              </g>
            )}

            {/* Ghost Epoch Comparison Overlay */}
            {comparisonPolities && (
              <g pointerEvents="none" className="comparison-ghost-layer">
                {comparisonPolities.isExactModern
                  ? baseMap.provinces.map((prov) => (
                      <path
                        key={`cmp-${prov.adcode}`}
                        d={prov.path}
                        fill="none"
                        stroke="#1E293B"
                        strokeWidth={1.15 * invScale}
                        strokeDasharray={`${5 * invScale} ${3 * invScale}`}
                        opacity={0.85}
                      />
                    ))
                  : comparisonPolities.polities.map((cp) => (
                      <g key={`cmp-${cp.id}`}>
                        <path
                          d={cp.path}
                          fill="none"
                          stroke="rgba(255,255,255,0.85)"
                          strokeWidth={3.2 * invScale}
                        />
                        <path
                          d={cp.path}
                          fill="none"
                          stroke="#1D2432"
                          strokeWidth={1.7 * invScale}
                          strokeDasharray={`${6 * invScale} ${4 * invScale}`}
                        />
                      </g>
                    ))}
              </g>
            )}

            {/* Capital Move Arcs */}
            {capitalMoveArcs.map((arc) => (
              <g key={`${arc.year}-${arc.label}`} pointerEvents="none">
                <path
                  d={arc.d}
                  fill="none"
                  stroke="#B92B27"
                  strokeWidth={1.6 * invScale}
                  strokeDasharray="5 4"
                  markerEnd="url(#move-arrow)"
                  className="capital-move-arc"
                />
                <text
                  x={arc.labelPt[0]}
                  y={arc.labelPt[1] - 5 * invScale}
                  textAnchor="middle"
                  className="capital-move-label"
                  fontSize={9.5 * invScale}
                >
                  {arc.label}
                </text>
              </g>
            ))}

            {/* Polity Labels (or PRC 28 Province/Autonomous Region Names) */}
            {isExactPrcAtRest ? (
              <g pointerEvents="none" className="prc-province-labels-layer">
                {prcProvinceLabels.map((m) =>
                  m.point ? (
                    <text
                      key={`prc-lbl-${m.adcode}`}
                      x={m.point[0]}
                      y={m.point[1]}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="prc-province-label"
                      data-testid={`prc-province-label-${m.adcode}`}
                      style={{ fontSize: 9.2 * invScale }}
                    >
                      {m.shortName}
                    </text>
                  ) : null,
                )}
              </g>
            ) : (
              <g pointerEvents="none" className="polity-labels-layer">
                {renderedPolities.map((p) => {
                  if (!p.labelPoint || p.opacity < 0.25) return null;
                  const isMain = p.category === 'unified' || p.category === 'major';
                  const fontSize = (isMain ? 16 : 11.5) * invScale;
                  return (
                    <text
                      key={`label-${p.key}`}
                      x={p.labelPoint[0]}
                      y={p.labelPoint[1]}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={`polity-label ${isMain ? 'main' : 'sub'}`}
                      style={{
                        fontSize,
                        opacity: Math.min(1, p.opacity * 1.25),
                      }}
                    >
                      {p.name}
                    </text>
                  );
                })}
              </g>
            )}

            {/* Historical & Modern Cities */}
            <g className="cities-layer">
              {visibleCities.map((item) => {
                const isSelected = selectedCityId === item.city.id;
                const prcMeta = isExactPrcAtRest ? PRC_META_BY_CITY_ID[item.city.id] : undefined;
                const isSpecialDiv =
                  prcMeta?.kind === 'municipality' || prcMeta?.kind === 'sar';
                const r =
                  (item.isCapital
                    ? 4.4
                    : prcMeta
                      ? 3.1
                      : item.isSecondaryCapital
                        ? 3.5
                        : 2.7) * invScale;

                const labelX = prcMeta
                  ? prcMeta.capitalLabelOffset.dx * invScale
                  : r * 1.7 + 2 * invScale;
                const labelY = prcMeta
                  ? prcMeta.capitalLabelOffset.dy * invScale
                  : 1 * invScale;
                const labelAnchor = prcMeta ? prcMeta.capitalLabelOffset.anchor : 'start';

                return (
                  <g
                    key={item.city.id}
                    transform={`translate(${item.point[0]}, ${item.point[1]})`}
                    className={`city-marker ${item.isCapital ? 'capital' : ''} ${
                      isSelected ? 'selected' : ''
                    }`}
                    data-testid={`city-marker-${item.city.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCity(item.city);
                    }}
                  >
                    {item.isCapital && (
                      <>
                        <circle
                          r={r * 2.15}
                          fill="none"
                          stroke="#B92B27"
                          strokeWidth={1.1 * invScale}
                          className="capital-pulse-ring"
                        />
                        <circle
                          r={r * 1.45}
                          fill="#FFFDF7"
                          stroke="#B92B27"
                          strokeWidth={1.3 * invScale}
                        />
                        <circle r={r * 0.72} fill="#B92B27" />
                      </>
                    )}
                    {!item.isCapital && prcMeta && !isSpecialDiv && (
                      <>
                        <circle
                          r={r * 1.15}
                          fill="#FFFDF7"
                          stroke="#A62A24"
                          strokeWidth={1.05 * invScale}
                        />
                        <circle r={r * 0.48} fill="#A62A24" />
                      </>
                    )}
                    {!item.isCapital && prcMeta && isSpecialDiv && (
                      <>
                        <rect
                          x={-r * 0.95}
                          y={-r * 0.95}
                          width={r * 1.9}
                          height={r * 1.9}
                          rx={1.1 * invScale}
                          fill="#FFFDF7"
                          stroke="#1D2432"
                          strokeWidth={1.05 * invScale}
                        />
                        <circle r={r * 0.42} fill="#B92B27" />
                      </>
                    )}
                    {!item.isCapital && !prcMeta && (
                      <circle
                        r={r}
                        fill={item.isSecondaryCapital ? '#D97724' : '#334155'}
                        stroke="#FFFDF7"
                        strokeWidth={1.1 * invScale}
                      />
                    )}
                    <text
                      x={labelX}
                      y={labelY}
                      textAnchor={labelAnchor}
                      dominantBaseline="central"
                      className={`city-label ${item.isCapital ? 'capital' : ''} ${
                        prcMeta ? 'prc-capital-label' : ''
                      } ${isSpecialDiv ? 'prc-special-div-label' : ''}`}
                      fontSize={
                        (item.isCapital
                          ? 10.8
                          : prcMeta
                            ? isSpecialDiv
                              ? 8.7
                              : 8.2
                            : 9.6) * invScale
                      }
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>
        </svg>

        {/* Floating Polity Hover Badge */}
        {hoveredPolity && (
          <div className="polity-hover-pill">
            <strong>{hoveredPolity.fullName}</strong>
            {hoveredPolity.capital && (
              <span>
                {' '}
                · {hoveredPolity.capitalPrefix ?? '都城'}：{hoveredPolity.capital}
              </span>
            )}
          </div>
        )}

        {/* Comparison Legend Badge */}
        {comparisonPolities && (
          <div className="comparison-active-badge" data-testid="comparison-badge">
            <span className="cmp-dash-sample" />
            <span>叠影对比：{comparisonPolities.epochName}</span>
          </div>
        )}
      </div>
    );
  },
);

MapCanvas.displayName = 'MapCanvas';
