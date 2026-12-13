import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../src/data/geo/china-provinces.json');

const SOURCES = [
  'https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json',
  'https://fastly.jsdelivr.net/npm/cn-atlas@0.1.2/provinces.json',
];

function roundCoord(coord) {
  return [Number(coord[0].toFixed(2)), Number(coord[1].toFixed(2))];
}

function simplifyRing(ring, tolerance = 0.04) {
  if (!Array.isArray(ring) || ring.length < 4) return [];
  const simplified = [];
  let prev = null;
  for (let i = 0; i < ring.length; i++) {
    const pt = roundCoord(ring[i]);
    if (
      !prev ||
      i === ring.length - 1 ||
      Math.abs(pt[0] - prev[0]) >= tolerance ||
      Math.abs(pt[1] - prev[1]) >= tolerance
    ) {
      if (!prev || pt[0] !== prev[0] || pt[1] !== prev[1]) {
        simplified.push(pt);
        prev = pt;
      }
    }
  }
  if (simplified.length < 4) {
    // Keep at least original rounded points if small island/municipality (e.g. Macau/HK)
    const fallback = [];
    for (const p of ring) {
      const rp = roundCoord(p);
      const last = fallback[fallback.length - 1];
      if (!last || rp[0] !== last[0] || rp[1] !== last[1]) {
        fallback.push(rp);
      }
    }
    if (fallback.length >= 3) {
      const first = fallback[0];
      const last = fallback[fallback.length - 1];
      if (first[0] !== last[0] || first[1] !== last[1]) {
        fallback.push([...first]);
      }
      return fallback.length >= 4 ? fallback : [];
    }
    return [];
  }
  const first = simplified[0];
  const last = simplified[simplified.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    simplified.push([...first]);
  }
  return simplified;
}

function simplifyGeometry(geometry) {
  if (!geometry) return null;
  if (geometry.type === 'Polygon') {
    const rings = geometry.coordinates
      .map((ring) => simplifyRing(ring))
      .filter((r) => r.length >= 4);
    if (rings.length === 0) return null;
    return { type: 'Polygon', coordinates: rings };
  }
  if (geometry.type === 'MultiPolygon') {
    const polys = geometry.coordinates
      .map((poly) =>
        poly.map((ring) => simplifyRing(ring)).filter((r) => r.length >= 4),
      )
      .filter((poly) => poly.length > 0);
    if (polys.length === 0) return null;
    return { type: 'MultiPolygon', coordinates: polys };
  }
  return null;
}

function cleanProvinceName(name = '') {
  return name
    .replace(/维吾尔自治区|壮族自治区|回族自治区|自治区|特别行政区|省|市/g, '')
    .trim();
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'ai-historical-insight-geo-fetcher/1.0' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}`);
  }
  return res.json();
}

async function main() {
  let rawData = null;
  let usedUrl = null;
  for (const url of SOURCES) {
    try {
      console.log(`Fetching ${url}...`);
      rawData = await fetchJson(url);
      usedUrl = url;
      break;
    } catch (err) {
      console.warn(`Failed ${url}: ${err.message}`);
    }
  }
  if (!rawData) {
    throw new Error('All China GeoJSON sources failed.');
  }

  let features = [];
  if (rawData.type === 'FeatureCollection' && Array.isArray(rawData.features)) {
    features = rawData.features;
  } else {
    throw new Error(`Unexpected format from ${usedUrl}`);
  }

  const cleaned = [];
  for (const feat of features) {
    const props = feat.properties || {};
    const name = props.name || '';
    if (!name || name === '十段线' || props.adcode === '100000_JD') continue;
    const geom = simplifyGeometry(feat.geometry);
    if (!geom) continue;
    cleaned.push({
      type: 'Feature',
      properties: {
        adcode: String(props.adcode || ''),
        name,
        shortName: cleanProvinceName(name) || name,
        center: Array.isArray(props.centroid)
          ? roundCoord(props.centroid)
          : Array.isArray(props.center)
            ? roundCoord(props.center)
            : null,
      },
      geometry: geom,
    });
  }

  const output = {
    type: 'FeatureCollection',
    features: cleaned,
  };

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(output), 'utf8');
  const stats = await fs.stat(OUT_FILE);
  console.log(
    `Saved ${cleaned.length} provinces to ${OUT_FILE} (${(stats.size / 1024).toFixed(1)} KB)`,
  );
  if (cleaned.length < 31) {
    throw new Error(`Expected >= 31 provinces, got ${cleaned.length}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
