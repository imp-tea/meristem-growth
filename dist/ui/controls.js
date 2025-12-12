import { GENE_DEFINITIONS } from '../core/genome.js';
import { getAllPresetNames, getPresetDescription } from '../targets/presets.js';
export class UIController {
    constructor(elements, callbacks = {}) {
        this.elements = elements;
        this.callbacks = callbacks;
        this.setupEventListeners();
        this.populatePresets();
        this.updateRunUntilFitnessUI();
    }
    setupEventListeners() {
        // Control buttons
        this.elements.startBtn.addEventListener('click', () => {
            this.callbacks.onStart?.();
        });
        this.elements.stopBtn.addEventListener('click', () => {
            this.callbacks.onStop?.();
        });
        this.elements.resetBtn.addEventListener('click', () => {
            this.callbacks.onReset?.();
        });
        this.elements.stepBtn.addEventListener('click', () => {
            this.callbacks.onStep?.();
        });
        // Preset selector
        this.elements.presetSelect.addEventListener('change', () => {
            const preset = this.elements.presetSelect.value;
            this.callbacks.onPresetChange?.(preset);
        });
        // Speed slider
        this.elements.speedSlider.addEventListener('input', () => {
            const value = parseInt(this.elements.speedSlider.value);
            const delayMs = this.speedValueToDelay(value);
            this.elements.speedDisplay.textContent = `${delayMs}ms`;
            this.callbacks.onSpeedChange?.(delayMs);
        });
        // Export button
        this.elements.exportBtn.addEventListener('click', () => {
            this.callbacks.onExport?.();
        });
        // Import button
        this.elements.importBtn.addEventListener('click', () => {
            this.elements.importInput.click();
        });
        // Import file input
        this.elements.importInput.addEventListener('change', () => {
            const file = this.elements.importInput.files?.[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const json = e.target?.result;
                    this.callbacks.onImport?.(json);
                };
                reader.readAsText(file);
                this.elements.importInput.value = '';
            }
        });
        // Run until fitness checkbox
        this.elements.runUntilFitnessCheckbox.addEventListener('change', () => {
            this.updateRunUntilFitnessUI();
            this.notifyParamsChange();
        });
        // Evolution parameter inputs
        const paramInputs = [
            this.elements.maxGenerationsInput,
            this.elements.targetFitnessInput,
            this.elements.populationSizeInput,
            this.elements.mutationRateInput,
            this.elements.mutationStrengthInput,
            this.elements.eliteCountInput,
            this.elements.stagnationLimitInput,
        ];
        for (const input of paramInputs) {
            input.addEventListener('change', () => this.notifyParamsChange());
        }
    }
    updateRunUntilFitnessUI() {
        const runUntilFitness = this.elements.runUntilFitnessCheckbox.checked;
        this.elements.maxGenerationsInput.disabled = runUntilFitness;
        if (runUntilFitness) {
            this.elements.maxGenerationsInput.classList.add('disabled');
        }
        else {
            this.elements.maxGenerationsInput.classList.remove('disabled');
        }
    }
    notifyParamsChange() {
        this.callbacks.onParamsChange?.(this.getEvolutionParams());
    }
    populatePresets() {
        const presets = getAllPresetNames();
        this.elements.presetSelect.innerHTML = '';
        for (const preset of presets) {
            const option = document.createElement('option');
            option.value = preset;
            option.textContent = `${preset.replace('_', ' ')} - ${getPresetDescription(preset)}`;
            this.elements.presetSelect.appendChild(option);
        }
    }
    speedValueToDelay(value) {
        // Map slider value (0-100) to delay (0-500ms)
        // Lower value = faster = lower delay
        return Math.floor((100 - value) * 5);
    }
    // Get evolution parameters from UI
    getEvolutionParams() {
        return {
            maxGenerations: parseInt(this.elements.maxGenerationsInput.value) || 200,
            targetFitness: parseFloat(this.elements.targetFitnessInput.value) || 0.95,
            runUntilFitness: this.elements.runUntilFitnessCheckbox.checked,
            populationSize: parseInt(this.elements.populationSizeInput.value) || 60,
            mutationRate: parseFloat(this.elements.mutationRateInput.value) || 0.15,
            mutationStrength: parseFloat(this.elements.mutationStrengthInput.value) || 0.12,
            eliteCount: parseInt(this.elements.eliteCountInput.value) || 3,
            stagnationLimit: parseInt(this.elements.stagnationLimitInput.value) || 30,
        };
    }
    // Update stats display
    updateStats(stats, maxGen) {
        const maxGenDisplay = this.elements.runUntilFitnessCheckbox.checked ? '∞' : (maxGen ?? '?');
        this.elements.generationDisplay.textContent = `Generation: ${stats.generation} / ${maxGenDisplay}`;
        this.elements.bestFitnessDisplay.textContent = `Best Fitness: ${stats.bestFitness.toFixed(4)}`;
        this.elements.avgFitnessDisplay.textContent = `Avg Fitness: ${stats.averageFitness.toFixed(4)}`;
    }
    // Update genome display
    updateGenomeDisplay(genome) {
        const lines = [];
        for (let i = 0; i < GENE_DEFINITIONS.length; i++) {
            const def = GENE_DEFINITIONS[i];
            const value = genome.getGene(i);
            lines.push(`${def.name}: ${value.toFixed(2)}`);
        }
        this.elements.genomeDisplay.textContent = lines.join('\n');
    }
    // Set button states
    setRunning(running) {
        this.elements.startBtn.disabled = running;
        this.elements.stopBtn.disabled = !running;
        this.elements.stepBtn.disabled = running;
        this.elements.resetBtn.disabled = running;
        this.elements.presetSelect.disabled = running;
        // Disable parameter inputs while running
        this.elements.maxGenerationsInput.disabled = running || this.elements.runUntilFitnessCheckbox.checked;
        this.elements.targetFitnessInput.disabled = running;
        this.elements.runUntilFitnessCheckbox.disabled = running;
        this.elements.populationSizeInput.disabled = running;
        this.elements.mutationRateInput.disabled = running;
        this.elements.mutationStrengthInput.disabled = running;
        this.elements.eliteCountInput.disabled = running;
        this.elements.stagnationLimitInput.disabled = running;
    }
    // Get current preset
    getCurrentPreset() {
        return this.elements.presetSelect.value;
    }
    // Get current speed delay
    getSpeedDelay() {
        return this.speedValueToDelay(parseInt(this.elements.speedSlider.value));
    }
    // Set callbacks
    setCallbacks(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }
}
// Helper to create all UI elements programmatically
export function createUIElements(container) {
    container.innerHTML = `
    <div class="simulation-container">
      <div class="canvases">
        <div class="canvas-wrapper">
          <h3>Evolved Plant</h3>
          <canvas id="plant-canvas"></canvas>
        </div>
        <div class="canvas-wrapper">
          <h3>Target</h3>
          <canvas id="target-canvas"></canvas>
        </div>
      </div>

      <div class="controls">
        <div class="control-row">
          <label>Target Preset:</label>
          <select id="preset-select"></select>
        </div>

        <div class="control-row buttons">
          <button id="start-btn">Start</button>
          <button id="stop-btn" disabled>Stop</button>
          <button id="step-btn">Step</button>
          <button id="reset-btn">Reset</button>
        </div>

        <div class="control-row">
          <label>Speed:</label>
          <input type="range" id="speed-slider" min="0" max="100" value="80">
          <span id="speed-display">100ms</span>
        </div>

        <div class="stats">
          <div id="generation-display">Generation: 0 / 200</div>
          <div id="best-fitness-display">Best Fitness: 0.0000</div>
          <div id="avg-fitness-display">Avg Fitness: 0.0000</div>
        </div>

        <fieldset class="params-section">
          <legend>Evolution Parameters</legend>

          <div class="param-row">
            <div class="param-group">
              <label for="max-generations">Max Generations:</label>
              <input type="number" id="max-generations" value="200" min="1" max="10000">
            </div>
            <div class="param-group">
              <label for="target-fitness">Target Fitness:</label>
              <input type="number" id="target-fitness" value="0.95" min="0" max="1" step="0.01">
            </div>
          </div>

          <div class="param-row checkbox-row">
            <label class="checkbox-label">
              <input type="checkbox" id="run-until-fitness">
              <span>Run until fitness reached (unlimited generations)</span>
            </label>
          </div>

          <div class="param-row">
            <div class="param-group">
              <label for="population-size">Population Size:</label>
              <input type="number" id="population-size" value="60" min="10" max="500">
            </div>
            <div class="param-group">
              <label for="elite-count">Elite Count:</label>
              <input type="number" id="elite-count" value="3" min="0" max="20">
            </div>
          </div>

          <div class="param-row">
            <div class="param-group">
              <label for="mutation-rate">Mutation Rate:</label>
              <input type="number" id="mutation-rate" value="0.15" min="0" max="1" step="0.01">
            </div>
            <div class="param-group">
              <label for="mutation-strength">Mutation Strength:</label>
              <input type="number" id="mutation-strength" value="0.12" min="0" max="1" step="0.01">
            </div>
          </div>

          <div class="param-row">
            <div class="param-group">
              <label for="stagnation-limit">Stagnation Limit:</label>
              <input type="number" id="stagnation-limit" value="30" min="5" max="200">
              <small>Stop if no improvement for N generations (0 = disabled)</small>
            </div>
          </div>
        </fieldset>

        <div class="genome-section">
          <h4>Best Genome</h4>
          <pre id="genome-display"></pre>
          <div class="control-row buttons">
            <button id="export-btn">Export Genome</button>
            <button id="import-btn">Import Genome</button>
            <input type="file" id="import-input" accept=".json" style="display: none">
          </div>
        </div>
      </div>
    </div>
  `;
    return {
        plantCanvas: container.querySelector('#plant-canvas'),
        targetCanvas: container.querySelector('#target-canvas'),
        startBtn: container.querySelector('#start-btn'),
        stopBtn: container.querySelector('#stop-btn'),
        resetBtn: container.querySelector('#reset-btn'),
        stepBtn: container.querySelector('#step-btn'),
        presetSelect: container.querySelector('#preset-select'),
        generationDisplay: container.querySelector('#generation-display'),
        bestFitnessDisplay: container.querySelector('#best-fitness-display'),
        avgFitnessDisplay: container.querySelector('#avg-fitness-display'),
        genomeDisplay: container.querySelector('#genome-display'),
        exportBtn: container.querySelector('#export-btn'),
        importBtn: container.querySelector('#import-btn'),
        importInput: container.querySelector('#import-input'),
        speedSlider: container.querySelector('#speed-slider'),
        speedDisplay: container.querySelector('#speed-display'),
        maxGenerationsInput: container.querySelector('#max-generations'),
        targetFitnessInput: container.querySelector('#target-fitness'),
        runUntilFitnessCheckbox: container.querySelector('#run-until-fitness'),
        populationSizeInput: container.querySelector('#population-size'),
        mutationRateInput: container.querySelector('#mutation-rate'),
        mutationStrengthInput: container.querySelector('#mutation-strength'),
        eliteCountInput: container.querySelector('#elite-count'),
        stagnationLimitInput: container.querySelector('#stagnation-limit'),
    };
}
//# sourceMappingURL=controls.js.map