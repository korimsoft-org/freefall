export class PowerUpLifespan {
  active = false;
  private ticksLeft = 0;
  private durationTicks = 0;

  get remainingShare(): number {
    return this.active ? this.ticksLeft / this.durationTicks : 0;
  }

  start(ticks: number): void {
    this.active = true;
    this.ticksLeft = ticks;
    this.durationTicks = ticks;
  }

  stop(): void {
    this.active = false;
    this.ticksLeft = 0;
  }

  tick(): void {
    if (!this.active) {
      return;
    }
    this.ticksLeft--;
    if (this.ticksLeft <= 0) {
      this.stop();
    }
  }
}
