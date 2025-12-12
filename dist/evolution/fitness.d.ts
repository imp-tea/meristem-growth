import { Grid } from '../core/grid.js';
export interface FitnessWeights {
    pixelOverlap: number;
    heightSimilarity: number;
    widthSimilarity: number;
    densitySimilarity: number;
    connectivityBonus: number;
}
export declare const DEFAULT_WEIGHTS: FitnessWeights;
export interface FitnessResult {
    total: number;
    pixelOverlap: number;
    heightSimilarity: number;
    widthSimilarity: number;
    densitySimilarity: number;
    connectivityBonus: number;
    details: {
        intersection: number;
        union: number;
        plantHeight: number;
        targetHeight: number;
        plantWidth: number;
        targetWidth: number;
        plantPixels: number;
        targetPixels: number;
        isConnected: boolean;
    };
}
export declare class FitnessEvaluator {
    private target;
    private targetPixels;
    private targetBounds;
    private targetPixelCount;
    private weights;
    constructor(target: Grid, weights?: FitnessWeights);
    calculatePixelOverlap(plant: Grid): {
        score: number;
        intersection: number;
        union: number;
    };
    calculateHeightSimilarity(plant: Grid): {
        score: number;
        plantHeight: number;
        targetHeight: number;
    };
    calculateWidthSimilarity(plant: Grid): {
        score: number;
        plantWidth: number;
        targetWidth: number;
    };
    calculateDensitySimilarity(plant: Grid): {
        score: number;
        plantPixels: number;
        targetPixels: number;
    };
    calculateConnectivityBonus(plant: Grid): {
        score: number;
        isConnected: boolean;
    };
    evaluate(plant: Grid): FitnessResult;
    getTarget(): Grid;
    setWeights(weights: FitnessWeights): void;
    getWeights(): FitnessWeights;
}
//# sourceMappingURL=fitness.d.ts.map