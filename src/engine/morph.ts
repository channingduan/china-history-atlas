import { interpolate as flubberInterpolate } from 'flubber';
import { interpolateRgb } from 'd3-interpolate';
import { HistoricalEpoch, PolityTerritory } from '../types/history';
import { projectPoint, ringsToSvgPath } from './projection';

export interface RenderedPolity {
  key: string;
  id: string;
  lineageId: string;
  name: string;
  fullName: string;
  category: PolityTerritory['category'];
  path: string;
  color: string;
  opacity: number;
  labelPoint: [number, number] | null;
  capitalCityId?: string;
  capitalAncientName?: string;
  founder?: string;
}

type PathInterpolator = (t: number) => string;

const basePathCache = new Map<string, string>();
const morphInterpolatorCache = new Map<string, PathInterpolator>();

export function getPolitySvgPath(epochId: string, polity: PolityTerritory): string {
  const key = `${epochId}::${polity.id}`;
  const cached = basePathCache.get(key);
  if (cached !== undefined) return cached;
  const path = ringsToSvgPath(polity.rings);
  basePathCache.set(key, path);
  return path;
}

function getOrBuildMorph(
  fromEpochId: string,
  fromPolity: PolityTerritory,
  toEpochId: string,
  toPolity: PolityTerritory,
): PathInterpolator | null {
  const key = `${fromEpochId}:${fromPolity.id}->${toEpochId}:${toPolity.id}`;
  if (morphInterpolatorCache.has(key)) {
    return morphInterpolatorCache.get(key)!;
  }

  const fromPath = getPolitySvgPath(fromEpochId, fromPolity);
  const toPath = getPolitySvgPath(toEpochId, toPolity);
  if (!fromPath || !toPath) return null;

  try {
    const fn = flubberInterpolate(fromPath, toPath, { maxSegmentLength: 10 });
    morphInterpolatorCache.set(key, fn);
    return fn;
  } catch {
    return null;
  }
}

