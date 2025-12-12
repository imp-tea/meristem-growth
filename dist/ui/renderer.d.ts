import { Grid } from '../core/grid.js';
import { Meristem } from '../core/meristem.js';
export interface RendererConfig {
    pixelSize: number;
    showGrid: boolean;
    gridColor: string;
    backgroundColor: string;
    showMeristems: boolean;
    meristemColor: string;
    highlightOverlap: boolean;
    overlapColor: string;
}
export declare const DEFAULT_RENDERER_CONFIG: RendererConfig;
export declare class Renderer {
    private canvas;
    private ctx;
    private config;
    constructor(canvas: HTMLCanvasElement, config?: Partial<RendererConfig>);
    resize(): void;
    setConfig(config: Partial<RendererConfig>): void;
    clear(): void;
    drawGridLines(): void;
    drawPixel(x: number, y: number, color: string): void;
    renderGrid(grid: Grid): void;
    renderMeristems(meristems: Meristem[]): void;
    renderWithOverlap(plant: Grid, target: Grid): void;
    render(grid: Grid, meristems?: Meristem[], target?: Grid): void;
    toDataURL(): string;
    getPixelSize(): number;
    getCanvas(): HTMLCanvasElement;
}
export declare function createOffscreenRenderer(config?: Partial<RendererConfig>): Renderer;
export declare function renderToDataURL(grid: Grid, config?: Partial<RendererConfig>): string;
//# sourceMappingURL=renderer.d.ts.map