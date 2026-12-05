export interface QueuedJob {
    id: number;
    queue: string;
    attempts: number;
    reservedAt: string | null;
    availableAt: string;
    createdAt: string;
    payload: { id: string; job: string; data: Record<string, unknown> };
}

export interface FailedJob {
    id: number;
    jobId: string;
    error: string;
    failedAt: string;
    payload: QueuedJob['payload'];
}

export interface Snapshot {
    now: string;
    jobs: QueuedJob[];
    failed: FailedJob[];
}

export type Column = 'delayed' | 'waiting' | 'running' | 'retrying';

export interface LogEntry {
    at: number;
    id: string;
    kind: string;
    text: string;
    tone: 'info' | 'run' | 'ok' | 'warn' | 'bad';
}

/** Server timestamps end in a time-zone name like `[UTC]` that JavaScript can't parse. */
export function parseTime(value: string): number {
    return Date.parse(value.replace(/\[.*\]$/, ''));
}

export function kindOf(payload: QueuedJob['payload']): string {
    if (payload.job.endsWith('::TestJob')) return 'test';
    const kind = payload.data.kind;
    return typeof kind === 'string' ? kind : 'other';
}

export function columnOf(job: QueuedJob, now: number): Column {
    if (job.reservedAt) return 'running';
    if (parseTime(job.availableAt) > now) return job.attempts === 0 ? 'delayed' : 'retrying';
    return 'waiting';
}

/** Works out what happened between two snapshots, for the activity log. */
export function diff(previous: Snapshot | null, next: Snapshot, now: number): LogEntry[] {
    if (!previous) return [];

    const before = new Map(previous.jobs.map((job) => [job.payload.id, job]));
    const after = new Map(next.jobs.map((job) => [job.payload.id, job]));
    const failedBefore = new Set(previous.failed.map((job) => job.jobId));
    const entries: LogEntry[] = [];
    const entry = (job: { payload: QueuedJob['payload'] }, text: string, tone: LogEntry['tone']) =>
        entries.push({ at: now, id: job.payload.id, kind: kindOf(job.payload), text, tone });

    for (const [id, job] of after) {
        const old = before.get(id);
        if (!old) {
            const delay = Math.round((parseTime(job.availableAt) - now) / 1000);
            entry(job, delay > 0 ? `dispatched, delayed ${delay}s` : 'dispatched to the jobs table', 'info');
            if (job.reservedAt) entry(job, `worker started attempt ${job.attempts}`, 'run');
            continue;
        }
        if (!old.reservedAt && job.reservedAt) entry(job, `worker started attempt ${job.attempts}`, 'run');
        if (old.reservedAt && !job.reservedAt) {
            const wait = Math.max(0, Math.round((parseTime(job.availableAt) - now) / 1000));
            entry(job, `attempt ${job.attempts} failed, retrying in ${wait}s`, 'warn');
        }
    }

    for (const [id, job] of before) {
        if (after.has(id)) continue;
        const failed = next.failed.find((item) => item.jobId === id);
        if (failed && !failedBefore.has(id)) entry(job, 'failed for good, moved to failed_jobs', 'bad');
        else if (!failed) entry(job, 'finished, row deleted', 'ok');
    }

    return entries;
}
