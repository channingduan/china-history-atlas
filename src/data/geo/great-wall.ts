export interface GreatWallEra {
  id: 'warring-states' | 'qin' | 'han' | 'ming';
  label: string;
  fromYear: number;
  toYear: number;
  segments: Array<Array<[number, number]>>;
}

export const GREAT_WALL_ERAS: GreatWallEra[] = [
  {
    id: 'warring-states',
    label: '战国诸侯长城',
    fromYear: -450,
    toYear: -222,
    segments: [
      // 秦昭襄王长城
      [
        [103.9, 35.4],
        [105.6, 36.2],
        [107.8, 37.5],
        [109.9, 39.3],
      ],
      // 赵武灵王长城
      [
        [108.2, 40.9],
        [110.8, 41.0],
        [113.8, 40.8],
      ],
      // 燕北长城
      [
        [115.2, 41.2],
        [118.4, 41.6],
        [121.6, 42.1],
        [124.2, 41.8],
      ],
    ],
  },
  {
    id: 'qin',
    label: '秦万里长城',
    fromYear: -221,
    toYear: -207,
    segments: [
      [
        [103.9, 35.4],
        [105.4, 36.8],
        [106.8, 39.2],
        [108.4, 41.0],
        [111.5, 41.2],
        [115.0, 41.0],
        [118.2, 41.3],
        [121.8, 41.8],
        [124.5, 40.8],
      ],
    ],
  },
  {
    id: 'han',
    label: '汉长城（延至玉门关）',
    fromYear: -206,
    toYear: 220,
    segments: [
      [
        [93.8, 40.4],
        [96.5, 40.3],
        [99.2, 40.1],
        [102.2, 39.1],
        [104.8, 38.6],
        [107.2, 40.7],
        [110.2, 41.2],
        [113.8, 41.0],
        [117.6, 41.2],
        [121.6, 41.6],
      ],
    ],
  },
  {
    id: 'ming',
    label: '明九边长城',
    fromYear: 1368,
    toYear: 1644,
    segments: [
      [
        [98.2, 39.8], // 嘉峪关
        [100.5, 39.1],
        [102.8, 38.3],
        [104.8, 37.6],
        [106.8, 37.8],
        [109.6, 38.4], // 榆林
        [111.8, 39.6], // 偏关
        [113.4, 40.1], // 大同
        [115.0, 40.7], // 张家口
        [116.2, 40.4], // 居庸关
        [117.8, 40.5],
        [119.7, 40.0], // 山海关
        [122.2, 41.4], // 辽东镇
        [124.2, 40.2], // 鸭绿江虎山
      ],
    ],
  },
];

export function getActiveGreatWalls(year: number): GreatWallEra[] {
  return GREAT_WALL_ERAS.filter((era) => year >= era.fromYear && year <= era.toYear);
}
