import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { InlineCode } from '@/learn/FileDetail';
import { type Journey as JourneyData, type Stage, journeys, stations } from '@/learn/journeys';
import LearnHeader from '@/learn/LearnHeader';

interface Props {
    sources: Record<string, string>;
}

const statusByJourney: Record<string, string> = { page: '200 HTML', api: '200 JSON', job: '200 JSON', missing: '404' };

export default function Journey({ sources }: Props) {
    const [journeyIndex, setJourneyIndex] = useState(0);
    const [stageIndex, setStageIndex] = useState(0);
    const [playing, setPlaying] = useState(false);

    const journey = journeys[journeyIndex];
    const stage = journey.stages[stageIndex];
    const last = journey.stages.length - 1;

    const go = (index: number) => setStageIndex(Math.max(0, Math.min(last, index)));

    useEffect(() => {
        if (!playing) return;
        if (stageIndex >= last) {
            setPlaying(false);
            return;
        }
        const timer = window.setTimeout(() => setStageIndex((index) => index + 1), 2600);
        return () => window.clearTimeout(timer);
    }, [playing, stageIndex, last]);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'ArrowRight') setStageIndex((index) => Math.min(last, index + 1));
            if (event.key === 'ArrowLeft') setStageIndex((index) => Math.max(0, index - 1));
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [last]);

    const pickJourney = (index: number) => {
        setJourneyIndex(index);
        setStageIndex(0);
        setPlaying(false);
    };

    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={2} />

            <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-10 px-6 py-10">
                <section className="flex flex-col gap-4">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">Lesson 2</span>
                    <h1 className="max-w-3xl font-semibold tracking-tight text-5xl leading-[1.05]">
                        A request’s journey
                    </h1>
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        Pick a request, then step through it, or press play. The dot is the request travelling into the
                        app; it turns green when the response heads back. The code shown is read live from this project,
                        and you can send each request for real at the bottom.
                    </p>
                </section>

                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {journeys.map((item, index) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => pickJourney(index)}
                            className={`flex flex-col gap-1.5 rounded-xl border p-4 text-left transition ${
                                index === journeyIndex
                                    ? 'border-primary bg-primary/10'
                                    : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600'
                            }`}
                        >
                            <span className="text-sm font-semibold">{item.label}</span>
                            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                                <MethodBadge method={item.method} /> {item.url}
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400">{item.blurb}</span>
                        </button>
                    ))}
                </div>

                <Track journey={journey} stage={stage} stageIndex={stageIndex} onPick={go} />

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => go(stageIndex - 1)}
                        disabled={stageIndex === 0}
                        className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm disabled:opacity-40 dark:border-zinc-800"
                    >
                        ← Back
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            if (stageIndex >= last) setStageIndex(0);
                            setPlaying((value) => !value);
                        }}
                        className="rounded-lg bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                    >
                        {playing ? 'Pause' : stageIndex >= last ? 'Replay' : 'Play'}
                    </button>
                    <button
                        type="button"
                        onClick={() => go(stageIndex + 1)}
                        disabled={stageIndex === last}
                        className="rounded-lg bg-magic px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40"
                    >
                        Next →
                    </button>
                    <span className="text-xs text-zinc-400 dark:text-zinc-500">
                        Step {stageIndex + 1} of {journey.stages.length} · arrow keys work too
                    </span>
                </div>

                <StagePanel stage={stage} sources={sources} />

                <LiveRequest key={journey.id} journey={journey} />
            </main>
        </div>
    );
}

