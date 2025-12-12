import { Grid } from '../core/grid.js';
import { Genome } from '../core/genome.js';
import { FitnessWeights } from './fitness.js';
import { Population, PopulationConfig, PopulationStats, Individual } from './population.js';
export interface EvolutionConfig extends PopulationConfig {
    maxGenerations: number;
    targetFitness: number;
    fitnessWeights: FitnessWeights;
    stagnationLimit: number;
}
export declare const DEFAULT_EVOLUTION_CONFIG: EvolutionConfig;
export interface EvolutionResult {
    bestIndividual: Individual;
    generations: number;
    history: PopulationStats[];
    converged: boolean;
    reason: 'target_reached' | 'max_generations' | 'stagnation' | 'stopped';
}
export type EvolutionCallback = (stats: PopulationStats, best: Individual) => void;
export declare class Evolution {
    private target;
    private config;
    private population;
    private fitnessEvaluator;
    private history;
    private running;
    private seed;
    private callback;
    private bestFitnessSeen;
    private generationsWithoutImprovement;
    constructor(target: Grid, config?: Partial<EvolutionConfig>, seed?: number);
    setCallback(callback: EvolutionCallback): void;
    initialize(): void;
    step(): PopulationStats;
    run(): EvolutionResult;
    runAsync(delayMs?: number): Promise<EvolutionResult>;
    stop(): void;
    private createResult;
    getPopulation(): Population | null;
    getHistory(): PopulationStats[];
    getTarget(): Grid;
    isRunning(): boolean;
    getConfig(): EvolutionConfig;
    setConfig(config: Partial<EvolutionConfig>): void;
    importGenome(genome: Genome): void;
    getBest(): Individual | null;
}
//# sourceMappingURL=evolution.d.ts.map