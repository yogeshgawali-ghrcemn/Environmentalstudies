// Lightweight animation, interpolation, and requestAnimationFrame loop utilities.

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * clamp(t, 0, 1);
}

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number {
  if (inMax === inMin) return outMin;
  const t = clamp((value - inMin) / (inMin === inMax ? 1 : inMax - inMin), 0, 1);
  return outMin + (outMax - outMin) * t;
}

export function easeInOutQuad(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

export interface LoopCallbacks {
  onFrame: (dtSeconds: number) => void;
}

export class AnimationLoop {
  private rafId: number | null = null;
  private lastTimeMs: number | null = null;
  private running = false;
  private readonly onFrame: (dtSeconds: number) => void;

  constructor(callbacks: LoopCallbacks) {
    this.onFrame = callbacks.onFrame;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTimeMs = null;
    const tick = (nowMs: number) => {
      if (!this.running) return;
      if (this.lastTimeMs === null) {
        this.lastTimeMs = nowMs;
      }
      // Cap dt at 100ms so tab switches do not cause huge simulation jumps
      const rawDt = (nowMs - this.lastTimeMs) / 1000;
      const dt = Math.min(Math.max(rawDt, 0), 0.1);
      this.lastTimeMs = nowMs;
      this.onFrame(dt);
      if (this.running) {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop(): void {
    this.running = false;
    this.lastTimeMs = null;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  isRunning(): boolean {
    return this.running;
  }
}
