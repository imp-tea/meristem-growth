import { Grid } from '../core/grid.js';
import { Genome, SeededRandom } from '../core/genome.js';
import { FitnessEvaluator, FitnessWeights, DEFAULT_WEIGHTS } from './fitness.js';
import { Population, PopulationConfig, PopulationStats, Individual, DEFAULT_CONFIG } from './population.js';

export interface EvolutionConfig extends PopulationConfig {
  maxGenerations: number;
  targetFitness: number;
  fitnessWeights: FitnessWeights;
  stagnationLimit: number; // Stop if no improvement for N generations
}

export const DEFAULT_EVOLUTION_CONFIG: EvolutionConfig = {
  ...DEFAULT_CONFIG,
  maxGenerations: 100,
  targetFitness: 0.95,
  fitnessWeights: DEFAULT_WEIGHTS,
  stagnationLimit: 20,
};

export interface EvolutionResult {
  bestIndividual: Individual;
  generations: number;
  history: PopulationStats[];
  converged: boolean;
  reason: 'target_reached' | 'max_generations' | 'stagnation' | 'stopped';
}

export type EvolutionCallback = (stats: PopulationStats, best: Individual) => void;

export class Evolution {
  private target: Grid;
  private config: EvolutionConfig;
  private population: Population | null;
  private fitnessEvaluator: FitnessEvaluator;
  private history: PopulationStats[];
  private running: boolean;
  private seed: number;
  private callback: EvolutionCallback | null;
  private bestFitnessSeen: number;
  private generationsWithoutImprovement: number;

  constructor(target: Grid, config: Partial<EvolutionConfig> = {}, seed: number = Date.now()) {
    this.target = target;
    this.config = { ...DEFAULT_EVOLUTION_CONFIG, ...config };
    this.fitnessEvaluator = new FitnessEvaluator(target, this.config.fitnessWeights);
    this.population = null;
    this.history = [];
    this.running = false;
    this.seed = seed;
    this.callback = null;
    this.bestFitnessSeen = 0;
    this.generationsWithoutImprovement = 0;
  }

  // Set callback for progress updates
  setCallback(callback: EvolutionCallback): void {
    this.callback = callback;
  }

  // Initialize evolution
  initialize(): void {
    this.population = new Population(this.fitnessEvaluator, this.config, this.seed);
    this.population.initialize();
    this.history = [];
    this.bestFitnessSeen = 0;
    this.generationsWithoutImprovement = 0;
  }

  // Run a single generation
  step(): PopulationStats {
    if (!this.population) {
      this.initialize();
    }

    // Evaluate and evolve
    this.population!.evaluateAll();
    const stats = this.population!.getStats();
    this.history.push(stats);

    // Track stagnation
    if (stats.bestFitness > this.bestFitnessSeen + 0.001) {
      this.bestFitnessSeen = stats.bestFitness;
      this.generationsWithoutImprovement = 0;
    } else {
      this.generationsWithoutImprovement++;
    }

    // Call callback if set
    if (this.callback) {
      const best = this.population!.getBest();
      if (best) {
        this.callback(stats, best);
      }
    }

    // Evolve to next generation
    this.population!.evolve();

    return stats;
  }

  // Run evolution to completion
  run(): EvolutionResult {
    this.initialize();
    this.running = true;

    while (this.running) {
      const stats = this.step();

      // Check termination conditions
      if (stats.bestFitness >= this.config.targetFitness) {
        this.running = false;
        return this.createResult('target_reached');
      }

      if (stats.generation >= this.config.maxGenerations) {
        this.running = false;
        return this.createResult('max_generations');
      }

      if (this.generationsWithoutImprovement >= this.config.stagnationLimit) {
        this.running = false;
        return this.createResult('stagnation');
      }
    }

    return this.createResult('stopped');
  }

  // Run evolution asynchronously with progress updates
  async runAsync(delayMs: number = 0): Promise<EvolutionResult> {
    this.initialize();
    this.running = true;

    while (this.running) {
      const stats = this.step();

      // Allow UI updates
      if (delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }

      // Check termination conditions
      if (stats.bestFitness >= this.config.targetFitness) {
        this.running = false;
        return this.createResult('target_reached');
      }

      if (stats.generation >= this.config.maxGenerations) {
        this.running = false;
        return this.createResult('max_generations');
      }

      if (this.generationsWithoutImprovement >= this.config.stagnationLimit) {
        this.running = false;
        return this.createResult('stagnation');
      }
    }

    return this.createResult('stopped');
  }

  // Stop evolution
  stop(): void {
    this.running = false;
  }

  // Create result object
  private createResult(reason: EvolutionResult['reason']): EvolutionResult {
    const best = this.population!.getBest()!;
    return {
      bestIndividual: best,
      generations: this.population!.getGeneration(),
      history: this.history,
      converged: reason === 'target_reached',
      reason,
    };
  }

  // Get current population
  getPopulation(): Population | null {
    return this.population;
  }

  // Get history
  getHistory(): PopulationStats[] {
    return this.history;
  }

  // Get target
  getTarget(): Grid {
    return this.target;
  }

  // Check if running
  isRunning(): boolean {
    return this.running;
  }

  // Get configuration
  getConfig(): EvolutionConfig {
    return { ...this.config };
  }

  // Update configuration (only before running)
  setConfig(config: Partial<EvolutionConfig>): void {
    this.config = { ...this.config, ...config };
    if (config.fitnessWeights) {
      this.fitnessEvaluator.setWeights(config.fitnessWeights);
    }
  }

  // Import a genome into current population
  importGenome(genome: Genome): void {
    if (this.population) {
      this.population.importGenome(genome);
    }
  }

  // Get best individual so far
  getBest(): Individual | null {
    return this.population?.getBest() ?? null;
  }
}
