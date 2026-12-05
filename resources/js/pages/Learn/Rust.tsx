import { Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import { type Concept, concepts } from '@/learn/concepts';
import { InlineCode } from '@/learn/FileDetail';
import LearnHeader from '@/learn/LearnHeader';
import Practice from '@/learn/Practice';

interface Props {
    sources: Record<string, string>;
}

interface Hit {
    file: string;
    line: number;
    text: string;
}

function findHits(sources: Record<string, string>, pattern: RegExp): Hit[] {
    const hits: Hit[] = [];
    for (const [file, source] of Object.entries(sources)) {
        source.split('\n').forEach((text, index) => {
            const trimmed = text.trim();
            if (trimmed.startsWith('//') || trimmed.startsWith('///')) return;
            if (pattern.test(text)) hits.push({ file, line: index + 1, text: trimmed });
        });
    }
    return hits;
}

export default function Rust({ sources }: Props) {
    const [index, setIndex] = useState(0);
    const concept = concepts[index];
    const counts = useMemo(() => concepts.map((item) => findHits(sources, item.pattern).length), [sources]);

    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={7} />

            <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-10 px-6 py-10">
                <section className="flex flex-col gap-4">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">Lesson 7</span>
                    <h1 className="max-w-3xl font-semibold tracking-tight text-5xl leading-[1.05]">
                        Rust for PHP developers
                    </h1>
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        Eight ideas cover most of what feels strange coming from PHP. Each one shows the PHP you know,
                        the Rust equivalent, the mistake everyone makes first and what the compiler says about it, and
                        where your own app already uses it, counted live from its {Object.keys(sources).length} Rust
                        files.
                    </p>
                </section>

                <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
                    <nav className="flex flex-col gap-1 lg:sticky lg:top-20 lg:self-start">
                        {concepts.map((item, itemIndex) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setIndex(itemIndex)}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${
                                    itemIndex === index
                                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                                        : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                }`}
                            >
                                <span
                                    className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                        item.id === 'ownership'
                                            ? 'bg-magic text-white'
                                            : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200'
                                    }`}
                                >
                                    {itemIndex + 1}
                                </span>
                                <span className="grow leading-snug">{item.title}</span>
                                <span className="font-mono text-[10px] opacity-60">{counts[itemIndex]}</span>
                            </button>
                        ))}
                        <p className="px-3 pt-2 text-[11px] text-zinc-400 dark:text-zinc-500">
                            Numbers = places in your app’s code. Red = the one genuinely new idea.
                        </p>
                    </nav>

                    <ConceptPanel
                        key={concept.id}
                        concept={concept}
                        sources={sources}
                        onNext={index < concepts.length - 1 ? () => setIndex(index + 1) : undefined}
                    />
                </div>

                <Practice
                    quizzes={['rust', 'php', 'laravel-rust']}
                    title="Make the borrow checker stick"
                    body="Free Rust quizzes on LeetTrivia, with an explanation for every answer. The PHP one is a good reminder of what you’re translating from."
                />
            </main>
        </div>
    );
}

