declare module 'flubber' {
  export interface FlubberOptions {
    maxSegmentLength?: number;
    string?: boolean;
  }

  export function interpolate(
    fromShape: string | number[][],
    toShape: string | number[][],
    options?: FlubberOptions,
  ): (t: number) => string;

  export function combine(
    fromShapes: Array<string | number[][]>,
    toShape: string | number[][],
    options?: FlubberOptions & { single?: boolean },
  ): (t: number) => string;

  export function separate(
    fromShape: string | number[][],
    toShapes: Array<string | number[][]>,
    options?: FlubberOptions & { single?: boolean },
  ): (t: number) => string;
}

declare module 'world-atlas/land-50m.json' {
  const topology: any;
  export default topology;
}

declare module 'world-atlas/countries-50m.json' {
  const topology: any;
  export default topology;
}
