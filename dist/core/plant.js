import { Grid, PixelType, GRID_SIZE } from './grid.js';
import { SeededRandom } from './genome.js';
import { Meristem } from './meristem.js';
export class Plant {
    constructor(genome, seed = Date.now()) {
        this.grid = new Grid(GRID_SIZE, GRID_SIZE);
        this.meristems = [];
        this.genome = genome;
        this.rng = new SeededRandom(seed);
        this.tickCount = 0;
        this.totalMeristems = 0;
        this.maxDepthReached = 0;
        // Seed position at bottom-center
        this.seedX = Math.floor(GRID_SIZE / 2);
        this.seedY = GRID_SIZE - 1;
    }
    // Initialize the plant with a seed meristem
    initialize() {
        this.grid.clear();
        this.meristems = [];
        this.tickCount = 0;
        this.totalMeristems = 1;
        this.maxDepthReached = 0;
        // Create seed meristem
        const seedMeristem = Meristem.createSeed(this.seedX, this.seedY, this.genome.initialEnergy);
        this.meristems.push(seedMeristem);
        // Place initial stem pixel
        this.grid.setPixel(this.seedX, this.seedY, PixelType.Stem);
    }
    // Run a single growth tick
    tick() {
        // Get active meristems, sorted by energy (highest first for apical dominance)
        const activeMeristems = this.meristems
            .filter((m) => m.active)
            .sort((a, b) => b.energy - a.energy);
        if (activeMeristems.length === 0) {
            return false; // Growth complete
        }
        const newMeristems = [];
        for (const meristem of activeMeristems) {
            // Skip if deactivated during this tick
            if (!meristem.active)
                continue;
            // Update direction based on genome parameters
            meristem.updateDirection(this.genome.growthDirectionNoise, this.genome.phototropism, this.genome.randomWalk, this.genome.stemStraightness, this.rng);
            // Calculate new position
            const { newX, newY } = meristem.advance();
            // Check if we can grow to this position
            if (!this.grid.isInBounds(newX, newY)) {
                // Hit boundary - terminate
                this.terminateMeristem(meristem);
                continue;
            }
            if (!this.grid.isEmpty(newX, newY)) {
                // Position occupied - terminate
                this.terminateMeristem(meristem);
                continue;
            }
            // Move to new position
            meristem.moveTo(newX, newY);
            // Determine pixel type based on depth
            const pixelType = meristem.depth === 0 ? PixelType.Stem : PixelType.Branch;
            this.grid.setPixel(newX, newY, pixelType);
            // Consume energy
            meristem.consumeEnergy(1);
            meristem.incrementAge();
            // Track max depth
            this.maxDepthReached = Math.max(this.maxDepthReached, meristem.depth);
            // Check if energy depleted
            if (!meristem.active) {
                this.terminateMeristem(meristem);
                continue;
            }
            // Check branching condition
            const branchProb = this.genome.branchProbability *
                (1 - meristem.depth / this.genome.maxBranchDepth);
            if (meristem.depth < this.genome.maxBranchDepth && this.rng.next() < branchProb) {
                // Create branch
                const branchEnergy = meristem.energy * this.genome.energyPerBranch;
                const parentEnergy = meristem.energy * this.genome.apicalDominance;
                // Parent keeps apicalDominance fraction
                meristem.energy = parentEnergy;
                // Create child branch
                const branch = meristem.createBranch(this.genome.branchAngle, branchEnergy, this.rng, this.genome.branchAngleVariance);
                newMeristems.push(branch);
                this.totalMeristems++;
            }
        }
        // Add new meristems
        this.meristems.push(...newMeristems);
        this.tickCount++;
        // Check if any meristems are still active
        return this.meristems.some((m) => m.active);
    }
    // Terminate a meristem and optionally place leaf/flower
    terminateMeristem(meristem) {
        meristem.deactivate();
        // Check if we should place a leaf or flower
        const x = Math.round(meristem.x);
        const y = Math.round(meristem.y);
        // Only place on empty pixels adjacent to the current position
        const adjacentPositions = [
            [x - 1, y],
            [x + 1, y],
            [x, y - 1],
            [x, y + 1],
        ];
        // Try to find an empty adjacent position
        for (const [ax, ay] of adjacentPositions) {
            if (this.grid.isInBounds(ax, ay) && this.grid.isEmpty(ax, ay)) {
                // Flower only at low depth
                if (meristem.depth <= 1 && this.rng.next() < this.genome.flowerProbability) {
                    this.grid.setPixel(ax, ay, PixelType.Flower);
                    return;
                }
                // Otherwise try leaf
                if (this.rng.next() < this.genome.leafProbability) {
                    this.grid.setPixel(ax, ay, PixelType.Leaf);
                    return;
                }
                break; // Only try once
            }
        }
    }
    // Run growth to completion
    growToCompletion(maxTicks = 500) {
        this.initialize();
        while (this.tickCount < maxTicks) {
            const hasActive = this.tick();
            if (!hasActive)
                break;
        }
        return {
            grid: this.grid.clone(),
            ticksElapsed: this.tickCount,
            totalMeristems: this.totalMeristems,
            maxDepthReached: this.maxDepthReached,
        };
    }
    // Get current grid state
    getGrid() {
        return this.grid;
    }
    // Get active meristem count
    getActiveMeristemCount() {
        return this.meristems.filter((m) => m.active).length;
    }
    // Get all meristems (for visualization)
    getMeristems() {
        return this.meristems;
    }
    // Get tick count
    getTickCount() {
        return this.tickCount;
    }
    // Check if growth is complete
    isGrowthComplete() {
        return !this.meristems.some((m) => m.active);
    }
    // Get genome
    getGenome() {
        return this.genome;
    }
}
//# sourceMappingURL=plant.js.map