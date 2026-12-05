import { type ReactNode, useEffect, useRef, useState } from 'react';

import { errorMessage } from '@/learn/errors';
import { InlineCode } from '@/learn/FileDetail';
import LearnHeader from '@/learn/LearnHeader';
import {
    type Column,
    type FailedJob,
    type LogEntry,
    type QueuedJob,
    type Snapshot,
    columnOf,
    diff,
    kindOf,
    parseTime,
} from '@/learn/queue';

interface Props {
    sources: Record<string, string>;
}

const kinds: Record<string, { label: string; chip: string; dot: string }> = {
    quick: {
        label: 'quick',
        chip: 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:ring-sky-800',
        dot: 'bg-sky-500',
    },
    slow: {
        label: 'slow',
        chip: 'bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-950/40 dark:text-violet-200 dark:ring-violet-800',
        dot: 'bg-violet-500',
    },
    fail: {
        label: 'failing',
        chip: 'bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-200 dark:ring-rose-800',
        dot: 'bg-rose-500',
    },
    delayed: {
        label: 'delayed',
        chip: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800',
        dot: 'bg-amber-500',
    },
    test: {
        label: 'TestJob',
        chip: 'bg-zinc-100 text-zinc-700 ring-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700',
        dot: 'bg-zinc-400',
    },
    other: {
        label: 'other',
        chip: 'bg-zinc-100 text-zinc-700 ring-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700',
        dot: 'bg-zinc-400',
    },
};

const buttons = [
    { kind: 'quick', count: 1, label: 'Quick job', hint: 'finishes instantly' },
    { kind: 'slow', count: 1, label: 'Slow job', hint: 'takes 5 seconds' },
    { kind: 'fail', count: 1, label: 'Failing job', hint: 'fails 3 times' },
    { kind: 'delayed', count: 1, label: 'Delayed job', hint: 'waits 10 seconds' },
    { kind: 'slow', count: 4, label: '4 slow jobs', hint: 'watch them queue up' },
];

const columns: { id: Column; title: string; hint: string }[] = [
    { id: 'delayed', title: 'Delayed', hint: 'available_at is in the future' },
    { id: 'waiting', title: 'Waiting', hint: 'ready; the worker checks every 3 s' },
    { id: 'running', title: 'Running', hint: 'reserved_at is set' },
    { id: 'retrying', title: 'Retry backoff', hint: 'failed, waits 4 s to retry' },
];

