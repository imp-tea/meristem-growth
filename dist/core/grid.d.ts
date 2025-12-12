export declare enum PixelType {
    Empty = 0,
    Stem = 1,
    Branch = 2,
    Leaf = 3,
    Flower = 4
}
export declare const PIXEL_COLORS: Record<PixelType, string>;
export declare const GRID_SIZE = 32;
export declare class Grid {
    readonly width: number;
    readonly height: number;
    private pixels;
    constructor(width?: number, height?: number);
    private createEmptyGrid;
    clear(): void;
    getPixel(x: number, y: number): PixelType;
    setPixel(x: number, y: number, type: PixelType): boolean;
    isInBounds(x: number, y: number): boolean;
    isEmpty(x: number, y: number): boolean;
    getNonEmptyPixels(): Set<string>;
    getPixelCount(): number;
    getBoundingBox(): {
        minX: number;
        maxX: number;
        minY: number;
        maxY: number;
        width: number;
        height: number;
    };
    isFullyConnected(): boolean;
    clone(): Grid;
    toBinaryArray(): boolean[][];
    fromBinaryArray(binary: boolean[][], defaultType?: PixelType): void;
    toConsoleString(): string;
}
//# sourceMappingURL=grid.d.ts.map