export function buildMorphedPolities(
  fromEpoch: HistoricalEpoch,
  toEpoch: HistoricalEpoch,
  morphT: number,
): RenderedPolity[] {
  if (morphT <= 0.001 || fromEpoch.id === toEpoch.id) {
    return fromEpoch.polities.map((p) => ({
      key: `${fromEpoch.id}-${p.id}`,
      id: p.id,
      lineageId: p.lineageId,
      name: p.name,
      fullName: p.fullName,
      category: p.category,
      path: getPolitySvgPath(fromEpoch.id, p),
      color: p.color,
      opacity: p.category === 'neighbor' ? 0.56 : 0.78,
      labelPoint: projectPoint(p.labelCoords),
      capitalCityId: p.capitalCityId,
      capitalAncientName: p.capitalAncientName,
      founder: p.founder,
    }));
  }

  if (morphT >= 0.999) {
    return toEpoch.polities.map((p) => ({
      key: `${toEpoch.id}-${p.id}`,
      id: p.id,
      lineageId: p.lineageId,
      name: p.name,
      fullName: p.fullName,
      category: p.category,
      path: getPolitySvgPath(toEpoch.id, p),
      color: p.color,
      opacity: p.category === 'neighbor' ? 0.56 : 0.78,
      labelPoint: projectPoint(p.labelCoords),
      capitalCityId: p.capitalCityId,
      capitalAncientName: p.capitalAncientName,
      founder: p.founder,
    }));
  }

  const rendered: RenderedPolity[] = [];
  const matchedToIds = new Set<string>();

  for (const fromP of fromEpoch.polities) {
    const matchingTo = toEpoch.polities.find(
      (tp) => tp.lineageId === fromP.lineageId && !matchedToIds.has(tp.id),
    );

    if (matchingTo) {
      matchedToIds.add(matchingTo.id);
      const morphFn = getOrBuildMorph(fromEpoch.id, fromP, toEpoch.id, matchingTo);
      const activeSource = morphT >= 0.5 ? matchingTo : fromP;
      const baseOpacity = activeSource.category === 'neighbor' ? 0.56 : 0.78;
      const interpColor = interpolateRgb(fromP.color, matchingTo.color)(morphT);

      const lon = fromP.labelCoords[0] + (matchingTo.labelCoords[0] - fromP.labelCoords[0]) * morphT;
      const lat = fromP.labelCoords[1] + (matchingTo.labelCoords[1] - fromP.labelCoords[1]) * morphT;

      if (morphFn) {
        rendered.push({
          key: `morph-${fromP.lineageId}-${fromP.id}-${matchingTo.id}`,
          id: activeSource.id,
          lineageId: fromP.lineageId,
          name: activeSource.name,
          fullName: activeSource.fullName,
          category: activeSource.category,
          path: morphFn(morphT),
          color: interpColor,
          opacity: baseOpacity,
          labelPoint: projectPoint([lon, lat]),
          capitalCityId: activeSource.capitalCityId,
          capitalAncientName: activeSource.capitalAncientName,
          founder: activeSource.founder,
        });
      } else {
        // Fallback crossfade
        rendered.push({
          key: `fadeout-${fromEpoch.id}-${fromP.id}`,
          id: fromP.id,
          lineageId: fromP.lineageId,
          name: fromP.name,
          fullName: fromP.fullName,
          category: fromP.category,
          path: getPolitySvgPath(fromEpoch.id, fromP),
          color: fromP.color,
          opacity: (fromP.category === 'neighbor' ? 0.56 : 0.78) * (1 - morphT),
          labelPoint: projectPoint(fromP.labelCoords),
          capitalCityId: fromP.capitalCityId,
          capitalAncientName: fromP.capitalAncientName,
          founder: fromP.founder,
        });
        rendered.push({
          key: `fadein-${toEpoch.id}-${matchingTo.id}`,
          id: matchingTo.id,
          lineageId: matchingTo.lineageId,
          name: matchingTo.name,
          fullName: matchingTo.fullName,
          category: matchingTo.category,
          path: getPolitySvgPath(toEpoch.id, matchingTo),
          color: matchingTo.color,
          opacity: (matchingTo.category === 'neighbor' ? 0.56 : 0.78) * morphT,
          labelPoint: projectPoint(matchingTo.labelCoords),
          capitalCityId: matchingTo.capitalCityId,
          capitalAncientName: matchingTo.capitalAncientName,
          founder: matchingTo.founder,
        });
      }
    } else {
      // Disappearing polity fades out
      const baseOpacity = fromP.category === 'neighbor' ? 0.56 : 0.78;
      rendered.push({
        key: `exit-${fromEpoch.id}-${fromP.id}`,
        id: fromP.id,
        lineageId: fromP.lineageId,
        name: fromP.name,
        fullName: fromP.fullName,
        category: fromP.category,
        path: getPolitySvgPath(fromEpoch.id, fromP),
        color: fromP.color,
        opacity: baseOpacity * (1 - morphT),
        labelPoint: projectPoint(fromP.labelCoords),
        capitalCityId: fromP.capitalCityId,
        capitalAncientName: fromP.capitalAncientName,
        founder: fromP.founder,
      });
    }
  }

  // Newly emerging polities fade in
  for (const toP of toEpoch.polities) {
    if (matchedToIds.has(toP.id)) continue;
    const baseOpacity = toP.category === 'neighbor' ? 0.56 : 0.78;
    rendered.push({
      key: `enter-${toEpoch.id}-${toP.id}`,
      id: toP.id,
      lineageId: toP.lineageId,
      name: toP.name,
      fullName: toP.fullName,
      category: toP.category,
      path: getPolitySvgPath(toEpoch.id, toP),
      color: toP.color,
      opacity: baseOpacity * morphT,
      labelPoint: projectPoint(toP.labelCoords),
      capitalCityId: toP.capitalCityId,
      capitalAncientName: toP.capitalAncientName,
      founder: toP.founder,
    });
  }

  return rendered;
}
