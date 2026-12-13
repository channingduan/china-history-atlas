import { HISTORICAL_EPOCHS } from '../data/epochs';
import { getReignInfo } from '../data/reigns';
import { HistoricalEpoch, TimelineFrameState } from '../types/history';

export interface TimelineSegment {
  index: number;
  epoch: HistoricalEpoch;
  startProgress: number;
  endProgress: number;
  weight: number;
}

const totalWeight = HISTORICAL_EPOCHS.reduce((acc, e) => acc + e.timelineWeight, 0);

export const TIMELINE_SEGMENTS: TimelineSegment[] = (() => {
  let cursor = 0;
  return HISTORICAL_EPOCHS.map((epoch, index) => {
    const span = epoch.timelineWeight / totalWeight;
    const startProgress = cursor;
    const endProgress = index === HISTORICAL_EPOCHS.length - 1 ? 1 : cursor + span;
    cursor = endProgress;
    return {
      index,
      epoch,
      startProgress,
      endProgress,
      weight: epoch.timelineWeight,
    };
  });
})();

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function formatChineseYear(year: number): string {
  const y = Math.round(year);
  if (y < 0) return `公元前 ${Math.abs(y)} 年`;
  if (y === 0) return '公元前 1 年';
  return `公元 ${y} 年`;
}

export function getFrameAtProgress(rawProgress: number): TimelineFrameState {
  const progress = clamp01(rawProgress);

  let seg = TIMELINE_SEGMENTS[TIMELINE_SEGMENTS.length - 1];
  for (const candidate of TIMELINE_SEGMENTS) {
    if (progress <= candidate.endProgress) {
      seg = candidate;
      break;
    }
  }

  const span = Math.max(1e-9, seg.endProgress - seg.startProgress);
  const localT = clamp01((progress - seg.startProgress) / span);

  const fromEpoch = seg.epoch;
  const nextSeg = TIMELINE_SEGMENTS[seg.index + 1];
  const toEpoch = nextSeg ? nextSeg.epoch : fromEpoch;

  // Interpolate continuous year across [fromEpoch.startYear, toEpoch.startYear] (or endYear for final segment)
  const targetYear = nextSeg ? toEpoch.startYear : fromEpoch.endYear;
  const rawYear = fromEpoch.startYear + (targetYear - fromEpoch.startYear) * localT;
  const year = Math.round(rawYear);

  // Hold the primary territory shape for the first 52% of the segment, then smoothly morph into next epoch
  const morphT =
    nextSeg && localT > 0.52 ? easeInOutCubic((localT - 0.52) / 0.48) : 0;

  const activeEpoch = morphT >= 0.5 ? toEpoch : fromEpoch;
  const reign = getReignInfo(year);

  // Find nearest milestone within +/- 8 years (or active epoch's closest if within range)
  let activeMilestone = null;
  let bestDelta = Infinity;
  for (const m of activeEpoch.milestones) {
    const delta = Math.abs(m.year - year);
    if (delta <= 14 && delta < bestDelta) {
      bestDelta = delta;
      activeMilestone = m;
    }
  }

  return {
    progress,
    year,
    formattedYear: formatChineseYear(year),
    fromEpoch,
    toEpoch,
    activeEpoch,
    epochIndex: seg.index,
    segmentT: localT,
    morphT,
    reign,
    activeMilestone,
  };
}

export function getProgressForEpoch(epochId: string, anchorOffset = 0.25): number {
  const seg = TIMELINE_SEGMENTS.find((s) => s.epoch.id === epochId);
  if (!seg) return 0;
  return seg.startProgress + (seg.endProgress - seg.startProgress) * clamp01(anchorOffset);
}

export function getProgressForYear(year: number): number {
  for (let i = 0; i < TIMELINE_SEGMENTS.length; i++) {
    const seg = TIMELINE_SEGMENTS[i];
    const nextSeg = TIMELINE_SEGMENTS[i + 1];
    const segEndYear = nextSeg ? nextSeg.epoch.startYear : seg.epoch.endYear;
    if (year <= segEndYear || i === TIMELINE_SEGMENTS.length - 1) {
      const yearSpan = Math.max(1, segEndYear - seg.epoch.startYear);
      const localT = clamp01((year - seg.epoch.startYear) / yearSpan);
      return seg.startProgress + (seg.endProgress - seg.startProgress) * localT;
    }
  }
  return 1;
}