function MethodBadge({ method }: { method: 'GET' | 'POST' }) {
    return (
        <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                method === 'GET'
                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
            }`}
        >
            {method}
        </span>
    );
}

function Track({
    journey,
    stage,
    stageIndex,
    onPick,
}: {
    journey: JourneyData;
    stage: Stage;
    stageIndex: number;
    onPick: (index: number) => void;
}) {
    const position = stations.findIndex((station) => station.id === stage.station);
    const used = new Set(journey.stages.map((item) => item.station));
    const visited = new Set(journey.stages.slice(0, stageIndex + 1).map((item) => item.station));
    const isError = journey.id === 'missing';

    const packet =
        stage.station === 'worker'
            ? { label: 'job', className: 'bg-amber-500 text-white' }
            : stage.direction === 'in'
              ? { label: `${journey.method} ${journey.url}`, className: 'bg-sky-500 text-white' }
              : {
                    label: statusByJourney[journey.id],
                    className: isError ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white',
                };

    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="relative pt-12">
                {/* The packet: the request going in, the response coming out. */}
                <div
                    className="absolute top-0 -translate-x-1/2 transition-all duration-700 ease-in-out"
                    style={{ left: `${((position + 0.5) / stations.length) * 100}%` }}
                >
                    <span
                        className={`flex items-center gap-1 rounded-full px-3 py-1 font-mono text-xs font-semibold whitespace-nowrap shadow-md ${packet.className}`}
                    >
                        {stage.direction === 'out' && stage.station !== 'worker' ? '←' : ''} {packet.label}{' '}
                        {stage.direction === 'in' && stage.station !== 'worker' ? '→' : ''}
                    </span>
                </div>

                <div className="absolute top-[4.6rem] right-[8.33%] left-[8.33%] h-0.5 bg-zinc-200 dark:bg-zinc-700" />

                <ol className="relative grid grid-cols-6 gap-2">
                    {stations.map((station, index) => {
                        const isHere = index === position;
                        const isUsed = used.has(station.id);
                        return (
                            <li
                                key={station.id}
                                className={`flex flex-col items-center gap-2 text-center ${isUsed ? '' : 'opacity-30'}`}
                            >
                                <button
                                    type="button"
                                    disabled={!isUsed}
                                    onClick={() =>
                                        onPick(journey.stages.findIndex((item) => item.station === station.id))
                                    }
                                    className={`flex size-10 items-center justify-center rounded-full border-2 text-sm font-bold transition ${
                                        isHere
                                            ? 'scale-110 border-primary bg-magic text-white'
                                            : visited.has(station.id)
                                              ? 'border-zinc-400 bg-white text-zinc-700 dark:border-zinc-500 dark:bg-zinc-800 dark:text-zinc-200'
                                              : 'border-zinc-200 bg-white text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-500'
                                    }`}
                                >
                                    {index + 1}
                                </button>
                                <span className="text-xs font-semibold">{station.label}</span>
                                <span className="text-[11px] text-zinc-400 dark:text-zinc-500">{station.sub}</span>
                            </li>
                        );
                    })}
                </ol>
            </div>

            <ol className="flex flex-wrap gap-1.5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                {journey.stages.map((item, index) => (
                    <li key={index}>
                        <button
                            type="button"
                            onClick={() => onPick(index)}
                            className={`rounded-full px-2.5 py-1 text-[11px] transition ${
                                index === stageIndex
                                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                                    : index < stageIndex
                                      ? 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                                      : 'text-zinc-400 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:bg-zinc-800'
                            }`}
                        >
                            {index + 1}. {item.title}
                        </button>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function StagePanel({ stage, sources }: { stage: Stage; sources: Record<string, string> }) {
    return (
        <section className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:grid-cols-[1fr_1.1fr] lg:p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-col gap-4">
                <span
                    className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                        stage.station === 'worker'
                            ? 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800'
                            : stage.direction === 'in'
                              ? 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:ring-sky-800'
                              : 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:ring-emerald-800'
                    }`}
                >
                    {stage.station === 'worker'
                        ? 'In the background'
                        : stage.direction === 'in'
                          ? '→ Request on its way in'
                          : '← Response on its way back'}
                </span>
                <h2 className="font-semibold tracking-tight text-3xl leading-tight">{stage.title}</h2>
                <p className="text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <InlineCode text={stage.body} />
                </p>
                {stage.steps && (
                    <ol className="flex flex-wrap items-center gap-1.5">
                        {stage.steps.map((step, index) => (
                            <li key={step} className="flex items-center gap-1.5">
                                <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                    {step}
                                </span>
                                {index < stage.steps!.length - 1 && (
                                    <span className="text-zinc-300 dark:text-zinc-600">→</span>
                                )}
                            </li>
                        ))}
                    </ol>
                )}
                {stage.php && (
                    <div className="flex flex-col gap-1 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-100">
                        <span className="text-[11px] font-semibold tracking-wide uppercase opacity-70">
                            In PHP Laravel
                        </span>
                        <span className="text-sm leading-relaxed">{stage.php}</span>
                    </div>
                )}
            </div>

            {stage.code && sources[stage.code.file] ? (
                <Excerpt file={stage.code.file} source={sources[stage.code.file]} find={stage.code.find} />
            ) : (
                <div className="flex items-center justify-center rounded-xl border border-dashed border-zinc-200 p-6 text-sm text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
                    No file of yours runs at this step: it happens in the browser or inside the framework.
                </div>
            )}
        </section>
    );
}

