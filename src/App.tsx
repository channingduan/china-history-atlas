import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CityPopover } from './components/CityPopover';
import { HeaderHud } from './components/HeaderHud';
import { InfoDrawer } from './components/InfoDrawer';
import { MapCanvas, MapCanvasHandle } from './components/MapCanvas';
import { MapControls } from './components/MapControls';
import { TimelineDock } from './components/TimelineDock';
import {
  getFrameAtProgress,
  getProgressForEpoch,
  getProgressForYear,
  TIMELINE_SEGMENTS,
} from './engine/timeline';
import { CameraPreset, HistoricalCity, MapLayerConfig } from './types/history';

const SPEEDS = [0.5, 1, 2, 4];
/** Total full 5,000-year journey duration at 1x speed (in seconds) */
const BASE_JOURNEY_SECONDS = 92;

export function App() {
  const mapRef = useRef<MapCanvasHandle>(null);

  const [progress, setProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedIndex, setSpeedIndex] = useState<number>(1); // 1x
  const [loop, setLoop] = useState<boolean>(true);

  const [drawerOpen, setDrawerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  const [selectedCity, setSelectedCity] = useState<HistoricalCity | null>(null);
  const [highlightedPolityId, setHighlightedPolityId] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>('overview');

  const [layerConfig, setLayerConfig] = useState<MapLayerConfig>({
    placeNameMode: 'both',
    showModernProvinces: true,
    modernProvinceOpacity: 0.45,
    showTerrain: true,
    showRivers: true,
    showGreatWall: true,
    showGraticule: true,
    comparisonEpochId: null,
  });

  const speed = SPEEDS[speedIndex];
  const frame = useMemo(() => getFrameAtProgress(progress), [progress]);

  // Smooth requestAnimationFrame playback loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const deltaProgress = (dt * speed) / BASE_JOURNEY_SECONDS;

      setProgress((prev) => {
        const next = prev + deltaProgress;
        if (next >= 1) {
          if (loop) return 0;
          setIsPlaying(false);
          return 1;
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, loop]);

  const handlePrevEpoch = useCallback(() => {
    setIsPlaying(false);
    setHighlightedPolityId(null);
    const targetIndex = Math.max(0, frame.epochIndex - 1);
    const seg = TIMELINE_SEGMENTS[targetIndex];
    setProgress(getProgressForEpoch(seg.epoch.id, 0.22));
  }, [frame.epochIndex]);

  const handleNextEpoch = useCallback(() => {
    setIsPlaying(false);
    setHighlightedPolityId(null);
    const targetIndex = Math.min(TIMELINE_SEGMENTS.length - 1, frame.epochIndex + 1);
    const seg = TIMELINE_SEGMENTS[targetIndex];
    setProgress(getProgressForEpoch(seg.epoch.id, 0.22));
  }, [frame.epochIndex]);

  const handleSeek = useCallback((nextProgress: number) => {
    setProgress(nextProgress);
  }, []);

  const handleJumpToYear = useCallback((year: number) => {
    setIsPlaying(false);
    setProgress(getProgressForYear(year));
  }, []);

  const handleUpdateLayerConfig = useCallback((patch: Partial<MapLayerConfig>) => {
    setLayerConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectPolity = useCallback(
    (polityId: string | null, focusCoords?: [number, number]) => {
      setHighlightedPolityId(polityId);
      if (polityId && focusCoords) {
        mapRef.current?.flyToLonLat(focusCoords, 1.65);
        setActivePresetId('');
      }
    },
    [],
  );

  const handleFocusCity = useCallback((city: HistoricalCity) => {
    setSelectedCity(city);
    setActivePresetId('');
    mapRef.current?.flyToLonLat(city.coords, 2.35);
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    setActivePresetId(preset.id);
    mapRef.current?.flyToLonLat(preset.centerLonLat, preset.scale);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => {
          if (!p && progress >= 0.999) setProgress(0);
          return !p;
        });
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handlePrevEpoch();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleNextEpoch();
      } else if (e.code === 'Escape') {
        setSelectedCity(null);
        setHighlightedPolityId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextEpoch, handlePrevEpoch, progress]);

  return (
    <main className="atlas-app">
      <MapCanvas
        ref={mapRef}
        frame={frame}
        layerConfig={layerConfig}
        selectedCityId={selectedCity?.id ?? null}
        highlightedPolityId={highlightedPolityId}
        onSelectCity={(city) => setSelectedCity(city)}
        onSelectPolity={(polityId) => setHighlightedPolityId(polityId)}
      />

      <HeaderHud frame={frame} isPlaying={isPlaying} />

      <MapControls
        onZoomIn={() => {
          setActivePresetId('');
          mapRef.current?.zoomIn();
        }}
        onZoomOut={() => {
          setActivePresetId('');
          mapRef.current?.zoomOut();
        }}
        onResetZoom={() => {
          setActivePresetId('overview');
          mapRef.current?.resetZoom();
        }}
        onSelectPreset={handleSelectPreset}
        activePresetId={activePresetId}
      />

      {selectedCity && (
        <CityPopover
          city={selectedCity}
          currentYear={frame.year}
          onClose={() => setSelectedCity(null)}
          onJumpToYear={handleJumpToYear}
        />
      )}

      <InfoDrawer
        frame={frame}
        isOpen={drawerOpen}
        onToggleOpen={() => setDrawerOpen((v) => !v)}
        layerConfig={layerConfig}
        onUpdateLayerConfig={handleUpdateLayerConfig}
        highlightedPolityId={highlightedPolityId}
        selectedCityId={selectedCity?.id ?? null}
        onSelectPolity={handleSelectPolity}
        onFocusCity={handleFocusCity}
        onJumpToYear={handleJumpToYear}
      />

      <TimelineDock
        progress={progress}
        frame={frame}
        isPlaying={isPlaying}
        speed={speed}
        loop={loop}
        onTogglePlay={() => {
          if (!isPlaying && progress >= 0.999) setProgress(0);
          setIsPlaying((v) => !v);
        }}
        onSeek={handleSeek}
        onPrevEpoch={handlePrevEpoch}
        onNextEpoch={handleNextEpoch}
        onCycleSpeed={() => setSpeedIndex((i) => (i + 1) % SPEEDS.length)}
        onToggleLoop={() => setLoop((v) => !v)}
      />
    </main>
  );
}

export default App;
