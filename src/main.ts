import { Grid } from './core/grid.js';
import { Genome } from './core/genome.js';
import { Evolution, EvolutionConfig } from './evolution/evolution.js';
import { PopulationStats, Individual } from './evolution/population.js';
import { getPreset, PresetName } from './targets/presets.js';
import { Renderer } from './ui/renderer.js';
import { UIController, createUIElements, UIElements, EvolutionParams } from './ui/controls.js';

class MeristemApp {
  private evolution: Evolution | null = null;
  private plantRenderer: Renderer;
  private targetRenderer: Renderer;
  private uiController: UIController;
  private elements: UIElements;
  private currentTarget: Grid;
  private delayMs: number = 100;
  private isRunning: boolean = false;
  private evolutionParams: EvolutionParams;
  private bestFitnessSeen: number = 0;
  private generationsWithoutImprovement: number = 0;

  constructor(container: HTMLElement) {
    // Create UI elements
    this.elements = createUIElements(container);

    // Initialize renderers
    this.plantRenderer = new Renderer(this.elements.plantCanvas, { pixelSize: 12 });
    this.targetRenderer = new Renderer(this.elements.targetCanvas, { pixelSize: 12 });

    // Initialize with default target
    this.currentTarget = getPreset('tall_tree');

    // Setup UI controller
    this.uiController = new UIController(this.elements, {
      onStart: () => this.start(),
      onStop: () => this.stop(),
      onReset: () => this.reset(),
      onStep: () => this.step(),
      onPresetChange: (preset) => this.setPreset(preset),
      onSpeedChange: (delay) => (this.delayMs = delay),
      onExport: () => this.exportGenome(),
      onImport: (json) => this.importGenome(json),
      onParamsChange: (params) => this.onParamsChange(params),
    });

    // Get initial params from UI
    this.evolutionParams = this.uiController.getEvolutionParams();

    // Initial render
    this.reset();
  }

  private onParamsChange(params: EvolutionParams): void {
    this.evolutionParams = params;
    // Note: params changes only take effect on next reset
  }

  private setPreset(preset: PresetName): void {
    this.currentTarget = getPreset(preset);
    this.targetRenderer.render(this.currentTarget);
    this.reset();
  }

  private reset(): void {
    this.stop();

    // Get current params from UI
    this.evolutionParams = this.uiController.getEvolutionParams();

    // Reset stagnation tracking
    this.bestFitnessSeen = 0;
    this.generationsWithoutImprovement = 0;

    // Create new evolution with UI parameters
    const config: Partial<EvolutionConfig> = {
      populationSize: this.evolutionParams.populationSize,
      eliteCount: this.evolutionParams.eliteCount,
      mutationRate: this.evolutionParams.mutationRate,
      mutationStrength: this.evolutionParams.mutationStrength,
      maxGenerations: this.evolutionParams.runUntilFitness ? Infinity : this.evolutionParams.maxGenerations,
      targetFitness: this.evolutionParams.targetFitness,
      stagnationLimit: this.evolutionParams.stagnationLimit > 0 ? this.evolutionParams.stagnationLimit : Infinity,
    };

    this.evolution = new Evolution(this.currentTarget, config, Date.now());
    this.evolution.setCallback((stats, best) => this.onGenerationComplete(stats, best));
    this.evolution.initialize();

    // Render initial state
    this.targetRenderer.render(this.currentTarget);
    this.plantRenderer.clear();

    // Update stats
    this.uiController.updateStats(
      {
        generation: 0,
        bestFitness: 0,
        averageFitness: 0,
        worstFitness: 0,
        fitnessVariance: 0,
      },
      this.evolutionParams.maxGenerations
    );
  }

  private async start(): Promise<void> {
    if (!this.evolution || this.isRunning) return;

    this.isRunning = true;
    this.uiController.setRunning(true);

    // Run evolution loop
    while (this.isRunning) {
      const stats = this.evolution.step();
      const best = this.evolution.getBest();

      if (best) {
        this.onGenerationComplete(stats, best);
      }

      // Track stagnation
      if (stats.bestFitness > this.bestFitnessSeen + 0.001) {
        this.bestFitnessSeen = stats.bestFitness;
        this.generationsWithoutImprovement = 0;
      } else {
        this.generationsWithoutImprovement++;
      }

      // Check termination conditions

      // 1. Target fitness reached
      if (stats.bestFitness >= this.evolutionParams.targetFitness) {
        console.log(`Target fitness ${this.evolutionParams.targetFitness} reached at generation ${stats.generation}!`);
        this.stop();
        break;
      }

      // 2. Max generations reached (only if not in "run until fitness" mode)
      if (!this.evolutionParams.runUntilFitness && stats.generation >= this.evolutionParams.maxGenerations) {
        console.log(`Max generations (${this.evolutionParams.maxGenerations}) reached`);
        this.stop();
        break;
      }

      // 3. Stagnation limit reached (if enabled)
      if (
        this.evolutionParams.stagnationLimit > 0 &&
        this.generationsWithoutImprovement >= this.evolutionParams.stagnationLimit
      ) {
        console.log(
          `Stagnation limit reached: no improvement for ${this.evolutionParams.stagnationLimit} generations`
        );
        this.stop();
        break;
      }

      // Delay between generations
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }
  }

  private stop(): void {
    this.isRunning = false;
    this.uiController.setRunning(false);
  }

  private step(): void {
    if (!this.evolution || this.isRunning) return;

    const stats = this.evolution.step();
    const best = this.evolution.getBest();

    if (best) {
      this.onGenerationComplete(stats, best);
    }

    // Track stagnation for manual stepping too
    if (stats.bestFitness > this.bestFitnessSeen + 0.001) {
      this.bestFitnessSeen = stats.bestFitness;
      this.generationsWithoutImprovement = 0;
    } else {
      this.generationsWithoutImprovement++;
    }
  }

  private onGenerationComplete(stats: PopulationStats, best: Individual): void {
    // Update stats display with max generations
    this.uiController.updateStats(stats, this.evolutionParams.maxGenerations);

    // Render best plant
    if (best.grid) {
      this.plantRenderer.render(best.grid, undefined, this.currentTarget);
    }

    // Update genome display
    this.uiController.updateGenomeDisplay(best.genome);
  }

  private exportGenome(): void {
    const best = this.evolution?.getBest();
    if (!best) {
      alert('No genome to export');
      return;
    }

    const json = JSON.stringify(best.genome.toJSON(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `genome-gen${this.evolution?.getPopulation()?.getGeneration() ?? 0}.json`;
    a.click();

    URL.revokeObjectURL(url);
  }

  private importGenome(json: string): void {
    try {
      const data = JSON.parse(json);
      const genome = Genome.fromJSON(data);

      if (this.evolution) {
        this.evolution.importGenome(genome);
        console.log('Genome imported successfully');
      }
    } catch (e) {
      alert('Failed to import genome: ' + (e as Error).message);
    }
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('app');
  if (container) {
    new MeristemApp(container);
  }
});

// Export for module usage
export { MeristemApp };