function Excerpt({ file, source, find }: { file: string; source: string; find: string }) {
    const lines = source.replace(/\n$/, '').split('\n');
    const hit = lines.findIndex((line) => line.includes(find));
    const start = Math.max(0, hit - 4);
    const end = Math.min(lines.length, hit === -1 ? 10 : hit + 5);

    return (
        <div className="flex min-w-0 flex-col gap-2">
            <Link
                href={`/learn/structure?file=${encodeURIComponent(file)}`}
                className="w-fit font-mono text-xs text-zinc-500 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-600 dark:hover:text-zinc-100"
                title="Open in lesson 1"
            >
                {file}
            </Link>
            <div className="overflow-auto rounded-xl bg-[#040b12] py-3 font-mono text-[12.5px] leading-6 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                {lines.slice(start, end).map((text, offset) => {
                    const number = start + offset + 1;
                    return (
                        <div key={number} className={`flex ${number === hit + 1 ? 'bg-orange-500/25' : ''}`}>
                            <span className="w-12 shrink-0 pr-4 text-right text-zinc-600 select-none">{number}</span>
                            <span className="pr-4 whitespace-pre text-zinc-100">{text || ' '}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

interface LiveResult {
    status: number;
    ms: number;
    type: string;
    body: string;
}

function LiveRequest({ journey }: { journey: JourneyData }) {
    const { version } = usePage();
    const [result, setResult] = useState<LiveResult | null>(null);
    const [sending, setSending] = useState(false);

    const send = async () => {
        setSending(true);
        const headers: Record<string, string> =
            journey.live.headers === 'inertia'
                ? { 'X-Inertia': 'true', 'X-Inertia-Version': version ?? '', 'X-Requested-With': 'XMLHttpRequest' }
                : { Accept: 'application/json' };

        const started = performance.now();
        try {
            const response = await fetch(journey.url, { method: journey.method, headers });
            const text = await response.text();
            let body = text;
            try {
                body = JSON.stringify(JSON.parse(text), null, 2);
            } catch {
                // Not JSON: show the text as it came.
            }
            setResult({
                status: response.status,
                ms: Math.round(performance.now() - started),
                type: response.headers.get('content-type') ?? '',
                body: body.length > 4000 ? `${body.slice(0, 4000)}\n…` : body,
            });
        } finally {
            setSending(false);
        }
    };

    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <h2 className="text-lg font-semibold">Try it for real</h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        <InlineCode text={journey.live.note} />
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void send()}
                    disabled={sending}
                    className="rounded-lg bg-magic px-4 py-2 font-mono text-sm font-medium text-white disabled:opacity-50"
                >
                    {sending ? 'Sending…' : `Send ${journey.method} ${journey.url}`}
                </button>
            </div>
            {result && (
                <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap gap-2 text-xs">
                        <span
                            className={`rounded-full px-2.5 py-0.5 font-semibold ${
                                result.status < 400
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                            }`}
                        >
                            {result.status}
                        </span>
                        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            {result.ms} ms round trip
                        </span>
                        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            {result.type}
                        </span>
                    </div>
                    <pre className="max-h-96 overflow-auto rounded-xl bg-[#040b12] p-4 font-mono text-[12px] leading-5 text-zinc-100 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                        {result.body}
                    </pre>
                </div>
            )}
        </section>
    );
}
