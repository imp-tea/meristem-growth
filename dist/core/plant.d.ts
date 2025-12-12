import { Grid } from './grid.js';
import { Genome } from './genome.js';
import { Meristem } from './meristem.js';
export interface PlantGrowthResult {
    grid: Grid;
    ticksElapsed: number;
    totalMeristems: number;
    maxDepthReached: number;
}
export declare class Plant {
    private grid;
    private meristems;
    private genome;
    private rng;
    private tickCount;
    private totalMeristems;
    private maxDepthReached;
    readonly seedX: number;
    readonly seedY: number;
    constructor(genome: Genome, seed?: number);
    initialize(): void;
    tick(): boolean;
    private terminateMeristem;
    growToCompletion(maxTicks?: number): PlantGrowthResult;
    getGrid(): Grid;
    getActiveMeristemCount(): number;
    getMeristems(): Meristem[];
    getTickCount(): number;
    isGrowthComplete(): boolean;
    getGenome(): Genome;
}
//# sourceMappingURL=plant.d.ts.map