export default function Jobs({ sources }: Props) {
    const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
    const [log, setLog] = useState<LogEntry[]>([]);
    const [done, setDone] = useState<LogEntry[]>([]);
    const [skew, setSkew] = useState(0);
    const [inspected, setInspected] = useState<QueuedJob | FailedJob | null>(null);
    const [refused, setRefused] = useState<string | null>(null);
    const previous = useRef<Snapshot | null>(null);

    useEffect(() => {
        let stopped = false;
        const poll = async () => {
            if (document.hidden) return;
            const response = await fetch('/api/learn/jobs', { headers: { Accept: 'application/json' } });
            if (!response.ok || stopped) return;
            const next = (await response.json()) as Snapshot;
            const serverNow = parseTime(next.now);
            const entries = diff(previous.current, next, serverNow);
            previous.current = next;
            setSkew(serverNow - Date.now());
            setSnapshot(next);
            if (entries.length > 0) {
                setLog((current) => [...entries.reverse(), ...current].slice(0, 40));
                setDone((current) => [...entries.filter((entry) => entry.tone === 'ok'), ...current].slice(0, 12));
            }
        };
        void poll();
        const timer = window.setInterval(() => void poll().catch(() => undefined), 700);
        return () => {
            stopped = true;
            window.clearInterval(timer);
        };
    }, []);

    const dispatch = async (kind: string, count: number) => {
        const responses = await Promise.all(
            Array.from({ length: count }, () =>
                fetch(`/api/learn/jobs/${kind}`, { method: 'POST', headers: { Accept: 'application/json' } }),
            ),
        );
        const failure = responses.find((response) => !response.ok);
        setRefused(failure ? await errorMessage(failure) : null);
    };

    const clearFailed = async () => {
        await fetch('/api/learn/jobs/failed', { method: 'DELETE', headers: { Accept: 'application/json' } });
    };

    const now = Date.now() + skew;
    const jobs = snapshot?.jobs ?? [];
    const failed = snapshot?.failed ?? [];
    const running = jobs.filter((job) => job.reservedAt).length;

    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={3} />

            <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-10 px-6 py-10">
                <section className="flex flex-col gap-4">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">Lesson 3</span>
                    <h1 className="max-w-3xl font-semibold tracking-tight text-5xl leading-[1.05]">Background jobs</h1>
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        A job is a note your app leaves in a database table: “do this later”. A separate program, the
                        worker, keeps checking the table and does the work. The board below is the real{' '}
                        <code className="font-mono text-sm">jobs</code> and{' '}
                        <code className="font-mono text-sm">failed_jobs</code> tables, refreshed every 0.7 seconds. Add
                        some jobs and watch.
                    </p>
                </section>

                <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex flex-wrap items-center gap-2">
                        {buttons.map((button) => (
                            <button
                                key={button.label}
                                type="button"
                                onClick={() => void dispatch(button.kind, button.count)}
                                className={`flex flex-col items-start rounded-xl px-3 py-2 text-left ring-1 transition hover:brightness-95 ${kinds[button.kind].chip}`}
                            >
                                <span className="text-sm font-semibold">+ {button.label}</span>
                                <span className="text-[11px] opacity-75">{button.hint}</span>
                            </button>
                        ))}
                        <WorkerStatus running={running} connected={snapshot !== null} />
                    </div>
                    {refused && <p className="text-sm text-amber-700 dark:text-amber-300">{refused}</p>}

                    <div className="grid gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,0.9fr)_minmax(0,1.1fr)]">
                        {columns.map((column, index) => {
                            const inColumn = jobs.filter((job) => columnOf(job, now) === column.id);
                            return (
                                <Lane
                                    key={column.id}
                                    title={column.title}
                                    hint={column.hint}
                                    count={inColumn.length}
                                    arrow={index > 0}
                                    tone={column.id === 'running' ? 'run' : 'table'}
                                >
                                    {inColumn.map((job) => (
                                        <JobCard
                                            key={job.payload.id}
                                            job={job}
                                            now={now}
                                            running={column.id === 'running'}
                                            onInspect={() => setInspected(job)}
                                        />
                                    ))}
                                </Lane>
                            );
                        })}
                        <Lane title="Done" hint="row deleted" count={done.length} arrow tone="ok">
                            {done.map((entry) => (
                                <span
                                    key={`${entry.id}-${entry.at}`}
                                    className={`flex items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-[11px] ring-1 ${kinds[entry.kind]?.chip ?? kinds.other.chip}`}
                                >
                                    ✓ {kinds[entry.kind]?.label ?? entry.kind} · {entry.id.slice(-4)}
                                </span>
                            ))}
                        </Lane>
                        <Lane title="Failed" hint="failed_jobs table" count={failed.length} arrow tone="bad">
                            {failed.map((job) => (
                                <button
                                    key={job.id}
                                    type="button"
                                    onClick={() => setInspected(job)}
                                    className="flex flex-col gap-0.5 rounded-lg bg-rose-50 px-2 py-1.5 text-left ring-1 ring-rose-200 transition hover:ring-rose-400 dark:bg-rose-950/40 dark:ring-rose-900"
                                >
                                    <span className="font-mono text-[11px] text-rose-800 dark:text-rose-200">
                                        ✗ {kinds[kindOf(job.payload)]?.label} · {job.jobId.slice(-4)}
                                    </span>
                                    <span className="truncate text-[10px] text-rose-700/80 dark:text-rose-300/80">
                                        {job.error.split('\n')[0]}
                                    </span>
                                </button>
                            ))}
                            {failed.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => void clearFailed()}
                                    className="mt-1 text-left text-[11px] text-zinc-500 underline underline-offset-2 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                                >
                                    Clear them, like laravel queue:flush
                                </button>
                            )}
                        </Lane>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <ActivityLog log={log} />
                        <Inspector job={inspected} />
                    </div>
                </section>

                <Rules />
                <Anatomy sources={sources} />
                <PhpComparison />
            </main>
        </div>
    );
}

