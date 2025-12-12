import { GRID_SIZE } from '../core/grid.js';
export const DEFAULT_WEIGHTS = {
    pixelOverlap: 0.5,
    heightSimilarity: 0.15,
    widthSimilarity: 0.15,
    densitySimilarity: 0.1,
    connectivityBonus: 0.1,
};
export class FitnessEvaluator {
    constructor(target, weights = DEFAULT_WEIGHTS) {
        this.target = target;
        this.targetPixels = target.getNonEmptyPixels();
        this.targetBounds = target.getBoundingBox();
        this.targetPixelCount = this.targetPixels.size;
        this.weights = weights;
    }
    // Calculate IoU (Intersection over Union) score
    calculatePixelOverlap(plant) {
        const plantPixels = plant.getNonEmptyPixels();
        if (plantPixels.size === 0 && this.targetPixelCount === 0) {
            return { score: 1, intersection: 0, union: 0 };
        }
        if (plantPixels.size === 0 || this.targetPixelCount === 0) {
            return { score: 0, intersection: 0, union: Math.max(plantPixels.size, this.targetPixelCount) };
        }
        // Calculate intersection
        let intersection = 0;
        for (const pixel of plantPixels) {
            if (this.targetPixels.has(pixel)) {
                intersection++;
            }
        }
        // Calculate union
        const union = plantPixels.size + this.targetPixelCount - intersection;
        return {
            score: union > 0 ? intersection / union : 0,
            intersection,
            union,
        };
    }
    // Calculate height similarity
    calculateHeightSimilarity(plant) {
        const plantBounds = plant.getBoundingBox();
        const plantHeight = plantBounds.height;
        const targetHeight = this.targetBounds.height;
        const score = 1 - Math.abs(plantHeight - targetHeight) / GRID_SIZE;
        return { score: Math.max(0, score), plantHeight, targetHeight };
    }
    // Calculate width similarity
    calculateWidthSimilarity(plant) {
        const plantBounds = plant.getBoundingBox();
        const plantWidth = plantBounds.width;
        const targetWidth = this.targetBounds.width;
        const score = 1 - Math.abs(plantWidth - targetWidth) / GRID_SIZE;
        return { score: Math.max(0, score), plantWidth, targetWidth };
    }
    // Calculate density similarity
    calculateDensitySimilarity(plant) {
        const plantPixels = plant.getPixelCount();
        const targetPixels = this.targetPixelCount;
        const score = 1 - Math.abs(plantPixels - targetPixels) / (GRID_SIZE * GRID_SIZE);
        return { score: Math.max(0, score), plantPixels, targetPixels };
    }
    // Calculate connectivity bonus
    calculateConnectivityBonus(plant) {
        const isConnected = plant.isFullyConnected();
        return { score: isConnected ? 1.0 : 0.5, isConnected };
    }
    // Evaluate fitness of a plant
    evaluate(plant) {
        const overlap = this.calculatePixelOverlap(plant);
        const height = this.calculateHeightSimilarity(plant);
        const width = this.calculateWidthSimilarity(plant);
        const density = this.calculateDensitySimilarity(plant);
        const connectivity = this.calculateConnectivityBonus(plant);
        const total = this.weights.pixelOverlap * overlap.score +
            this.weights.heightSimilarity * height.score +
            this.weights.widthSimilarity * width.score +
            this.weights.densitySimilarity * density.score +
            this.weights.connectivityBonus * connectivity.score;
        return {
            total,
            pixelOverlap: overlap.score,
            heightSimilarity: height.score,
            widthSimilarity: width.score,
            densitySimilarity: density.score,
            connectivityBonus: connectivity.score,
            details: {
                intersection: overlap.intersection,
                union: overlap.union,
                plantHeight: height.plantHeight,
                targetHeight: height.targetHeight,
                plantWidth: width.plantWidth,
                targetWidth: width.targetWidth,
                plantPixels: density.plantPixels,
                targetPixels: density.targetPixels,
                isConnected: connectivity.isConnected,
            },
        };
    }
    // Get target grid
    getTarget() {
        return this.target;
    }
    // Update weights
    setWeights(weights) {
        this.weights = weights;
    }
    // Get current weights
    getWeights() {
        return { ...this.weights };
    }
}
//# sourceMappingURL=fitness.js.map