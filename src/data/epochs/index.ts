import { HistoricalEpoch } from '../../types/history';
import { ANCIENT_EPOCHS } from './ancient';
import { QIN_HAN_EPOCHS } from './qin-han';
import { WEI_JIN_EPOCHS } from './wei-jin';
import { SUI_TANG_EPOCHS } from './sui-tang';
import { SONG_YUAN_EPOCHS } from './song-yuan';
import { MING_MODERN_EPOCHS } from './ming-modern';

export const HISTORICAL_EPOCHS: HistoricalEpoch[] = [
  ...ANCIENT_EPOCHS,
  ...QIN_HAN_EPOCHS,
  ...WEI_JIN_EPOCHS,
  ...SUI_TANG_EPOCHS,
  ...SONG_YUAN_EPOCHS,
  ...MING_MODERN_EPOCHS,
];

export const EPOCHS_BY_ID: Record<string, HistoricalEpoch> = Object.fromEntries(
  HISTORICAL_EPOCHS.map((epoch) => [epoch.id, epoch]),
);
