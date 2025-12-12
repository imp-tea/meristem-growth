export declare class SeededRandom {
    private seed;
    constructor(seed?: number);
    next(): number;
    range(min: number, max: number): number;
    int(min: number, max: number): number;
    gaussian(mean?: number, stdDev?: number): number;
    clone(): SeededRandom;
    getSeed(): number;
}
export interface GeneDefinition {
    name: string;
    min: number;
    max: number;
    description: string;
}
export declare const GENE_DEFINITIONS: GeneDefinition[];
export declare const GENOME_LENGTH: number;
export declare class Genome {
    private genes;
    constructor(genes?: number[]);
    static random(rng: SeededRandom): Genome;
    getRawGene(index: number): number;
    setRawGene(index: number, value: number): void;
    getGene(index: number): number;
    getGeneByName(name: string): number;
    get initialEnergy(): number;
    get growthDirectionNoise(): number;
    get branchProbability(): number;
    get branchAngle(): number;
    get branchAngleVariance(): number;
    get maxBranchDepth(): number;
    get apicalDominance(): number;
    get energyPerBranch(): number;
    get phototropism(): number;
    get randomWalk(): number;
    get stemStraightness(): number;
    get leafProbability(): number;
    get flowerProbability(): number;
    clone(): Genome;
    mutate(rng: SeededRandom, mutationRate?: number, mutationStrength?: number): Genome;
    static uniformCrossover(parentA: Genome, parentB: Genome, rng: SeededRandom): Genome;
    static singlePointCrossover(parentA: Genome, parentB: Genome, rng: SeededRandom): Genome;
    static twoPointCrossover(parentA: Genome, parentB: Genome, rng: SeededRandom): Genome;
    toJSON(): {
        genes: number[];
        version: number;
    };
    static fromJSON(json: {
        genes: number[];
        version?: number;
    }): Genome;
    toString(): string;
}
//# sourceMappingURL=genome.d.ts.map