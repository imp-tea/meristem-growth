// Seeded random number generator for reproducibility
export class SeededRandom {
    constructor(seed = Date.now()) {
        this.seed = seed;
    }
    // Mulberry32 PRNG
    next() {
        let t = (this.seed += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    // Random float in range [min, max]
    range(min, max) {
        return min + this.next() * (max - min);
    }
    // Random integer in range [min, max] inclusive
    int(min, max) {
        return Math.floor(this.range(min, max + 1));
    }
    // Gaussian distribution using Box-Muller transform
    gaussian(mean = 0, stdDev = 1) {
        const u1 = this.next();
        const u2 = this.next();
        const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
        return z0 * stdDev + mean;
    }
    // Clone with current seed state
    clone() {
        const cloned = new SeededRandom(0);
        cloned.seed = this.seed;
        return cloned;
    }
    getSeed() {
        return this.seed;
    }
}
export const GENE_DEFINITIONS = [
    { name: 'initial_energy', min: 10, max: 50, description: 'Starting energy for seed meristem' },
    { name: 'growth_direction_noise', min: 0, max: 0.5, description: 'Randomness in growth direction (radians)' },
    { name: 'branch_probability', min: 0, max: 0.4, description: 'Chance to branch per tick' },
    { name: 'branch_angle', min: 15, max: 75, description: 'Angle offset for new branches (degrees)' },
    { name: 'branch_angle_variance', min: 0, max: 20, description: 'Randomness in branch angle (degrees)' },
    { name: 'max_branch_depth', min: 1, max: 5, description: 'Maximum branching recursion' },
    { name: 'apical_dominance', min: 0.3, max: 0.9, description: 'Energy ratio kept by parent vs child on branch' },
    { name: 'energy_per_branch', min: 0.3, max: 0.8, description: 'Fraction of energy passed to branches' },
    { name: 'phototropism', min: -0.3, max: 0.3, description: 'Upward bias (negative = downward)' },
    { name: 'random_walk', min: 0, max: 0.2, description: 'Per-tick direction drift' },
    { name: 'stem_straightness', min: 0.5, max: 1.0, description: 'How much to maintain direction' },
    { name: 'leaf_probability', min: 0, max: 0.8, description: 'Chance to place leaf on termination' },
    { name: 'flower_probability', min: 0, max: 0.3, description: 'Chance for flower (only at low depth)' },
];
export const GENOME_LENGTH = GENE_DEFINITIONS.length;
// Genome class - all values stored as normalized [0,1]
export class Genome {
    constructor(genes) {
        if (genes) {
            this.genes = genes.slice();
        }
        else {
            this.genes = new Array(GENOME_LENGTH).fill(0.5);
        }
    }
    // Create a random genome
    static random(rng) {
        const genes = new Array(GENOME_LENGTH);
        for (let i = 0; i < GENOME_LENGTH; i++) {
            genes[i] = rng.next();
        }
        return new Genome(genes);
    }
    // Get raw normalized gene value
    getRawGene(index) {
        return this.genes[index];
    }
    // Set raw normalized gene value
    setRawGene(index, value) {
        this.genes[index] = Math.max(0, Math.min(1, value));
    }
    // Get gene value mapped to its actual range
    getGene(index) {
        const def = GENE_DEFINITIONS[index];
        return def.min + this.genes[index] * (def.max - def.min);
    }
    // Get gene by name
    getGeneByName(name) {
        const index = GENE_DEFINITIONS.findIndex((d) => d.name === name);
        if (index === -1)
            throw new Error(`Unknown gene: ${name}`);
        return this.getGene(index);
    }
    // Convenience getters for all genes
    get initialEnergy() {
        return this.getGeneByName('initial_energy');
    }
    get growthDirectionNoise() {
        return this.getGeneByName('growth_direction_noise');
    }
    get branchProbability() {
        return this.getGeneByName('branch_probability');
    }
    get branchAngle() {
        return (this.getGeneByName('branch_angle') * Math.PI) / 180;
    } // Convert to radians
    get branchAngleVariance() {
        return (this.getGeneByName('branch_angle_variance') * Math.PI) / 180;
    }
    get maxBranchDepth() {
        return Math.floor(this.getGeneByName('max_branch_depth'));
    }
    get apicalDominance() {
        return this.getGeneByName('apical_dominance');
    }
    get energyPerBranch() {
        return this.getGeneByName('energy_per_branch');
    }
    get phototropism() {
        return this.getGeneByName('phototropism');
    }
    get randomWalk() {
        return this.getGeneByName('random_walk');
    }
    get stemStraightness() {
        return this.getGeneByName('stem_straightness');
    }
    get leafProbability() {
        return this.getGeneByName('leaf_probability');
    }
    get flowerProbability() {
        return this.getGeneByName('flower_probability');
    }
    // Clone this genome
    clone() {
        return new Genome(this.genes);
    }
    // Mutate this genome in place
    mutate(rng, mutationRate = 0.1, mutationStrength = 0.1) {
        const mutated = this.clone();
        for (let i = 0; i < GENOME_LENGTH; i++) {
            if (rng.next() < mutationRate) {
                const delta = rng.gaussian(0, mutationStrength);
                mutated.genes[i] = Math.max(0, Math.min(1, mutated.genes[i] + delta));
            }
        }
        return mutated;
    }
    // Uniform crossover: each gene randomly from parent A or B
    static uniformCrossover(parentA, parentB, rng) {
        const childGenes = new Array(GENOME_LENGTH);
        for (let i = 0; i < GENOME_LENGTH; i++) {
            childGenes[i] = rng.next() < 0.5 ? parentA.genes[i] : parentB.genes[i];
        }
        return new Genome(childGenes);
    }
    // Single-point crossover: split genome at random index
    static singlePointCrossover(parentA, parentB, rng) {
        const crossoverPoint = rng.int(1, GENOME_LENGTH - 1);
        const childGenes = new Array(GENOME_LENGTH);
        for (let i = 0; i < GENOME_LENGTH; i++) {
            childGenes[i] = i < crossoverPoint ? parentA.genes[i] : parentB.genes[i];
        }
        return new Genome(childGenes);
    }
    // Two-point crossover
    static twoPointCrossover(parentA, parentB, rng) {
        let point1 = rng.int(0, GENOME_LENGTH - 2);
        let point2 = rng.int(point1 + 1, GENOME_LENGTH - 1);
        const childGenes = new Array(GENOME_LENGTH);
        for (let i = 0; i < GENOME_LENGTH; i++) {
            childGenes[i] = i >= point1 && i < point2 ? parentB.genes[i] : parentA.genes[i];
        }
        return new Genome(childGenes);
    }
    // Export to JSON
    toJSON() {
        return {
            genes: this.genes.slice(),
            version: 1,
        };
    }
    // Import from JSON
    static fromJSON(json) {
        if (!json.genes || !Array.isArray(json.genes)) {
            throw new Error('Invalid genome JSON');
        }
        return new Genome(json.genes);
    }
    // Convert to string for debugging
    toString() {
        const parts = GENE_DEFINITIONS.map((def, i) => {
            const value = this.getGene(i);
            return `${def.name}: ${value.toFixed(2)}`;
        });
        return parts.join(', ');
    }
}
//# sourceMappingURL=genome.js.map