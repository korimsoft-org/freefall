import {PowerUpLifespan} from '../power-up/power-up-lifespan';

export class Fire extends PowerUpLifespan {
  age = 0;

  start(ticks: number): void {
    super.start(ticks);
    this.age = 0;
  }

  tick(): void {
    if (this.active) {
      this.age++;
    }
    super.tick();
  }
}
