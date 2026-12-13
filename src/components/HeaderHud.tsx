import React from 'react';
import { Sparkles, Compass } from 'lucide-react';
import { DynastyPattern, TimelineFrameState } from '../types/history';

interface HeaderHudProps {
  frame: TimelineFrameState;
  isPlaying: boolean;
}

const PATTERN_LABELS: Record<DynastyPattern, { text: string; bg: string; fg: string }> = {
  origin: { text: '多元起源', bg: '#EFE3D3', fg: '#854D27' },
  unified: { text: '大一统', bg: '#F7E2DF', fg: '#9D2922' },
  divided: { text: '群雄并立', bg: '#E3EAF4', fg: '#2D4D76' },
  confrontation: { text: '南北/多极对峙', bg: '#E1EFEA', fg: '#25604F' },
};

export const HeaderHud: React.FC<HeaderHudProps> = ({ frame, isPlaying }) => {
  const badge = PATTERN_LABELS[frame.activeEpoch.pattern];

  return (
    <header className="header-hud" aria-label="历史时期与动态纪年抬头">
      <div className="header-brand-row">
        <span className="brand-mark">
          <Compass size={14} />
          华夏五千年 · 动态历史地理图册
        </span>
        <span
          className="pattern-badge"
          style={{ backgroundColor: badge.bg, color: badge.fg }}
        >
          {badge.text}
        </span>
      </div>

      <div className="header-year-row">
        <div className="year-display" data-testid="hud-year">
          {frame.formattedYear}
        </div>
        <div className="epoch-title-pill" style={{ borderColor: frame.activeEpoch.themeColor }}>
          <span
            className="epoch-dot"
            style={{ backgroundColor: frame.activeEpoch.themeColor }}
          />
          <span className="epoch-name" data-testid="hud-epoch">
            {frame.activeEpoch.name}
          </span>
        </div>
      </div>

      <div className="reign-ticker" data-testid="hud-reign">
        <span className={`live-dot ${isPlaying ? 'playing' : ''}`} />
        <span className="reign-text">{frame.reign.displayText}</span>
        {frame.reign.secondaryText && (
          <span className="reign-note">· {frame.reign.secondaryText}</span>
        )}
      </div>

      {frame.activeMilestone && (
        <div className="milestone-banner" data-testid="hud-milestone">
          <Sparkles size={13} className="milestone-icon" />
          <span className="milestone-year">
            {frame.activeMilestone.year < 0
              ? `前${Math.abs(frame.activeMilestone.year)}年`
              : `${frame.activeMilestone.year}年`}
          </span>
          <strong className="milestone-title">{frame.activeMilestone.title}</strong>
          <span className="milestone-detail">{frame.activeMilestone.detail}</span>
        </div>
      )}
    </header>
  );
};
