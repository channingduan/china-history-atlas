import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  List,
  X,
} from 'lucide-react';
import {
  clamp01,
  formatChineseYear,
  getFrameAtProgress,
  getProgressForEpoch,
  getProgressForYear,
  TIMELINE_SEGMENTS,
} from '../engine/timeline';
import { TimelineFrameState } from '../types/history';

interface TimelineDockProps {
  progress: number;
  frame: TimelineFrameState;
  isPlaying: boolean;
  speed: number;
  loop: boolean;
  onTogglePlay: () => void;
  onSeek: (progress: number) => void;
  onPrevEpoch: () => void;
  onNextEpoch: () => void;
  onCycleSpeed: () => void;
  onToggleLoop: () => void;
}

const RIBBON_LABELS: Record<string, string> = {
  neolithic: '史前',
  xia: '夏',
  shang: '商',
  'western-zhou': '西周',
  'spring-autumn': '春秋',
  'warring-states': '战国',
  qin: '秦',
  'early-west-han': '西汉初',
  'peak-west-han': '汉武',
  'east-han': '东汉',
  'three-kingdoms': '三国',
  'west-jin': '西晋',
  'east-jin-16': '东晋',
  'north-south-early': '南北前',
  'north-south-late': '南北后',
  sui: '隋',
  'high-tang': '盛唐',
  'late-tang': '晚唐',
  'five-dynasties': '五代',
  'north-song': '北宋',
  'south-song': '南宋',
  yuan: '元',
  'early-ming': '明初',
  'late-ming': '明末',
  'high-qing': '盛清',
  'late-qing': '晚清',
  roc: '民国',
  prc: '现代',
};

const YEAR_SCALE_TICKS: Array<{ epochId: string; label: string; edge?: 'start' | 'end' }> = [
  { epochId: 'neolithic', label: '前3000', edge: 'start' },
  { epochId: 'shang', label: '前1600' },
  { epochId: 'western-zhou', label: '前1046' },
  { epochId: 'spring-autumn', label: '前770' },
  { epochId: 'warring-states', label: '前475' },
  { epochId: 'qin', label: '前221' },
  { epochId: 'peak-west-han', label: '前141' },
  { epochId: 'east-han', label: '25' },
  { epochId: 'three-kingdoms', label: '220' },
  { epochId: 'east-jin-16', label: '317' },
  { epochId: 'north-south-early', label: '420' },
  { epochId: 'sui', label: '581' },
  { epochId: 'high-tang', label: '618' },
  { epochId: 'late-tang', label: '755' },
  { epochId: 'five-dynasties', label: '907' },
  { epochId: 'north-song', label: '960' },
  { epochId: 'south-song', label: '1127' },
  { epochId: 'yuan', label: '1271' },
  { epochId: 'early-ming', label: '1368' },
  { epochId: 'high-qing', label: '1644' },
  { epochId: 'late-qing', label: '1840' },
  { epochId: 'roc', label: '1912' },
  { epochId: 'prc', label: '1949' },
  { epochId: 'prc', label: '2026', edge: 'end' },
];

