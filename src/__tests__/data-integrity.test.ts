import { describe, expect, it } from 'vitest';
import { geoArea, GeoPermissibleObjects } from 'd3-geo';
import { interpolate as flubberInterpolate } from 'flubber';
import { EPOCHS_BY_ID, HISTORICAL_EPOCHS } from '../data/epochs';
import { CITIES_BY_ID } from '../data/cities';
import { PRC_META_BY_ADCODE, PRC_PROVINCES_META } from '../data/geo/prc-admin';
import { getBaseMapGeometry, normalizeGeoRing } from '../engine/projection';
import { getPolitySvgPath } from '../engine/morph';

describe('Historical Atlas Data & Geometry Integrity', () => {
  it('contains all 28 chronological epochs spanning 5,000 years', () => {
    expect(HISTORICAL_EPOCHS.length).toBe(28);
    expect(HISTORICAL_EPOCHS[0].startYear).toBe(-3000);
    expect(HISTORICAL_EPOCHS[HISTORICAL_EPOCHS.length - 1].endYear).toBe(2026);

    for (let i = 1; i < HISTORICAL_EPOCHS.length; i++) {
      expect(HISTORICAL_EPOCHS[i].startYear).toBeGreaterThanOrEqual(
        HISTORICAL_EPOCHS[i - 1].startYear,
      );
    }
  });

  it('loads modern China provinces GeoJSON with >= 34 provincial features and valid spherical areas', () => {
    const baseMap = getBaseMapGeometry();
    expect(baseMap.provinces.length).toBeGreaterThanOrEqual(34);
    expect(baseMap.landPath.length).toBeGreaterThan(1000);
    expect(baseMap.graticulePath.length).toBeGreaterThan(100);
    for (const prov of baseMap.provinces) {
      expect(prov.sphericalArea).toBeGreaterThan(0);
      expect(prov.sphericalArea).toBeLessThan(1); // Each province is a small fraction of Earth's 4π sphere
    }
  });

  it('ensures every polity polygon has valid normalized spherical area (no globe inversion)', () => {
    for (const epoch of HISTORICAL_EPOCHS) {
      expect(epoch.polities.length).toBeGreaterThan(0);
      for (const polity of epoch.polities) {
        expect(polity.rings.length).toBeGreaterThan(0);
        for (const ring of polity.rings) {
          const normalized = normalizeGeoRing(ring);
          const feature: GeoPermissibleObjects = {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Polygon',
              coordinates: [normalized],
            },
          };
          const area = geoArea(feature);
          expect(area).toBeGreaterThan(0);
          expect(area).toBeLessThan(Math.PI);
        }

        const svgPath = getPolitySvgPath(epoch.id, polity);
        expect(svgPath.length).toBeGreaterThan(10);
      }
    }
  });

  it('ensures all city references in polities, featuredCities, and capitalMoves exist', () => {
    for (const epoch of HISTORICAL_EPOCHS) {
      for (const polity of epoch.polities) {
        if (polity.capitalCityId) {
          expect(CITIES_BY_ID[polity.capitalCityId]).toBeDefined();
        }
      }
      for (const fc of epoch.featuredCities) {
        expect(CITIES_BY_ID[fc.cityId]).toBeDefined();
      }
      for (const move of epoch.capitalMoves ?? []) {
        expect(CITIES_BY_ID[move.fromCityId]).toBeDefined();
        expect(CITIES_BY_ID[move.toCityId]).toBeDefined();
      }
    }
  });

  it('validates flubber morphing across every adjacent epoch shared lineageId pair', () => {
    for (let i = 0; i < HISTORICAL_EPOCHS.length - 1; i++) {
      const fromEpoch = HISTORICAL_EPOCHS[i];
      const toEpoch = HISTORICAL_EPOCHS[i + 1];

      for (const fromP of fromEpoch.polities) {
        const toP = toEpoch.polities.find((p) => p.lineageId === fromP.lineageId);
        if (!toP) continue;
        const pathA = getPolitySvgPath(fromEpoch.id, fromP);
        const pathB = getPolitySvgPath(toEpoch.id, toP);
        const interpolator = flubberInterpolate(pathA, pathB, {
          maxSegmentLength: 10,
        });
        const midPath = interpolator(0.5);
        expect(midPath).toBeTruthy();
        expect(midPath.startsWith('M')).toBe(true);
      }
    }
  });

  it('maps all 34 PRC provinces and provincial capitals completely', () => {
    expect(PRC_PROVINCES_META.length).toBe(34);
    const baseMap = getBaseMapGeometry();
    const prcEpoch = EPOCHS_BY_ID['prc'];
    expect(prcEpoch).toBeDefined();
    expect(prcEpoch.featuredCities.length).toBe(34);

    const featuredSet = new Set(prcEpoch.featuredCities.map((c) => c.cityId));
    for (const prov of baseMap.provinces) {
      const meta = PRC_META_BY_ADCODE[prov.adcode];
      expect(meta).toBeDefined();
      expect(CITIES_BY_ID[meta.capitalCityId]).toBeDefined();
      expect(featuredSet.has(meta.capitalCityId)).toBe(true);
    }
  });
});
