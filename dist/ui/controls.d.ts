import { Genome } from '../core/genome.js';
import { PopulationStats } from '../evolution/population.js';
import { PresetName } from '../targets/presets.js';
export interface UIElements {
    plantCanvas: HTMLCanvasElement;
    targetCanvas: HTMLCanvasElement;
    startBtn: HTMLButtonElement;
    stopBtn: HTMLButtonElement;
    resetBtn: HTMLButtonElement;
    stepBtn: HTMLButtonElement;
    presetSelect: HTMLSelectElement;
    generationDisplay: HTMLElement;
    bestFitnessDisplay: HTMLElement;
    avgFitnessDisplay: HTMLElement;
    genomeDisplay: HTMLElement;
    exportBtn: HTMLButtonElement;
    importBtn: HTMLButtonElement;
    importInput: HTMLInputElement;
    speedSlider: HTMLInputElement;
    speedDisplay: HTMLElement;
    maxGenerationsInput: HTMLInputElement;
    targetFitnessInput: HTMLInputElement;
    runUntilFitnessCheckbox: HTMLInputElement;
    populationSizeInput: HTMLInputElement;
    mutationRateInput: HTMLInputElement;
    mutationStrengthInput: HTMLInputElement;
    eliteCountInput: HTMLInputElement;
    stagnationLimitInput: HTMLInputElement;
}
export interface EvolutionParams {
    maxGenerations: number;
    targetFitness: number;
    runUntilFitness: boolean;
    populationSize: number;
    mutationRate: number;
    mutationStrength: number;
    eliteCount: number;
    stagnationLimit: number;
}
export type UICallback = {
    onStart: () => void;
    onStop: () => void;
    onReset: () => void;
    onStep: () => void;
    onPresetChange: (preset: PresetName) => void;
    onSpeedChange: (delayMs: number) => void;
    onExport: () => void;
    onImport: (json: string) => void;
    onParamsChange: (params: EvolutionParams) => void;
};
export declare class UIController {
    private elements;
    private callbacks;
    constructor(elements: UIElements, callbacks?: Partial<UICallback>);
    private setupEventListeners;
    private updateRunUntilFitnessUI;
    private notifyParamsChange;
    private populatePresets;
    private speedValueToDelay;
    getEvolutionParams(): EvolutionParams;
    updateStats(stats: PopulationStats, maxGen?: number): void;
    updateGenomeDisplay(genome: Genome): void;
    setRunning(running: boolean): void;
    getCurrentPreset(): PresetName;
    getSpeedDelay(): number;
    setCallbacks(callbacks: Partial<UICallback>): void;
}
export declare function createUIElements(container: HTMLElement): UIElements;
//# sourceMappingURL=controls.d.ts.map