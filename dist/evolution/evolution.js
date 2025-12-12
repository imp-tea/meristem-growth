import { FitnessEvaluator, DEFAULT_WEIGHTS } from './fitness.js';
import { Population, DEFAULT_CONFIG } from './population.js';
export const DEFAULT_EVOLUTION_CONFIG = {
    ...DEFAULT_CONFIG,
    maxGenerations: 100,
    targetFitness: 0.95,
    fitnessWeights: DEFAULT_WEIGHTS,
    stagnationLimit: 20,
};
export class Evolution {
    constructor(target, config = {}, seed = Date.now()) {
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
    setCallback(callback) {
        this.callback = callback;
    }
    // Initialize evolution
    initialize() {
        this.population = new Population(this.fitnessEvaluator, this.config, this.seed);
        this.population.initialize();
        this.history = [];
        this.bestFitnessSeen = 0;
        this.generationsWithoutImprovement = 0;
    }
    // Run a single generation
    step() {
        if (!this.population) {
            this.initialize();
        }
        // Evaluate and evolve
        this.population.evaluateAll();
        const stats = this.population.getStats();
        this.history.push(stats);
        // Track stagnation
        if (stats.bestFitness > this.bestFitnessSeen + 0.001) {
            this.bestFitnessSeen = stats.bestFitness;
            this.generationsWithoutImprovement = 0;
        }
        else {
            this.generationsWithoutImprovement++;
        }
        // Call callback if set
        if (this.callback) {
            const best = this.population.getBest();
            if (best) {
                this.callback(stats, best);
            }
        }
        // Evolve to next generation
        this.population.evolve();
        return stats;
    }
    // Run evolution to completion
    run() {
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
    async runAsync(delayMs = 0) {
        this.initialize();
        this.running = true;
        while (this.running) {
            const stats = this.step();
            // Allow UI updates
            if (delayMs > 0) {
                await new Promise((resolve) => setTimeout(resolve, delayMs));
            }
            else {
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
    stop() {
        this.running = false;
    }
    // Create result object
    createResult(reason) {
        const best = this.population.getBest();
        return {
            bestIndividual: best,
            generations: this.population.getGeneration(),
            history: this.history,
            converged: reason === 'target_reached',
            reason,
        };
    }
    // Get current population
    getPopulation() {
        return this.population;
    }
    // Get history
    getHistory() {
        return this.history;
    }
    // Get target
    getTarget() {
        return this.target;
    }
    // Check if running
    isRunning() {
        return this.running;
    }
    // Get configuration
    getConfig() {
        return { ...this.config };
    }
    // Update configuration (only before running)
    setConfig(config) {
        this.config = { ...this.config, ...config };
        if (config.fitnessWeights) {
            this.fitnessEvaluator.setWeights(config.fitnessWeights);
        }
    }
    // Import a genome into current population
    importGenome(genome) {
        if (this.population) {
            this.population.importGenome(genome);
        }
    }
    // Get best individual so far
    getBest() {
        return this.population?.getBest() ?? null;
    }
}
//# sourceMappingURL=evolution.js.map