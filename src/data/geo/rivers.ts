export interface RiverPath {
  id: string;
  name: string;
  coords: Array<[number, number]>;
  strokeWidth?: number;
  labelCoords?: [number, number];
}

export interface LakeShape {
  id: string;
  name: string;
  ring: Array<[number, number]>;
  labelCoords?: [number, number];
}

export const MAJOR_RIVERS: RiverPath[] = [
  {
    id: 'yangtze',
    name: '长江',
    strokeWidth: 1.75,
    labelCoords: [113.5, 29.8],
    coords: [
      [91.2, 33.4],
      [94.5, 34.0],
      [97.4, 32.8],
      [99.0, 29.6],
      [100.0, 26.8],
      [102.6, 26.4],
      [104.6, 28.8],
      [106.5, 29.5],
      [108.4, 30.8],
      [111.3, 30.7],
      [112.9, 29.5],
      [114.3, 30.6],
      [116.0, 29.7],
      [117.5, 30.8],
      [118.8, 32.1],
      [120.2, 32.0],
      [121.8, 31.5],
    ],
  },
  {
    id: 'huai',
    name: '淮河',
    strokeWidth: 1.15,
    labelCoords: [116.8, 32.6],
    coords: [
      [113.4, 32.4],
      [115.2, 32.5],
      [117.0, 32.7],
      [118.6, 33.1],
      [119.8, 33.8],
    ],
  },
  {
    id: 'pearl',
    name: '珠江',
    strokeWidth: 1.35,
    labelCoords: [111.5, 23.5],
    coords: [
      [104.2, 24.8],
      [106.8, 24.3],
      [109.2, 23.6],
      [111.3, 23.5],
      [113.3, 23.1],
      [113.8, 22.3],
    ],
  },
  {
    id: 'heilongjiang',
    name: '黑龙江',
    strokeWidth: 1.5,
    labelCoords: [129.0, 48.8],
    coords: [
      [119.5, 50.2],
      [121.6, 53.3],
      [125.5, 53.1],
      [127.6, 50.2],
      [130.8, 48.0],
      [133.5, 48.2],
      [135.2, 48.5],
      [138.2, 51.0],
      [140.7, 53.0],
    ],
  },
  {
    id: 'songhua',
    name: '松花江',
    strokeWidth: 1.1,
    coords: [
      [126.5, 43.8],
      [125.0, 45.2],
      [126.6, 45.8],
      [130.3, 46.8],
      [132.5, 47.7],
    ],
  },
  {
    id: 'liaohe',
    name: '辽河',
    strokeWidth: 1.15,
    coords: [
      [118.2, 42.8],
      [121.8, 43.0],
      [123.6, 42.6],
      [122.9, 41.4],
      [122.2, 40.7],
    ],
  },
  {
    id: 'tarim',
    name: '塔里木河',
    strokeWidth: 1.1,
    labelCoords: [83.5, 40.9],
    coords: [
      [76.2, 38.6],
      [78.5, 39.8],
      [80.8, 40.7],
      [83.8, 41.1],
      [86.5, 41.0],
      [88.4, 40.3],
    ],
  },
  {
    id: 'yarlung',
    name: '雅鲁藏布江',
    strokeWidth: 1.25,
    coords: [
      [82.5, 30.2],
      [86.5, 29.4],
      [90.8, 29.3],
      [94.4, 29.6],
      [95.2, 28.5],
    ],
  },
  {
    id: 'weihe',
    name: '渭河',
    strokeWidth: 1.0,
    coords: [
      [104.2, 35.1],
      [107.1, 34.4],
      [108.9, 34.4],
      [110.3, 34.6],
    ],
  },
];

/** Yellow River upper & middle course (stable across eras) */
export const YELLOW_RIVER_UPPER_MIDDLE: Array<[number, number]> = [
  [96.0, 34.9],
  [99.5, 34.2],
  [101.2, 35.2],
  [103.8, 36.1],
  [106.2, 38.5],
  [106.9, 40.4],
  [109.8, 40.6],
  [111.2, 39.6],
  [110.6, 36.8],
  [110.3, 34.6],
  [112.5, 34.8],
  [113.7, 34.9],
];

/** Pre-1194 CE: Northern course through Hebei/Tianjin into Bohai Sea */
export const YELLOW_RIVER_LOWER_NORTH_ANCIENT: Array<[number, number]> = [
  [113.7, 34.9],
  [114.6, 35.7],
  [115.2, 36.8],
  [116.2, 37.9],
  [117.1, 38.7],
  [117.7, 39.0],
];