function ConceptPanel({
    concept,
    sources,
    onNext,
}: {
    concept: Concept;
    sources: Record<string, string>;
    onNext?: () => void;
}) {
    const hits = findHits(sources, concept.pattern);

    return (
        <article className="flex min-w-0 flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <header className="flex flex-col gap-3">
                <h2 className="font-semibold tracking-tight text-4xl leading-tight">{concept.title}</h2>
                <p className="max-w-prose text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <InlineCode text={concept.idea} />
                </p>
            </header>

            <div className="grid gap-3 md:grid-cols-2">
                <CodeCard label="PHP, what you know" tone="php" code={concept.php} />
                <CodeCard label="Rust" tone="rust" code={concept.rust} />
            </div>

            {concept.id === 'ownership' && <OwnershipStepper sources={sources} />}

            <section className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                    The classic mistake
                </h3>
                <div className="grid gap-3 md:grid-cols-[1fr_1.4fr]">
                    <pre className="overflow-auto rounded-xl bg-zinc-50 p-3 font-mono text-[12.5px] leading-5 text-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                        {concept.mistake.code}
                    </pre>
                    <pre className="overflow-auto rounded-xl bg-[#040b12] p-3 font-mono text-[12px] leading-5 whitespace-pre-wrap text-rose-300 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                        {concept.mistake.error}
                    </pre>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    <InlineCode text={concept.mistake.meaning} />
                </p>
            </section>

            <section className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                    In your app: {hits.length} {concept.found}
                </h3>
                <ul className="flex flex-col gap-1">
                    {hits.slice(0, 6).map((hit) => (
                        <li key={`${hit.file}:${hit.line}`}>
                            <Link
                                href={`/learn/structure?file=${encodeURIComponent(hit.file)}`}
                                className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            >
                                <span className="shrink-0 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                                    {hit.file}:{hit.line}
                                </span>
                                <code className="truncate font-mono text-xs text-orange-800 dark:text-orange-300">
                                    {hit.text}
                                </code>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            {onNext && (
                <button
                    type="button"
                    onClick={onNext}
                    className="self-end rounded-lg bg-magic px-4 py-2 text-sm font-semibold text-white"
                >
                    Next idea →
                </button>
            )}
        </article>
    );
}

function CodeCard({ label, tone, code }: { label: string; tone: 'php' | 'rust'; code: string }) {
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <span
                className={`text-[11px] font-semibold tracking-wide uppercase ${tone === 'php' ? 'text-indigo-600 dark:text-indigo-400' : 'text-orange-600 dark:text-orange-400'}`}
            >
                {label}
            </span>
            <pre
                className={`h-full overflow-auto rounded-xl p-3 font-mono text-[12.5px] leading-5 ${
                    tone === 'php'
                        ? 'bg-indigo-50/70 text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-100'
                        : 'bg-orange-50/70 text-orange-950 dark:bg-orange-950/40 dark:text-orange-100'
                }`}
            >
                {code}
            </pre>
        </div>
    );
}

interface OwnershipStep {
    code: string;
    caption: string;
    a: 'owner' | 'moved' | 'lender';
    b: 'none' | 'owner' | 'borrow' | 'copy';
    error?: string;
}

const ownershipSteps: OwnershipStep[] = [
    {
        code: 'let a = String::from("hi");',
        caption:
            '`a` owns the text, which lives on the heap. When `a` goes away, the text is freed. No garbage collector needed.',
        a: 'owner',
        b: 'none',
    },
    {
        code: 'let b = a;',
        caption: 'Assigning moves ownership to `b`. There is only ever one owner, so `a` is now empty and unusable.',
        a: 'moved',
        b: 'owner',
    },
    {
        code: 'println!("{a}");',
        caption: 'Using `a` after the move is a compile error, so two owners can never free the same memory twice.',
        a: 'moved',
        b: 'owner',
        error: 'error[E0382]: borrow of moved value: `a`',
    },
    {
        code: 'let b = &a;',
        caption: 'Instead, `&a` lends it: `b` can read the text while `a` stays the owner. Both are usable.',
        a: 'lender',
        b: 'borrow',
    },
    {
        code: 'let b = a.clone();',
        caption:
            '`.clone()` makes a second copy on purpose. In PHP copying is invisible; in Rust you see where it costs.',
        a: 'owner',
        b: 'copy',
    },
];

function OwnershipStepper({ sources }: { sources: Record<string, string> }) {
    const [step, setStep] = useState(0);
    const current = ownershipSteps[step];
    const cloneInApp = findHits(sources, /kind: kind\.clone\(\)/)[0];

    const variable = (name: string, state: string) => (
        <div
            className={`flex h-12 w-28 items-center justify-between rounded-lg border-2 px-3 font-mono text-sm transition ${
                state === 'moved'
                    ? 'border-dashed border-zinc-300 text-zinc-400 line-through dark:border-zinc-700 dark:text-zinc-600'
                    : state === 'none'
                      ? 'border-dashed border-zinc-200 text-zinc-300 dark:border-zinc-800 dark:text-zinc-700'
                      : 'border-orange-400 bg-orange-50 text-orange-900 dark:border-orange-700 dark:bg-orange-950/40 dark:text-orange-100'
            }`}
        >
            {name}
            <span className="text-[10px] no-underline">
                {state === 'owner'
                    ? 'owns'
                    : state === 'borrow'
                      ? '&a'
                      : state === 'lender'
                        ? 'owns'
                        : state === 'copy'
                          ? 'owns'
                          : ''}
            </span>
        </div>
    );

    const heap = (label: string, visible: boolean) => (
        <div
            className={`flex h-12 w-24 items-center justify-center rounded-lg border-2 font-mono text-sm transition ${
                visible
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100'
                    : 'border-transparent text-transparent'
            }`}
        >
            {label}
        </div>
    );

    const aArrow = current.a !== 'moved';
    const bArrow = current.b === 'owner' || current.b === 'copy';

    return (
        <section className="flex flex-col gap-4 rounded-2xl border-2 border-primary/30 bg-primary/5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">Step through it</h3>
                <div className="flex gap-1">
                    {ownershipSteps.map((item, index) => (
                        <button
                            key={item.code}
                            type="button"
                            onClick={() => setStep(index)}
                            className={`size-7 rounded-full text-xs font-bold transition ${
                                index === step
                                    ? 'bg-magic text-white'
                                    : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400'
                            }`}
                        >
                            {index + 1}
                        </button>
                    ))}
                </div>
            </div>

            <pre className="rounded-lg bg-[#040b12] px-4 py-2.5 font-mono text-sm text-zinc-100 dark:bg-black/50">
                {current.code}
            </pre>

            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3">
                <span className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">Variables</span>
                <span />
                <span className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                    The text in memory
                </span>

                {variable('a', current.a)}
                <div className={`h-0.5 transition ${aArrow ? 'bg-orange-400' : 'bg-transparent'}`} />
                {heap('"hi"', current.a !== 'moved')}

                {variable('b', current.b)}
                <div className="flex items-center">
                    <div
                        className={`h-0.5 grow transition ${bArrow ? 'bg-orange-400' : current.b === 'borrow' ? 'border-t-2 border-dashed border-sky-400 bg-transparent' : 'bg-transparent'}`}
                    />
                </div>
                {current.b === 'borrow' ? (
                    <span className="w-24 font-mono text-xs text-sky-700 dark:text-sky-300">↑ borrows a</span>
                ) : (
                    heap(current.b === 'copy' ? '"hi" copy' : '"hi"', current.b === 'owner' || current.b === 'copy')
                )}
            </div>
            {current.b === 'borrow' && (
                <p className="text-xs text-sky-700 dark:text-sky-300">
                    The dashed line: b points at a, not at the text itself.
                </p>
            )}

            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                <InlineCode text={current.caption} />
            </p>
            {current.error && (
                <pre className="rounded-lg bg-[#040b12] px-4 py-2 font-mono text-xs text-rose-300 dark:bg-black/50">
                    {current.error}
                </pre>
            )}

            {cloneInApp && (
                <p className="border-t border-zinc-200 pt-3 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                    Real example:{' '}
                    <code className="font-mono text-xs text-orange-800 dark:text-orange-300">{cloneInApp.text}</code> in{' '}
                    {cloneInApp.file}:{cloneInApp.line}. The handler gives the job a clone of{' '}
                    <code className="font-mono text-xs">kind</code> because it still needs its own copy afterwards, to
                    decide whether to delay the job and to put it in the JSON response.
                </p>
            )}
        </section>
    );
}
