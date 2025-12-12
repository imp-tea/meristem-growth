import { Genome, SeededRandom } from '../core/genome.js';
import { Plant, PlantGrowthResult } from '../core/plant.js';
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

export const DEFAULT_CONFIG: PopulationConfig = {
  populationSize: 50,
  eliteCount: 2,
  mutationRate: 0.15,
  mutationStrength: 0.1,
  crossoverMethod: 'uniform',
  selectionMethod: 'tournament',
  tournamentSize: 3,
  truncationRatio: 0.3,
};

export class Population {
  private individuals: Individual[];
  private config: PopulationConfig;
  private rng: SeededRandom;
  private generation: number;
  private fitnessEvaluator: FitnessEvaluator;
  private growthSeed: number;

  constructor(
    fitnessEvaluator: FitnessEvaluator,
    config: Partial<PopulationConfig> = {},
    seed: number = Date.now()
  ) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.rng = new SeededRandom(seed);
    this.generation = 0;
    this.fitnessEvaluator = fitnessEvaluator;
    this.individuals = [];
    this.growthSeed = seed;
  }

  // Initialize population with random genomes
  initialize(): void {
    this.individuals = [];
    this.generation = 0;

    for (let i = 0; i < this.config.populationSize; i++) {
      const genome = Genome.random(this.rng);
      this.individuals.push({
        genome,
        fitness: null,
        grid: null,
        growthResult: null,
      });
    }
  }

  // Evaluate fitness of all individuals
  evaluateAll(): void {
    for (const individual of this.individuals) {
      if (individual.fitness === null) {
        this.evaluateIndividual(individual);
      }
    }

    // Sort by fitness (highest first)
    this.individuals.sort((a, b) => (b.fitness?.total ?? 0) - (a.fitness?.total ?? 0));
  }

  // Evaluate a single individual
  private evaluateIndividual(individual: Individual): void {
    // Use a deterministic seed based on genome for reproducibility
    const plantSeed = this.growthSeed + this.hashGenome(individual.genome);
    const plant = new Plant(individual.genome, plantSeed);
    const result = plant.growToCompletion();

    individual.growthResult = result;
    individual.grid = result.grid;
    individual.fitness = this.fitnessEvaluator.evaluate(result.grid);
  }

  // Simple hash for genome to create deterministic seeds
  private hashGenome(genome: Genome): number {
    let hash = 0;
    for (let i = 0; i < 13; i++) {
      hash = ((hash << 5) - hash + Math.floor(genome.getRawGene(i) * 1000)) | 0;
    }
    return Math.abs(hash);
  }

  // Tournament selection
  private tournamentSelect(): Individual {
    let best: Individual | null = null;

    for (let i = 0; i < this.config.tournamentSize; i++) {
      const idx = this.rng.int(0, this.individuals.length - 1);
      const candidate = this.individuals[idx];

      if (best === null || (candidate.fitness?.total ?? 0) > (best.fitness?.total ?? 0)) {
        best = candidate;
      }
    }

    return best!;
  }

  // Truncation selection (select from top N%)
  private truncationSelect(): Individual {
    const cutoff = Math.floor(this.individuals.length * this.config.truncationRatio);
    const idx = this.rng.int(0, Math.max(0, cutoff - 1));
    return this.individuals[idx];
  }

  // Roulette wheel selection
  private rouletteSelect(): Individual {
    const totalFitness = this.individuals.reduce((sum, ind) => sum + (ind.fitness?.total ?? 0), 0);

    if (totalFitness === 0) {
      return this.individuals[this.rng.int(0, this.individuals.length - 1)];
    }

    let spin = this.rng.next() * totalFitness;

    for (const individual of this.individuals) {
      spin -= individual.fitness?.total ?? 0;
      if (spin <= 0) {
        return individual;
      }
    }

    return this.individuals[this.individuals.length - 1];
  }

  // Select a parent based on configured method
  private selectParent(): Individual {
    switch (this.config.selectionMethod) {
      case 'tournament':
        return this.tournamentSelect();
      case 'truncation':
        return this.truncationSelect();
      case 'roulette':
        return this.rouletteSelect();
      default:
        return this.tournamentSelect();
    }
  }

  // Create offspring from two parents
  private crossover(parentA: Genome, parentB: Genome): Genome {
    switch (this.config.crossoverMethod) {
      case 'uniform':
        return Genome.uniformCrossover(parentA, parentB, this.rng);
      case 'single_point':
        return Genome.singlePointCrossover(parentA, parentB, this.rng);
      case 'two_point':
        return Genome.twoPointCrossover(parentA, parentB, this.rng);
      default:
        return Genome.uniformCrossover(parentA, parentB, this.rng);
    }
  }

  // Evolve to next generation
  evolve(): void {
    // Ensure all individuals are evaluated
    this.evaluateAll();

    const newIndividuals: Individual[] = [];

    // Elitism: keep top N individuals unchanged
    for (let i = 0; i < this.config.eliteCount && i < this.individuals.length; i++) {
      newIndividuals.push({
        genome: this.individuals[i].genome.clone(),
        fitness: null, // Will re-evaluate to ensure consistency
        grid: null,
        growthResult: null,
      });
    }

    // Fill rest of population with offspring
    while (newIndividuals.length < this.config.populationSize) {
      const parentA = this.selectParent();
      const parentB = this.selectParent();

      // Crossover
      let childGenome = this.crossover(parentA.genome, parentB.genome);

      // Mutation
      childGenome = childGenome.mutate(
        this.rng,
        this.config.mutationRate,
        this.config.mutationStrength
      );

      newIndividuals.push({
        genome: childGenome,
        fitness: null,
        grid: null,
        growthResult: null,
      });
    }

    this.individuals = newIndividuals;
    this.generation++;
  }

  // Get population statistics
  getStats(): PopulationStats {
    const fitnesses = this.individuals
      .filter((ind) => ind.fitness !== null)
      .map((ind) => ind.fitness!.total);

    if (fitnesses.length === 0) {
      return {
        generation: this.generation,
        bestFitness: 0,
        averageFitness: 0,
        worstFitness: 0,
        fitnessVariance: 0,
      };
    }

    const bestFitness = Math.max(...fitnesses);
    const worstFitness = Math.min(...fitnesses);
    const averageFitness = fitnesses.reduce((a, b) => a + b, 0) / fitnesses.length;

    const variance =
      fitnesses.reduce((sum, f) => sum + Math.pow(f - averageFitness, 2), 0) / fitnesses.length;

    return {
      generation: this.generation,
      bestFitness,
      averageFitness,
      worstFitness,
      fitnessVariance: variance,
    };
  }

  // Get best individual
  getBest(): Individual | null {
    this.evaluateAll();
    return this.individuals[0] || null;
  }

  // Get top N individuals
  getTopN(n: number): Individual[] {
    this.evaluateAll();
    return this.individuals.slice(0, n);
  }

  // Get all individuals
  getIndividuals(): Individual[] {
    return this.individuals;
  }

  // Get current generation
  getGeneration(): number {
    return this.generation;
  }

  // Get configuration
  getConfig(): PopulationConfig {
    return { ...this.config };
  }

  // Update configuration
  setConfig(config: Partial<PopulationConfig>): void {
    this.config = { ...this.config, ...config };
  }

  // Import an individual into the population
  importGenome(genome: Genome): void {
    if (this.individuals.length >= this.config.populationSize) {
      // Replace worst individual
      this.evaluateAll();
      this.individuals.pop();
    }

    this.individuals.push({
      genome: genome.clone(),
      fitness: null,
      grid: null,
      growthResult: null,
    });
  }
}
