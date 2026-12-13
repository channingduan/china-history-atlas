import React from 'react';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import { CAMERA_PRESETS } from '../engine/projection';
import { CameraPreset } from '../types/history';

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onSelectPreset: (preset: CameraPreset) => void;
  activePresetId: string;
}

export const MapControls: React.FC<MapControlsProps> = ({
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onSelectPreset,
  activePresetId,
}) => {
  return (
    <div className="map-controls" aria-label="地图缩放与区域视角控制">
      <div className="preset-pills">
        {CAMERA_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`preset-pill ${activePresetId === preset.id ? 'active' : ''}`}
            onClick={() => onSelectPreset(preset)}
            data-testid={`preset-${preset.id}`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="zoom-buttons">
        <button
          type="button"
          className="zoom-btn"
          onClick={onZoomIn}
          title="放大地图"
          aria-label="放大地图"
        >
          <Plus size={15} />
        </button>
        <button
          type="button"
          className="zoom-btn"
          onClick={onZoomOut}
          title="缩小地图"
          aria-label="缩小地图"
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          className="zoom-btn"
          onClick={onResetZoom}
          title="重置全图视角"
          aria-label="重置全图视角"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  );
};
