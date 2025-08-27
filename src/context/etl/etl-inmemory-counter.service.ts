import { Injectable } from '@nestjs/common';

type State = { remaining: number; failed: boolean };

@Injectable()
export class EtlInMemoryCounterService {
  private readonly state = new Map<string, State>();

  init(projectId: string, total: number) {
    this.state.set(projectId, { remaining: total, failed: false });
  }

  succeed(projectId: string) {
    const s = this.state.get(projectId);
    if (!s) return { allDone: true, failed: false };
    s.remaining = Math.max(0, s.remaining - 1);
    const allDone = s.remaining === 0;
    if (allDone) this.state.delete(projectId);
    return { allDone, failed: s.failed };
  }

  fail(projectId: string) {
    const s = this.state.get(projectId) ?? { remaining: 0, failed: false };
    s.failed = true;
    s.remaining = Math.max(0, s.remaining - 1);
    const allDone = s.remaining === 0;
    if (allDone) this.state.delete(projectId);
    else this.state.set(projectId, s);
    return { allDone, failed: true };
  }
}
