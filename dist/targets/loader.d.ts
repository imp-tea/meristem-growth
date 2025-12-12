import { Grid, PixelType } from '../core/grid.js';
export declare function loadFromBinaryArray(data: (0 | 1)[][]): Grid;
export declare function loadFromString(str: string): Grid;
export declare function loadFromImageData(imageData: ImageData, threshold?: number): Grid;
export declare function createCustomTarget(drawFn: (grid: Grid, setPixel: (x: number, y: number, type?: PixelType) => void) => void): Grid;
export declare function targetToJSON(grid: Grid): {
    width: number;
    height: number;
    pixels: number[][];
};
export declare function targetFromJSON(json: {
    width: number;
    height: number;
    pixels: number[][];
}): Grid;
//# sourceMappingURL=loader.d.ts.map