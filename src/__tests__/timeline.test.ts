import { describe, expect, it } from 'vitest';
import { getYellowRiverCourse } from '../data/geo/rivers';
import { getReignInfo } from '../data/reigns';
import {
  formatChineseYear,
  getFrameAtProgress,
  getProgressForEpoch,
  getProgressForYear,
} from '../engine/timeline';

describe('Timeline, Reign Ticker & Historical Hydrology Engine', () => {
  it('maps progress monotonically from -3000 to 2026', () => {
    const start = getFrameAtProgress(0);
    const end = getFrameAtProgress(1);

    expect(start.year).toBe(-3000);
    expect(start.activeEpoch.id).toBe('neolithic');
    expect(end.year).toBe(2026);
    expect(end.activeEpoch.id).toBe('prc');

    let prevYear = -Infinity;
    for (let step = 0; step <= 100; step++) {
      const f = getFrameAtProgress(step / 100);
      expect(f.year).toBeGreaterThanOrEqual(prevYear);
      prevYear = f.year;
    }
  });

  it('resolves accurate reign names for iconic Chinese historical years', () => {
    expect(getReignInfo(-221).dynasty).toContain('秦');
    expect(getReignInfo(-119).eraName).toContain('元狩');
    expect(getReignInfo(220).dynasty).toContain('曹魏');
    expect(getReignInfo(640).eraName).toContain('贞观');
    expect(getReignInfo(1141).dynasty).toContain('南宋');
    expect(getReignInfo(1760).eraName).toContain('乾隆');
    expect(getReignInfo(1949).dynasty).toContain('中华人民共和国');
  });

  it('formats BCE and CE years cleanly', () => {
    expect(formatChineseYear(-221)).toBe('公元前 221 年');
    expect(formatChineseYear(640)).toBe('公元 640 年');
  });

  it('switches Yellow River historical courses accurately at 1194 and 1855', () => {
    expect(getYellowRiverCourse(-200).course).toBe('north-ancient');
    expect(getYellowRiverCourse(1000).course).toBe('north-ancient');
    expect(getYellowRiverCourse(1194).course).toBe('south-huai');
    expect(getYellowRiverCourse(1600).course).toBe('south-huai');
    expect(getYellowRiverCourse(1855).course).toBe('modern');
    expect(getYellowRiverCourse(2026).course).toBe('modern');
  });

  it('supports jumping cleanly to specific epochs and years', () => {
    const tangP = getProgressForEpoch('high-tang', 0.25);
    const tangFrame = getFrameAtProgress(tangP);
    expect(tangFrame.activeEpoch.id).toBe('high-tang');

    const y1421 = getFrameAtProgress(getProgressForYear(1421));
    expect(Math.abs(y1421.year - 1421)).toBeLessThanOrEqual(2);
    expect(y1421.activeEpoch.id).toBe('early-ming');
  });
});
