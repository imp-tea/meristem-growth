import { SeededRandom } from './genome.js';

export interface MeristemState {
  x: number;
  y: number;
  dx: number; // Direction vector (normalized)
  dy: number;
  energy: number;
  depth: number; // Branching depth (0 = main stem)
  age: number; // Ticks since creation
  active: boolean;
}

export class Meristem implements MeristemState {
  x: number;
  y: number;
  dx: number;
  dy: number;
  energy: number;
  depth: number;
  age: number;
  active: boolean;

  constructor(
    x: number,
    y: number,
    dx: number,
    dy: number,
    energy: number,
    depth: number = 0
  ) {
    this.x = x;
    this.y = y;
    // Normalize direction
    const mag = Math.sqrt(dx * dx + dy * dy);
    this.dx = mag > 0 ? dx / mag : 0;
    this.dy = mag > 0 ? dy / mag : -1; // Default to upward
    this.energy = energy;
    this.depth = depth;
    this.age = 0;
    this.active = true;
  }

  // Create a seed meristem (starting point)
  static createSeed(x: number, y: number, energy: number): Meristem {
    // Start growing upward
    return new Meristem(x, y, 0, -1, energy, 0);
  }

  // Create a branch from this meristem
  createBranch(
    branchAngle: number,
    branchEnergy: number,
    rng: SeededRandom,
    branchAngleVariance: number = 0
  ): Meristem {
    // Choose left or right branch randomly
    const sign = rng.next() < 0.5 ? 1 : -1;
    const angleOffset = branchAngle + rng.gaussian(0, branchAngleVariance);
    const totalAngle = sign * angleOffset;

    // Rotate direction vector
    const cos = Math.cos(totalAngle);
    const sin = Math.sin(totalAngle);
    const newDx = this.dx * cos - this.dy * sin;
    const newDy = this.dx * sin + this.dy * cos;

    return new Meristem(this.x, this.y, newDx, newDy, branchEnergy, this.depth + 1);
  }

  // Update direction based on parameters
  updateDirection(
    noise: number,
    phototropism: number,
    randomWalk: number,
    stemStraightness: number,
    rng: SeededRandom
  ): void {
    // Add noise to current direction
    const noiseAngle = rng.gaussian(0, noise);
    const cos = Math.cos(noiseAngle);
    const sin = Math.sin(noiseAngle);
    let newDx = this.dx * cos - this.dy * sin;
    let newDy = this.dx * sin + this.dy * cos;

    // Add phototropism (upward bias)
    newDy -= phototropism;

    // Add random walk
    newDx += rng.gaussian(0, randomWalk);
    newDy += rng.gaussian(0, randomWalk);

    // Apply stem straightness (blend toward original direction)
    newDx = newDx * (1 - stemStraightness) + this.dx * stemStraightness;
    newDy = newDy * (1 - stemStraightness) + this.dy * stemStraightness;

    // Normalize
    const mag = Math.sqrt(newDx * newDx + newDy * newDy);
    if (mag > 0) {
      this.dx = newDx / mag;
      this.dy = newDy / mag;
    }
  }

  // Advance position by one step
  advance(): { newX: number; newY: number } {
    const newX = Math.round(this.x + this.dx);
    const newY = Math.round(this.y + this.dy);
    return { newX, newY };
  }

  // Move to new position
  moveTo(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }

  // Consume energy
  consumeEnergy(amount: number = 1): void {
    this.energy -= amount;
    if (this.energy <= 0) {
      this.active = false;
    }
  }

  // Increment age
  incrementAge(): void {
    this.age++;
  }

  // Deactivate this meristem
  deactivate(): void {
    this.active = false;
  }

  // Clone this meristem
  clone(): Meristem {
    const m = new Meristem(this.x, this.y, this.dx, this.dy, this.energy, this.depth);
    m.age = this.age;
    m.active = this.active;
    return m;
  }

  // Serialize state
  toState(): MeristemState {
    return {
      x: this.x,
      y: this.y,
      dx: this.dx,
      dy: this.dy,
      energy: this.energy,
      depth: this.depth,
      age: this.age,
      active: this.active,
    };
  }

  // Create from state
  static fromState(state: MeristemState): Meristem {
    const m = new Meristem(state.x, state.y, state.dx, state.dy, state.energy, state.depth);
    m.age = state.age;
    m.active = state.active;
    return m;
  }
}
