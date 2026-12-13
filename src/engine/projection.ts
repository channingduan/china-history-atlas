import {
  geoArea,
  geoConicEqualArea,
  geoGraticule10,
  geoPath,
  GeoPermissibleObjects,
} from 'd3-geo';
import { feature } from 'topojson-client';
import land50m from 'world-atlas/land-50m.json';
import countries50m from 'world-atlas/countries-50m.json';
import chinaProvincesRaw from '../data/geo/china-provinces.json';
import { CameraPreset } from '../types/history';

export const VIEWBOX_WIDTH = 1200;
export const VIEWBOX_HEIGHT = 820;

export const chinaProjection = geoConicEqualArea()
  .parallels([25, 47])
  .rotate([-104, 0])
  .center([0, 36.2])
  .scale(825)
  .translate([490, 425]);

export const geoPathGenerator = geoPath(chinaProjection);

export function projectPoint(coords: [number, number]): [number, number] | null {
  return chinaProjection(coords);
}

/**
 * Ensures closed ring coordinates follow d3-geo spherical interior winding
 * so polygons never invert to fill the entire globe.
 */
export function normalizeGeoRing(ring: Array<[number, number]>): Array<[number, number]> {
  if (ring.length < 3) return ring;
  const closed =
    ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
      ? [...ring]
      : [...ring, [...ring[0]] as [number, number]];

  const testFeature: GeoPermissibleObjects = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [closed],
    },
  };

  if (geoArea(testFeature) > 2 * Math.PI) {
    return [...closed].reverse();
  }
  return closed;
}

export function ringsToSvgPath(rings: Array<Array<[number, number]>>): string {
  const parts: string[] = [];
  for (const ring of rings) {
    const normalized = normalizeGeoRing(ring);
    const feat: GeoPermissibleObjects = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [normalized],
      },
    };
    const d = geoPathGenerator(feat);
    if (d) parts.push(d);
  }
  return parts.join(' ');
}

export function lineToSvgPath(coords: Array<[number, number]>): string {
  const feat: GeoPermissibleObjects = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: coords,
    },
  };
  return geoPathGenerator(feat) ?? '';
}

export interface ModernProvinceShape {
  adcode: string;
  name: string;
  shortName: string;
  path: string;
  labelPoint: [number, number] | null;
  sphericalArea: number;
}

export interface PrecomputedBaseMap {
  graticulePath: string;
  landPath: string;
  countryBordersPath: string;
  provinces: ModernProvinceShape[];
}

let cachedBaseMap: PrecomputedBaseMap | null = null;

function normalizeHoleRing(ring: Array<[number, number]>): Array<[number, number]> {
  if (ring.length < 3) return ring;
  const closed =
    ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
      ? [...ring]
      : [...ring, [...ring[0]] as [number, number]];

  const testFeature: GeoPermissibleObjects = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [closed],
    },
  };

  // In d3-geo spherical coordinates, interior holes use opposite winding (> 2π)
  if (geoArea(testFeature) <= 2 * Math.PI) {
    return [...closed].reverse();
  }
  return closed;
}

function normalizeGeoFeature(feat: any): GeoPermissibleObjects {
  const geom = feat?.geometry;
  if (!geom) return feat;
  if (geom.type === 'Polygon') {
    return {
      ...feat,
      geometry: {
        ...geom,
        coordinates: geom.coordinates.map((ring: Array<[number, number]>, idx: number) =>
          idx === 0 ? normalizeGeoRing(ring) : normalizeHoleRing(ring),
        ),
      },
    };
  }
  if (geom.type === 'MultiPolygon') {
    return {
      ...feat,
      geometry: {
        ...geom,
        coordinates: geom.coordinates.map((poly: Array<Array<[number, number]>>) =>
          poly.map((ring: Array<[number, number]>, idx: number) =>
            idx === 0 ? normalizeGeoRing(ring) : normalizeHoleRing(ring),
          ),
        ),
      },
    };
  }
  return feat;
}

export function getBaseMapGeometry(): PrecomputedBaseMap {
  if (cachedBaseMap) return cachedBaseMap;

  const graticulePath = geoPathGenerator(geoGraticule10()) ?? '';

  const landTopo = land50m as any;
  const landGeo = feature(landTopo, landTopo.objects.land) as unknown as GeoPermissibleObjects;
  const landPath = geoPathGenerator(landGeo) ?? '';

  const countriesTopo = countries50m as any;
  const countriesGeo = feature(
    countriesTopo,
    countriesTopo.objects.countries,
  ) as unknown as GeoPermissibleObjects;
  const countryBordersPath = geoPathGenerator(countriesGeo) ?? '';

  const rawProvinces = chinaProvincesRaw as {
    type: string;
    features: Array<{
      type: 'Feature';
      properties: {
        adcode: string;
        name: string;
        shortName: string;
        center: [number, number] | null;
      };
      geometry: any;
    }>;
  };

  const provinces: ModernProvinceShape[] = rawProvinces.features.map((feat) => {
    const normalizedFeat = normalizeGeoFeature(feat);
    const path = geoPathGenerator(normalizedFeat) ?? '';
    const labelPoint = feat.properties.center ? projectPoint(feat.properties.center) : null;
    const sphericalArea = geoArea(normalizedFeat);
    return {
      adcode: feat.properties.adcode,
      name: feat.properties.name,
      shortName: feat.properties.shortName,
      path,
      labelPoint,
      sphericalArea,
    };
  });

  cachedBaseMap = {
    graticulePath,
    landPath,
    countryBordersPath,
    provinces,
  };
  return cachedBaseMap;
}

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: '全景', centerLonLat: [104, 36.2], scale: 1 },
  { id: 'central', label: '中原', centerLonLat: [113.5, 34.8], scale: 2.35 },
  { id: 'western', label: '西域', centerLonLat: [86.5, 40.5], scale: 2.0 },
  { id: 'jiangnan', label: '江南', centerLonLat: [118.2, 30.2], scale: 2.5 },
  { id: 'northeast', label: '东北', centerLonLat: [125.0, 44.5], scale: 2.05 },
];
