// Plain TypeScript simulation state machine supporting play, pause, step, step-back, reset, and speed control.

export interface SimulationSnapshot<TState> {
  step: number;
  elapsedSeconds: number;
  state: TState;
}

export interface SimulationModel<TState, TParams> {
  id: string;
  title: string;
  defaultParams: TParams;
  createInitialState: (params: TParams) => TState;
  stepState: (state: TState, params: TParams, dtSeconds: number) => TState;
  fixedStepSeconds?: number;
}

export class SimulationRunner<TState, TParams> {
  private readonly model: SimulationModel<TState, TParams>;
  private params: TParams;
  private state: TState;
  private stepCount = 0;
  private elapsedSeconds = 0;
  private history: SimulationSnapshot<TState>[] = [];
  private readonly maxHistory = 60;

  constructor(model: SimulationModel<TState, TParams>, initialParams?: Partial<TParams>) {
    this.model = model;
    this.params = { ...model.defaultParams, ...initialParams };
    this.state = model.createInitialState(this.params);
  }

  getState(): TState {
    return this.state;
  }

  getParams(): TParams {
    return this.params;
  }

  getStepCount(): number {
    return this.stepCount;
  }

  getElapsedSeconds(): number {
    return this.elapsedSeconds;
  }

  canStepBack(): boolean {
    return this.history.length > 0;
  }

  updateParams(partial: Partial<TParams>): void {
    this.params = { ...this.params, ...partial };
  }

  advance(dtSeconds: number, speedMultiplier = 1): TState {
    const safeDt = Math.max(0, Math.min(dtSeconds, 0.2)) * Math.max(0.1, speedMultiplier);
    if (safeDt <= 0) return this.state;
    this.pushHistory();
    this.elapsedSeconds += safeDt;
    this.stepCount += 1;
    this.state = this.model.stepState(this.state, this.params, safeDt);
    return this.state;
  }

  stepOnce(speedMultiplier = 1): TState {
    const dt = (this.model.fixedStepSeconds ?? 0.5) * Math.max(0.25, speedMultiplier);
    this.pushHistory();
    this.elapsedSeconds += dt;
    this.stepCount += 1;
    this.state = this.model.stepState(this.state, this.params, dt);
    return this.state;
  }

  stepBack(): TState | null {
    const prev = this.history.pop();
    if (!prev) return null;
    this.state = prev.state;
    this.stepCount = prev.step;
    this.elapsedSeconds = prev.elapsedSeconds;
    return this.state;
  }

  reset(resetParams = false): TState {
    if (resetParams) {
      this.params = { ...this.model.defaultParams };
    }
    this.history = [];
    this.stepCount = 0;
    this.elapsedSeconds = 0;
    this.state = this.model.createInitialState(this.params);
    return this.state;
  }

  private pushHistory(): void {
    // Only snapshot at coarse intervals during continuous play to keep memory tiny
    this.history.push({
      step: this.stepCount,
      elapsedSeconds: this.elapsedSeconds,
      state: structuredCloneSafe(this.state),
    });
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }
}

function structuredCloneSafe<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}