function WorkerStatus({ running, connected }: { running: number; connected: boolean }) {
    return (
        <span className="ml-auto flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-xs dark:border-zinc-800">
            <span
                className={`size-2 rounded-full ${!connected ? 'bg-zinc-300' : running > 0 ? 'animate-pulse bg-emerald-500' : 'bg-zinc-400'}`}
            />
            {!connected
                ? 'Connecting…'
                : running > 0
                  ? `Worker busy: ${running} job running`
                  : 'Worker idle: checks the table every 3 s'}
        </span>
    );
}

function Lane({
    title,
    hint,
    count,
    arrow,
    tone,
    children,
}: {
    title: string;
    hint: string;
    count: number;
    arrow: boolean;
    tone: 'table' | 'run' | 'ok' | 'bad';
    children: ReactNode;
}) {
    const toneClass = {
        table: 'border-zinc-200 dark:border-zinc-800',
        run: 'border-emerald-300 dark:border-emerald-900',
        ok: 'border-emerald-200 dark:border-emerald-900',
        bad: 'border-rose-200 dark:border-rose-900',
    }[tone];

    return (
        <div className={`relative flex min-h-48 flex-col gap-2 rounded-xl border-2 border-dashed p-3 ${toneClass}`}>
            {arrow && (
                <span className="absolute top-3 -left-3 hidden text-zinc-300 lg:block dark:text-zinc-600">›</span>
            )}
            <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold">{title}</span>
                <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">{count}</span>
            </div>
            <span className="-mt-1.5 text-[10px] leading-tight text-zinc-400 dark:text-zinc-500">{hint}</span>
            <div className="flex flex-col gap-1.5">{children}</div>
        </div>
    );
}

function JobCard({
    job,
    now,
    running,
    onInspect,
}: {
    job: QueuedJob;
    now: number;
    running: boolean;
    onInspect: () => void;
}) {
    const kind = kinds[kindOf(job.payload)] ?? kinds.other;
    const wait = Math.max(0, Math.ceil((parseTime(job.availableAt) - now) / 1000));

    return (
        <button
            type="button"
            onClick={onInspect}
            className={`flex flex-col gap-1 rounded-lg px-2 py-1.5 text-left ring-1 transition hover:brightness-95 ${kind.chip} ${running ? 'animate-pulse' : ''}`}
        >
            <span className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span>
                    {kind.label} · {job.payload.id.slice(-4)}
                </span>
                {wait > 0 && <span className="opacity-75">{wait}s</span>}
            </span>
            <span className="flex items-center gap-1" title={`${job.attempts} of 3 attempts used`}>
                {[1, 2, 3].map((attempt) => (
                    <span
                        key={attempt}
                        className={`h-1.5 w-3 rounded-full ${attempt <= job.attempts ? kind.dot : 'bg-black/10 dark:bg-white/15'}`}
                    />
                ))}
                <span className="ml-1 text-[10px] opacity-70">attempts</span>
            </span>
        </button>
    );
}

function ActivityLog({ log }: { log: LogEntry[] }) {
    const tone = {
        info: 'text-zinc-500 dark:text-zinc-400',
        run: 'text-emerald-600 dark:text-emerald-400',
        ok: 'text-emerald-700 dark:text-emerald-300',
        warn: 'text-amber-600 dark:text-amber-400',
        bad: 'text-rose-600 dark:text-rose-400',
    };

    return (
        <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                What just happened
            </h3>
            <ol className="flex h-56 flex-col gap-0.5 overflow-y-auto rounded-xl bg-zinc-50 p-3 font-mono text-[11.5px] dark:bg-zinc-950">
                {log.length === 0 && (
                    <li className="text-zinc-400 dark:text-zinc-500">Add a job above; its story appears here.</li>
                )}
                {log.map((entry, index) => (
                    <li key={`${entry.id}-${entry.at}-${index}`} className="flex gap-2">
                        <span className="shrink-0 text-zinc-400 dark:text-zinc-600">
                            {new Date(entry.at).toLocaleTimeString()}
                        </span>
                        <span className="shrink-0 text-zinc-600 dark:text-zinc-300">
                            {kinds[entry.kind]?.label ?? entry.kind}·{entry.id.slice(-4)}
                        </span>
                        <span className={tone[entry.tone]}>{entry.text}</span>
                    </li>
                ))}
            </ol>
        </div>
    );
}

