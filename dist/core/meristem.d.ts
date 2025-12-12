import { SeededRandom } from './genome.js';
export interface MeristemState {
    x: number;
    y: number;
    dx: number;
    dy: number;
    energy: number;
    depth: number;
    age: number;
    active: boolean;
}
export declare class Meristem implements MeristemState {
    x: number;
    y: number;
    dx: number;
    dy: number;
    energy: number;
    depth: number;
    age: number;
    active: boolean;
    constructor(x: number, y: number, dx: number, dy: number, energy: number, depth?: number);
    static createSeed(x: number, y: number, energy: number): Meristem;
    createBranch(branchAngle: number, branchEnergy: number, rng: SeededRandom, branchAngleVariance?: number): Meristem;
    updateDirection(noise: number, phototropism: number, randomWalk: number, stemStraightness: number, rng: SeededRandom): void;
    advance(): {
        newX: number;
        newY: number;
    };
    moveTo(x: number, y: number): void;
    consumeEnergy(amount?: number): void;
    incrementAge(): void;
    deactivate(): void;
    clone(): Meristem;
    toState(): MeristemState;
    static fromState(state: MeristemState): Meristem;
}
//# sourceMappingURL=meristem.d.ts.map