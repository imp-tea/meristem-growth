import { Genome } from '../core/genome.js';
import { PlantGrowthResult } from '../core/plant.js';
import { Grid } from '../core/grid.js';
import { FitnessEvaluator, FitnessResult } from './fitness.js';
export interface Individual {
    genome: Genome;
    fitness: FitnessResult | null;
    grid: Grid | null;
    growthResult: PlantGrowthResult | null;
}
export interface PopulationStats {
    generation: number;
    bestFitness: number;
    averageFitness: number;
    worstFitness: number;
    fitnessVariance: number;
}
export type CrossoverMethod = 'uniform' | 'single_point' | 'two_point';
export type SelectionMethod = 'tournament' | 'truncation' | 'roulette';
export interface PopulationConfig {
    populationSize: number;
    eliteCount: number;
    mutationRate: number;
    mutationStrength: number;
    crossoverMethod: CrossoverMethod;
    selectionMethod: SelectionMethod;
    tournamentSize: number;
    truncationRatio: number;
}
export declare const DEFAULT_CONFIG: PopulationConfig;
export declare class Population {
    private individuals;
    private config;
    private rng;
    private generation;
    private fitnessEvaluator;
    private growthSeed;
    constructor(fitnessEvaluator: FitnessEvaluator, config?: Partial<PopulationConfig>, seed?: number);
    initialize(): void;
    evaluateAll(): void;
    private evaluateIndividual;
    private hashGenome;
    private tournamentSelect;
    private truncationSelect;
    private rouletteSelect;
    private selectParent;
    private crossover;
    evolve(): void;
    getStats(): PopulationStats;
    getBest(): Individual | null;
    getTopN(n: number): Individual[];
    getIndividuals(): Individual[];
    getGeneration(): number;
    getConfig(): PopulationConfig;
    setConfig(config: Partial<PopulationConfig>): void;
    importGenome(genome: Genome): void;
}
//# sourceMappingURL=population.d.ts.map