/** 1194–1855 CE: Southern course capturing Huai River into Yellow Sea */
export const YELLOW_RIVER_LOWER_SOUTH_HUAI: Array<[number, number]> = [
  [113.7, 34.9],
  [114.8, 34.8],
  [116.2, 34.4],
  [117.5, 34.2],
  [119.0, 33.8],
  [120.3, 34.1],
];

/** 1855–present: Modern Shandong course into Bohai Sea */
export const YELLOW_RIVER_LOWER_MODERN: Array<[number, number]> = [
  [113.7, 34.9],
  [114.9, 34.9],
  [115.8, 35.7],
  [116.9, 36.7],
  [118.2, 37.4],
  [119.2, 37.8],
];

/** Grand Canal: main Beijing-Hangzhou trunk + Sui/Tang Tongji Canal to Luoyang */
export const GRAND_CANAL_MAIN: Array<[number, number]> = [
  [120.2, 30.3], // 杭州
  [120.6, 31.3], // 苏州
  [119.4, 32.4], // 扬州
  [119.0, 33.6], // 淮安
  [117.2, 34.3], // 徐州
  [116.6, 35.4], // 济宁
  [116.0, 36.5], // 聊城
  [116.3, 37.4], // 德州
  [117.2, 39.1], // 天津
  [116.6, 39.9], // 通州/北京
];

export const GRAND_CANAL_SUI_LUOYANG_BRANCH: Array<[number, number]> = [
  [119.0, 33.6], // 淮安
  [117.4, 33.2], // 宿州
  [115.6, 34.4], // 商丘
  [114.3, 34.8], // 开封
  [112.5, 34.7], // 洛阳
];

export const MAJOR_LAKES: LakeShape[] = [
  {
    id: 'qinghai-lake',
    name: '青海湖',
    labelCoords: [100.2, 36.9],
    ring: [
      [99.6, 37.1],
      [100.4, 37.2],
      [100.8, 36.9],
      [100.5, 36.6],
      [99.8, 36.7],
      [99.6, 37.1],
    ],
  },
  {
    id: 'dongting-lake',
    name: '洞庭湖',
    ring: [
      [112.2, 29.2],
      [113.0, 29.3],
      [113.1, 28.9],
      [112.4, 28.8],
      [112.2, 29.2],
    ],
  },
  {
    id: 'poyang-lake',
    name: '鄱阳湖',
    ring: [
      [116.0, 29.6],
      [116.5, 29.5],
      [116.6, 28.9],
      [116.1, 28.8],
      [116.0, 29.6],
    ],
  },
  {
    id: 'taihu-lake',
    name: '太湖',
    ring: [
      [119.9, 31.4],
      [120.4, 31.4],
      [120.4, 31.0],
      [120.0, 31.0],
      [119.9, 31.4],
    ],
  },
  {
    id: 'baikal-lake',
    name: '贝加尔湖（北海）',
    labelCoords: [107.6, 53.5],
    ring: [
      [103.8, 51.8],
      [105.6, 52.8],
      [108.2, 54.4],
      [109.8, 55.7],
      [110.2, 55.2],
      [108.9, 53.5],
      [106.8, 52.3],
      [104.5, 51.5],
      [103.8, 51.8],
    ],
  },
  {
    id: 'balkhash-lake',
    name: '巴尔喀什湖',
    labelCoords: [76.5, 46.2],
    ring: [
      [73.5, 45.4],
      [75.4, 46.2],
      [78.6, 46.7],
      [79.2, 46.3],
      [76.2, 45.7],
      [73.8, 45.1],
      [73.5, 45.4],
    ],
  },
];

export type YellowRiverCourse = 'north-ancient' | 'south-huai' | 'modern';

export function getYellowRiverCourse(year: number): {
  course: YellowRiverCourse;
  label: string;
  lowerCoords: Array<[number, number]>;
} {
  if (year < 1194) {
    return {
      course: 'north-ancient',
      label: '黄河故道（北流入渤海）',
      lowerCoords: YELLOW_RIVER_LOWER_NORTH_ANCIENT,
    };
  }
  if (year < 1855) {
    return {
      course: 'south-huai',
      label: '黄河夺淮（南流入黄海）',
      lowerCoords: YELLOW_RIVER_LOWER_SOUTH_HUAI,
    };
  }
  return {
    course: 'modern',
    label: '黄河今道（山东入渤海）',
    lowerCoords: YELLOW_RIVER_LOWER_MODERN,
  };
}
