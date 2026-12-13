export type PlaceNameMode = 'both' | 'ancient' | 'modern';

export type DynastyPattern = 'origin' | 'unified' | 'divided' | 'confrontation';

export interface CityEvolutionStage {
  fromYear: number;
  toYear: number;
  ancientName: string;
  role?: string;
}

export interface HistoricalCity {
  id: string;
  modernName: string;
  modernProvince: string;
  coords: [number, number]; // WGS84 [lon, lat]
  tier?: 'primary' | 'secondary';
  evolution: CityEvolutionStage[];
  summary: string;
}

export interface PolityTerritory {
  id: string;
  /** Consistent lineage identifier across consecutive epochs for flubber morphing */
  lineageId: string;
  name: string;
  fullName: string;
  category: 'unified' | 'major' | 'regional' | 'neighbor';
  color: string;
  capitalCityId?: string;
  capitalAncientName?: string;
  founder?: string;
  labelCoords: [number, number];
  /** Outer boundary rings in WGS84 [lon, lat] */
  rings: Array<Array<[number, number]>>;
}

export interface FeaturedCityRef {
  cityId: string;
  ancientName: string;
  isCapital?: boolean;
  isSecondaryCapital?: boolean;
}

export interface CapitalMove {
  fromCityId: string;
  toCityId: string;
  year: number;
  label: string;
}

export interface EpochMilestone {
  year: number;
  title: string;
  detail: string;
}

export interface HistoricalEpoch {
  id: string;
  name: string;
  shortName: string;
  startYear: number;
  endYear: number;
  anchorYear: number;
  pattern: DynastyPattern;
  themeColor: string;
  timelineWeight: number;
  summary: string;
  governance: string;
  polities: PolityTerritory[];
  featuredCities: FeaturedCityRef[];
  capitalMoves?: CapitalMove[];
  milestones: EpochMilestone[];
}

export interface ReignInfo {
  year: number;
  dynasty: string;
  ruler: string;
  eraName: string;
  displayText: string;
  secondaryText?: string;
}

export interface TimelineFrameState {
  progress: number;
  year: number;
  formattedYear: string;
  fromEpoch: HistoricalEpoch;
  toEpoch: HistoricalEpoch;
  activeEpoch: HistoricalEpoch;
  epochIndex: number;
  segmentT: number;
  morphT: number;
  reign: ReignInfo;
  activeMilestone: EpochMilestone | null;
}

export interface MapLayerConfig {
  placeNameMode: PlaceNameMode;
  showModernProvinces: boolean;
  modernProvinceOpacity: number; // 0 to 1
  showTerrain: boolean;
  showRivers: boolean;
  showGreatWall: boolean;
  showGraticule: boolean;
  comparisonEpochId: string | null;
}

export interface CameraPreset {
  id: string;
  label: string;
  centerLonLat: [number, number];
  scale: number;
}
