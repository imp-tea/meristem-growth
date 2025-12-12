declare class MeristemApp {
    private evolution;
    private plantRenderer;
    private targetRenderer;
    private uiController;
    private elements;
    private currentTarget;
    private delayMs;
    private isRunning;
    private evolutionParams;
    private bestFitnessSeen;
    private generationsWithoutImprovement;
    constructor(container: HTMLElement);
    private onParamsChange;
    private setPreset;
    private reset;
    private start;
    private stop;
    private step;
    private onGenerationComplete;
    private exportGenome;
    private importGenome;
}
export { MeristemApp };
//# sourceMappingURL=main.d.ts.map