function Inspector({ job }: { job: QueuedJob | FailedJob | null }) {
    return (
        <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                Inside a job row
            </h3>
            {job ? (
                <pre className="h-56 overflow-auto rounded-xl bg-[#040b12] p-3 font-mono text-[11.5px] leading-5 text-zinc-100 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                    {JSON.stringify(job, null, 2)}
                </pre>
            ) : (
                <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-zinc-200 p-4 text-center text-sm text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
                    Click a job card to see its real database row. The `payload` is the whole job: its type name and its
                    fields, saved as JSON.
                </div>
            )}
        </div>
    );
}

function Rules() {
    const rules = [
        {
            title: 'One at a time',
            text: 'The worker runs one job at a time by default, so 4 slow jobs take about 20 seconds. `laravel queue:work --concurrency=4` would run them together.',
        },
        {
            title: 'Up to 3 seconds’ lag',
            text: 'When the table is empty the worker sleeps 3 seconds between checks (`--sleep=3`), so a new job can wait in Waiting briefly.',
        },
        {
            title: 'Errors mean retry',
            text: 'If `handle` returns an error, the attempt failed. This job allows 3 tries with 4 seconds between them; after the third it moves to failed_jobs.',
        },
        {
            title: 'The default is no retries',
            text: 'Without `tries`, a job gets exactly one attempt. Retries are something you ask for, per job type.',
        },
    ];

    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">What you’re seeing</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {rules.map((rule) => (
                    <div
                        key={rule.title}
                        className="flex flex-col gap-1.5 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <span className="text-sm font-semibold">{rule.title}</span>
                        <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            <InlineCode text={rule.text} />
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
}

const anatomy: { find: string; title: string; text: string }[] = [
    {
        find: '#[derive(Queueable)]',
        title: 'Make it storable',
        text: '`Queueable` lets the struct be turned into JSON for the jobs table and back again in the worker.',
    },
    {
        find: 'pub kind: String',
        title: 'The job’s data',
        text: 'Fields are what gets saved. They must own their data (`String`, not `&str`), because the job outlives the request that created it.',
    },
    {
        find: '#[job(',
        title: 'The rules',
        text: '`tries = 3` and `backoff = 4.seconds()`: three attempts, four seconds apart.',
    },
    {
        find: 'async fn handle',
        title: 'The work',
        text: '`handle` is what the worker calls. `&Attempt` tells it which attempt this is.',
    },
    {
        find: 'return Err(',
        title: 'Failing',
        text: 'Returning an error fails this attempt, which triggers a retry or, on the last try, failed_jobs.',
    },
];