export const TimelineDock: React.FC<TimelineDockProps> = ({
  progress,
  frame,
  isPlaying,
  speed,
  loop,
  onTogglePlay,
  onSeek,
  onPrevEpoch,
  onNextEpoch,
  onCycleSpeed,
  onToggleLoop,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<{
    xPercent: number;
    yearText: string;
    epochName: string;
    reignText: string;
  } | null>(null);

  const computeProgressFromClientX = (clientX: number): number => {
    const el = trackRef.current;
    if (!el) return progress;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return progress;
    return clamp01((clientX - rect.left) / rect.width);
  };

  const updateHover = (clientX: number) => {
    const p = computeProgressFromClientX(clientX);
    const preview = getFrameAtProgress(p);
    setHoverInfo({
      xPercent: p * 100,
      yearText: formatChineseYear(preview.year),
      epochName: preview.activeEpoch.name,
      reignText: preview.reign.eraName,
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    const p = computeProgressFromClientX(e.clientX);
    onSeek(p);
    updateHover(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updateHover(e.clientX);
    if (isDragging) {
      onSeek(computeProgressFromClientX(e.clientX));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const prevSeg = frame.epochIndex > 0 ? TIMELINE_SEGMENTS[frame.epochIndex - 1] : null;
  const nextSeg =
    frame.epochIndex < TIMELINE_SEGMENTS.length - 1
      ? TIMELINE_SEGMENTS[frame.epochIndex + 1]
      : null;

  return (
    <section className="timeline-dock" aria-label="五千年连续时间轴控制台">
      {catalogOpen && (
        <div
          className="epoch-catalog-popover"
          data-testid="epoch-catalog-popover"
          role="dialog"
          aria-label="华夏五千年 28 时期编年速查目录"
        >
          <div className="catalog-header">
            <span className="catalog-title">华夏五千年 · 28 时期编年目录（点击直达）</span>
            <button
              type="button"
              className="icon-close-btn"
              onClick={() => setCatalogOpen(false)}
              aria-label="关闭时期目录"
            >
              <X size={15} />
            </button>
          </div>
          <div className="catalog-grid">
            {TIMELINE_SEGMENTS.map((seg) => {
              const isCurrent = seg.epoch.id === frame.activeEpoch.id;
              const spanText = `${
                seg.epoch.startYear < 0
                  ? `前${Math.abs(seg.epoch.startYear)}`
                  : seg.epoch.startYear
              }–${
                seg.epoch.endYear < 0
                  ? `前${Math.abs(seg.epoch.endYear)}`
                  : seg.epoch.endYear
              }`;
              return (
                <button
                  key={seg.epoch.id}
                  type="button"
                  className={`catalog-item ${isCurrent ? 'active' : ''}`}
                  data-testid={`catalog-epoch-${seg.epoch.id}`}
                  onClick={() => {
                    onSeek(getProgressForEpoch(seg.epoch.id, 0.22));
                    setCatalogOpen(false);
                  }}
                >
                  <span
                    className="catalog-swatch"
                    style={{ backgroundColor: seg.epoch.themeColor }}
                  />
                  <span className="catalog-idx">
                    {String(seg.index + 1).padStart(2, '0')}
                  </span>
                  <span className="catalog-name">{seg.epoch.shortName}</span>
                  <span className="catalog-years">{spanText}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="timeline-controls-row">
        <div className="transport-buttons">
          <button
            type="button"
            className="ctrl-btn"
            onClick={onPrevEpoch}
            title="上一时期 (←)"
            aria-label="上一时期"
          >
            <SkipBack size={15} />
          </button>

          <button
            type="button"
            className="ctrl-btn play-btn"
            onClick={onTogglePlay}
            title={isPlaying ? '暂停 (Space)' : '播放历史演进 (Space)'}
            aria-label={isPlaying ? '暂停' : '播放'}
            data-testid="play-toggle"
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}
          </button>

          <button
            type="button"
            className="ctrl-btn"
            onClick={onNextEpoch}
            title="下一时期 (→)"
            aria-label="下一时期"
          >
            <SkipForward size={15} />
          </button>

          <button
            type="button"
            className="ctrl-btn speed-btn"
            onClick={onCycleSpeed}
            title="切换播放倍速"
            data-testid="speed-toggle"
          >
            {speed}×
          </button>

          <button
            type="button"
            className={`ctrl-btn ${loop ? 'active' : ''}`}
            onClick={onToggleLoop}
            title={loop ? '循环播放已开启' : '开启循环播放'}
            aria-label="循环播放"
          >
            <Repeat size={14} />
          </button>
        </div>

        <div className="timeline-context-strip" data-testid="timeline-context">
          {prevSeg && (
            <button
              type="button"
              className="context-neighbor-btn"
              onClick={onPrevEpoch}
              title={`跳回上一时期：${prevSeg.epoch.name}`}
            >
              ← {prevSeg.epoch.shortName}
            </button>
          )}
          <span className="context-current">
            <span
              className="context-dot"
              style={{ backgroundColor: frame.activeEpoch.themeColor }}
            />
            <strong>{frame.activeEpoch.name}</strong>
            <span className="context-year">· {frame.formattedYear}</span>
          </span>
          {nextSeg && (
            <button
              type="button"
              className="context-neighbor-btn"
              onClick={onNextEpoch}
              title={`前往下一时期：${nextSeg.epoch.name}`}
            >
              {nextSeg.epoch.shortName} →
            </button>
          )}
        </div>

        <div className="timeline-right-actions">
          <div className="timeline-meta-readout">
            <span className="meta-epoch-index">
              第 {frame.epochIndex + 1} / {TIMELINE_SEGMENTS.length} 期
            </span>
            <span className="meta-divider">·</span>
            <span className="meta-epoch-range">
              {frame.activeEpoch.startYear < 0
                ? `前${Math.abs(frame.activeEpoch.startYear)}`
                : frame.activeEpoch.startYear}
              –
              {frame.activeEpoch.endYear < 0
                ? `前${Math.abs(frame.activeEpoch.endYear)}`
                : frame.activeEpoch.endYear}
            </span>
          </div>
          <button
            type="button"
            className={`ctrl-btn catalog-btn ${catalogOpen ? 'active' : ''}`}
            onClick={() => setCatalogOpen((v) => !v)}
            data-testid="epoch-catalog-toggle"
            title="展开全部 28 个历史时期目录"
          >
            <List size={14} />
            <span>28期目录</span>
          </button>
        </div>
      </div>

      <div className="timeline-track-wrapper">
        {hoverInfo && (
          <div
            className="timeline-hover-tooltip"
            style={{ left: `${Math.min(89, Math.max(11, hoverInfo.xPercent))}%` }}
          >
            <strong>{hoverInfo.epochName}</strong> · {hoverInfo.yearText} ·{' '}
            <span className="hover-reign">{hoverInfo.reignText}</span>
          </div>
        )}

        <div
          ref={trackRef}
          className="timeline-ribbon"
          role="slider"
          aria-label="历史时间轴滑块"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          tabIndex={0}
          data-testid="timeline-track"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            if (!isDragging) setHoverInfo(null);
          }}
        >
          {TIMELINE_SEGMENTS.map((seg) => {
            const widthPct = (seg.endProgress - seg.startProgress) * 100;
            const isCurrent = seg.epoch.id === frame.activeEpoch.id;
            const label = RIBBON_LABELS[seg.epoch.id] ?? seg.epoch.shortName;
            return (
              <div
                key={seg.epoch.id}
                className={`ribbon-segment ${isCurrent ? 'current' : ''}`}
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: seg.epoch.themeColor,
                }}
              >
                <span className="ribbon-segment-label">{label}</span>
              </div>
            );
          })}

          {/* Milestone pips inside active epoch */}
          {frame.activeEpoch.milestones.map((m) => {
            const mp = getProgressForYear(m.year);
            return (
              <span
                key={`pip-${m.year}-${m.title}`}
                className="timeline-milestone-pip"
                style={{ left: `${mp * 100}%` }}
              />
            );
          })}

          <div
            className="timeline-played-mask"
            style={{ left: `${progress * 100}%` }}
          />

          <div
            className="timeline-scrubber"
            style={{ left: `${progress * 100}%` }}
          >
            <div className="scrubber-head" />
            <div className="scrubber-knob" />
          </div>
        </div>

        {/* Fine-grained boundary tick hairlines + clickable year scale */}
        <div className="timeline-year-ruler">
          {TIMELINE_SEGMENTS.map((seg) => (
            <span
              key={`hair-${seg.epoch.id}`}
              className="ruler-hairline"
              style={{ left: `${seg.startProgress * 100}%` }}
            />
          ))}
          <span className="ruler-hairline" style={{ left: '100%' }} />

          {YEAR_SCALE_TICKS.map((tick) => {
            const seg = TIMELINE_SEGMENTS.find((s) => s.epoch.id === tick.epochId);
            if (!seg) return null;
            const leftPct = tick.edge === 'end' ? 100 : seg.startProgress * 100;
            const isActiveEpochTick =
              tick.edge !== 'end' && seg.epoch.id === frame.activeEpoch.id;
            return (
              <button
                key={`${tick.epochId}-${tick.label}`}
                type="button"
                className={`year-tick-btn ${tick.edge ?? ''} ${
                  isActiveEpochTick ? 'active' : ''
                }`}
                style={{ left: `${leftPct}%` }}
                onClick={() =>
                  onSeek(
                    tick.edge === 'end'
                      ? 1
                      : seg.startProgress + (seg.endProgress - seg.startProgress) * 0.2,
                  )
                }
              >
                {tick.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
