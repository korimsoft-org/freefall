import {Countdown} from '../power-up/countdown';

export class Fire extends Countdown {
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