function Anatomy({ sources }: { sources: Record<string, string> }) {
    const [active, setActive] = useState(0);
    const source = sources['src/jobs/lesson_job.rs'] ?? '';
    const lines = source.replace(/\n$/, '').split('\n');
    const marks = anatomy.map((part) => lines.findIndex((line) => line.includes(part.find)) + 1);
    const handler = sources['src/http/handlers/learn/jobs.rs'] ?? '';
    const dispatchLines = handler.split('\n').filter((line) => /\.dispatch\(\)|\.delay\(/.test(line));

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">Anatomy of the demo job</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    The real src/jobs/lesson_job.rs. Hover a numbered part to see where it is.
                </p>
            </div>
            <div className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:grid-cols-[1fr_1.2fr] dark:border-zinc-800 dark:bg-zinc-900">
                <ol className="flex flex-col gap-2">
                    {anatomy.map((part, index) => (
                        <li key={part.title}>
                            <button
                                type="button"
                                onMouseEnter={() => setActive(index)}
                                onFocus={() => setActive(index)}
                                onClick={() => setActive(index)}
                                className={`flex w-full gap-3 rounded-xl p-3 text-left transition ${
                                    index === active
                                        ? 'bg-orange-50 ring-1 ring-orange-200 dark:bg-orange-950/40 dark:ring-orange-900'
                                        : 'hover:bg-zinc-50 dark:hover:bg-zinc-800'
                                }`}
                            >
                                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-magic text-xs font-bold text-white">
                                    {index + 1}
                                </span>
                                <span className="flex flex-col gap-0.5">
                                    <span className="text-sm font-semibold">{part.title}</span>
                                    <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                                        <InlineCode text={part.text} />
                                    </span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ol>
                <div className="flex min-w-0 flex-col gap-4">
                    <div className="overflow-auto rounded-xl bg-[#040b12] py-3 font-mono text-[12.5px] leading-6 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                        {lines.map((text, index) => {
                            const number = index + 1;
                            const mark = marks.indexOf(number);
                            return (
                                <div
                                    key={number}
                                    className={`flex transition ${mark !== -1 && mark === active ? 'bg-orange-500/25' : ''}`}
                                >
                                    <span className="w-10 shrink-0 pr-3 text-right text-zinc-600 select-none">
                                        {mark !== -1 ? (
                                            <span className="inline-flex size-4 items-center justify-center rounded-full bg-magic text-[9px] font-bold text-white">
                                                {mark + 1}
                                            </span>
                                        ) : (
                                            number
                                        )}
                                    </span>
                                    <span className="pr-4 whitespace-pre text-zinc-100">{text || ' '}</span>
                                </div>
                            );
                        })}
                    </div>
                    {dispatchLines.length > 0 && (
                        <div className="flex flex-col gap-1.5">
                            <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                And how the buttons dispatch it, in src/http/handlers/learn/jobs.rs:
                            </span>
                            <pre className="overflow-auto rounded-xl bg-[#040b12] p-3 font-mono text-[12.5px] leading-6 text-zinc-100 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                                {dispatchLines.map((line) => line.trim()).join('\n')}
                            </pre>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

function PhpComparison() {
    const rows = [
        ['A job', 'class implements ShouldQueue', '#[derive(Queueable)] struct + #[job] impl'],
        ['Its work', 'public function handle()', 'async fn handle(self)'],
        ['Retries', 'public $tries = 3;', '#[job(tries = 3)]'],
        ['Wait between tries', 'public $backoff = 4;', '#[job(backoff = 4.seconds())]'],
        ['Dispatch', 'LessonJob::dispatch($kind);', 'LessonJob { kind }.dispatch().await?'],
        ['Dispatch later', '->delay(now()->addSeconds(10))', '.delay(10.seconds())'],
        ['When it fails for good', 'public function failed($e)', 'async fn failed(self, error: &laravel::Error)'],
        ['Run the worker', 'php artisan queue:work', 'laravel queue:work'],
        [
            'See, retry, clear failures',
            'queue:failed, queue:retry, queue:flush',
            'the same: queue:failed, queue:retry, queue:flush',
        ],
    ];

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">The same ideas in PHP Laravel</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    One real difference: the worker runs compiled code, so it must restart to pick up changes.{' '}
                    <code className="font-mono text-xs">laravel dev</code> does that for you whenever you save.
                </p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase dark:bg-zinc-900 dark:text-zinc-400">
                        <tr>
                            <th className="px-4 py-2.5 font-semibold" />
                            <th className="px-4 py-2.5 font-semibold">PHP Laravel</th>
                            <th className="px-4 py-2.5 font-semibold">Laravel Rust</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 bg-white dark:divide-zinc-800 dark:bg-zinc-950">
                        {rows.map(([concept, php, rust]) => (
                            <tr key={concept}>
                                <td className="px-4 py-2.5 font-medium">{concept}</td>
                                <td className="px-4 py-2.5 font-mono text-xs text-indigo-800 dark:text-indigo-300">
                                    {php}
                                </td>
                                <td className="px-4 py-2.5 font-mono text-xs text-orange-800 dark:text-orange-300">
                                    {rust}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
