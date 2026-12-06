import { Link } from '@inertiajs/react';
import { useState } from 'react';

import { InlineCode } from '@/learn/FileDetail';
import LearnHeader from '@/learn/LearnHeader';
import Practice from '@/learn/Practice';

interface Props {
    status: { migrated: boolean; notes: number; user: string | null };
    sources: Record<string, string>;
}

interface Step {
    title: string;
    lessons: number[];
    files: { path: string; highlight: string[]; window?: boolean }[];
    points: string[];
}

const lessonLinks: Record<number, { title: string; href: string }> = {
    1: { title: 'File structure', href: '/learn/structure' },
    2: { title: 'A request’s journey', href: '/learn/journey' },
    3: { title: 'Background jobs', href: '/learn/jobs' },
    4: { title: 'Models & database', href: '/learn/models' },
    5: { title: 'Forms & validation', href: '/learn/forms' },
    6: { title: 'Logging in', href: '/learn/auth' },
    7: { title: 'Rust for PHP devs', href: '/learn/rust' },
};

const steps: Step[] = [
    {
        title: 'Create the table',
        lessons: [4],
        files: [
            {
                path: 'database/migrations/2026_12_02_000000_create_notes_table.rs',
                highlight: ['foreign_id', 'nullable'],
            },
        ],
        points: [
            '`foreign_id("user_id")` stores which user owns each note.',
            '`word_count` is nullable because nobody knows it yet when the note is saved: the job fills it in later.',
            'Run it with `laravel migrate`. While `laravel dev` is running, use `cargo run --target-dir target/test -- migrate` so it doesn’t fight the running server over the same build.',
        ],
    },
    {
        title: 'Describe a note as a model',
        lessons: [4, 1, 7],
        files: [
            { path: 'src/models/note.rs', highlight: ['#[model]', 'Option<i64>'] },
            { path: 'src/models/mod.rs', highlight: ['note'] },
        ],
        points: [
            'One field per column. `Option<i64>` matches the nullable `word_count`.',
            'Two lines in mod.rs make the file part of the app: forget them and Rust silently ignores note.rs.',
        ],
    },
    {
        title: 'Add routes, logged-in users only',
        lessons: [2, 6],
        files: [{ path: 'src/routes/web.rs', highlight: ['Authenticate', 'notes::'], window: true }],
        points: [
            'All three routes sit inside the `Authenticate` group, so guests are sent to log in first.',
            '`{note}` in the URL becomes a loaded `Note` in the handler (route model binding), or a 404 if it doesn’t exist.',
        ],
    },
    {
        title: 'Write the handlers',
        lessons: [2, 5, 6, 3],
        files: [
            {
                path: 'src/http/handlers/notes.rs',
                highlight: [
                    '#[validate(authenticated)]',
                    'Authenticated<User>',
                    'Valid<StoreNote>',
                    '.dispatch()',
                    'note.user_id != user.id',
                ],
            },
            { path: 'src/http/handlers/mod.rs', highlight: ['notes'] },
        ],
        points: [
            '`index` loads only the logged-in user’s notes.',
            '`store` validates the form (`StoreNote`), saves the note with the user’s ID, and queues `CountWords`.',
            '`destroy` refuses to delete someone else’s note, answering 404 so it doesn’t even confirm the note exists.',
        ],
    },
    {
        title: 'Count words in the background',
        lessons: [3, 4],
        files: [
            { path: 'src/jobs/count_words.rs', highlight: ['pub note: Note', 'update!'] },
            { path: 'src/jobs/mod.rs', highlight: ['count_words', 'CountWords'] },
        ],
        points: [
            'The job holds the `Note` itself; only its ID is stored in the queue, and the worker reloads it fresh.',
            '`update!` writes just the changed column plus `updated_at`.',
        ],
    },
    {
        title: 'Build the page',
        lessons: [2, 5],
        files: [
            {
                path: 'resources/js/pages/Notes/Index.tsx',
                highlight: ['<Form', 'router.reload', 'counting words'],
                window: true,
            },
        ],
        points: [
            'Inertia’s `<Form>` posts to `/notes`, shows validation errors, and clears itself on success.',
            'While any note still says “counting words…”, the page re-fetches only the `notes` prop every 1.5 seconds until the job has finished.',
        ],
    },
];

const challenges = [
    {
        title: 'Edit a note',
        hint: 'Add `GET /notes/{note}/edit` and `PUT /notes/{note}`. Reuse `StoreNote` for validation and `update!` to save. Don’t forget the same ownership check as `destroy`.',
        lessons: [4, 5],
    },
    {
        title: 'Pin notes to the top',
        hint: 'Write a new migration that adds a `pinned` boolean (migrations only go forward, so don’t edit the old one). Add `pub pinned: bool` to the model and order by it first.',
        lessons: [4],
    },
    {
        title: 'Show your note count everywhere',
        hint: 'Count the user’s notes in `HandleInertiaRequests::share` so every page receives it as a prop.',
        lessons: [2, 6],
    },
    {
        title: 'Estimate reading time',
        hint: 'Add a nullable `reading_minutes` column and have `CountWords` fill it too (about 200 words a minute).',
        lessons: [3, 4],
    },
];

export default function Project({ status, sources }: Props) {
    const [open, setOpen] = useState(0);

    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={8} />

            <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-12 px-6 py-10">
                <section className="flex flex-col gap-4">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">
                        Lesson 8 · Final project
                    </span>
                    <h1 className="max-w-3xl font-semibold tracking-tight text-5xl leading-[1.05]">
                        A real feature: Notes
                    </h1>
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        Not a demo: a working part of your app, built with everything from lessons 1 to 7. Below is
                        every file it took, in the order you’d write them, with the lessons each one uses. Then it’s
                        your turn.
                    </p>
                </section>

                <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <StatusCard
                        ok={status.migrated}
                        label="notes table"
                        value={status.migrated ? 'migrated' : 'not migrated yet'}
                    />
                    <StatusCard
                        ok={status.user !== null}
                        label="logged in"
                        value={status.user ?? 'no: you’ll be sent to log in'}
                    />
                    <StatusCard ok={status.notes > 0} label="notes saved" value={`${status.notes}`} />
                    <Link
                        href="/notes"
                        className="flex flex-col justify-center gap-1 rounded-2xl bg-magic p-5 text-white transition hover:brightness-110"
                    >
                        <span className="text-lg font-semibold">Open Notes →</span>
                        <span className="text-xs opacity-85">/notes</span>
                    </Link>
                </section>

                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold">How it was built, in six steps</h2>
                    <ol className="flex flex-col gap-3">
                        {steps.map((step, index) => (
                            <li
                                key={step.title}
                                className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpen(open === index ? -1 : index)}
                                    className="flex w-full items-center gap-4 p-4 text-left"
                                >
                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-magic text-sm font-bold text-white">
                                        {index + 1}
                                    </span>
                                    <span className="grow font-semibold">{step.title}</span>
                                    <span className="hidden flex-wrap gap-1 sm:flex">
                                        {step.files.map((file) => (
                                            <code
                                                key={file.path}
                                                className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                                            >
                                                {file.path.split('/').pop()}
                                            </code>
                                        ))}
                                    </span>
                                    <span className="text-zinc-400">{open === index ? '▾' : '▸'}</span>
                                </button>
                                {open === index && (
                                    <div className="grid gap-5 border-t border-zinc-200 p-5 lg:grid-cols-[1fr_1.4fr] dark:border-zinc-800">
                                        <div className="flex flex-col gap-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                {step.lessons.map((lesson) => (
                                                    <Link
                                                        key={lesson}
                                                        href={lessonLinks[lesson].href}
                                                        className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                                                    >
                                                        Lesson {lesson}: {lessonLinks[lesson].title}
                                                    </Link>
                                                ))}
                                            </div>
                                            <ul className="flex flex-col gap-2">
                                                {step.points.map((point) => (
                                                    <li
                                                        key={point}
                                                        className="flex gap-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
                                                    >
                                                        <span className="text-primary">•</span>
                                                        <span>
                                                            <InlineCode text={point} />
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                            {index < steps.length - 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setOpen(index + 1)}
                                                    className="self-start rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                                                >
                                                    Next step →
                                                </button>
                                            )}
                                        </div>
                                        <div className="flex min-w-0 flex-col gap-3">
                                            {step.files.map((file) => (
                                                <Code key={file.path} {...file} source={sources[file.path] ?? ''} />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-lg font-semibold">Your turn</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            Small changes that each reuse a lesson. Try them yourself; the code above is your template.
                        </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {challenges.map((challenge, index) => (
                            <div
                                key={challenge.title}
                                className="flex flex-col gap-2 rounded-2xl border border-dashed border-zinc-300 p-5 dark:border-zinc-700"
                            >
                                <span className="flex items-center gap-2 font-semibold">
                                    <span className="font-mono text-xs text-primary">#{index + 1}</span>
                                    {challenge.title}
                                </span>
                                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                                    <InlineCode text={challenge.hint} />
                                </p>
                                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                                    Uses lesson {challenge.lessons.join(' and ')}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                <Practice
                    quizzes={['laravel-rust', 'rust', 'cloud']}
                    title="Finished? Test yourself"
                    body="Free Laravel Rust, Rust and cloud quizzes on LeetTrivia, with an explanation for every answer."
                />
            </main>
        </div>
    );
}

function StatusCard({ ok, label, value }: { ok: boolean; label: string; value: string }) {
    return (
        <div
            className={`flex flex-col gap-1 rounded-2xl border p-5 ${
                ok
                    ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/30'
                    : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
            }`}
        >
            <span className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                {ok ? '✓' : '○'} {label}
            </span>
            <span className="text-sm font-medium">{value}</span>
        </div>
    );
}

/** Shows a file, highlighting matching lines; `window` shows only the area around them. */
function Code({
    path,
    source,
    highlight,
    window,
}: {
    path: string;
    source: string;
    highlight: string[];
    window?: boolean;
}) {
    const lines = source.replace(/\n$/, '').split('\n');
    const hits = new Set(
        lines.flatMap((line, index) => (highlight.some((text) => line.includes(text)) ? [index] : [])),
    );
    const visible = (index: number) => !window || [...hits].some((hit) => Math.abs(hit - index) <= 2);

    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <Link
                href={`/learn/structure?file=${encodeURIComponent(path)}`}
                className="w-fit font-mono text-xs text-zinc-500 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-600 dark:hover:text-zinc-100"
            >
                {path}
            </Link>
            <div className="max-h-[28rem] overflow-auto rounded-xl bg-[#040b12] py-2 font-mono text-[12px] leading-6 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                {lines.map((text, index) => {
                    if (!visible(index)) {
                        return visible(index - 1) ? (
                            <div key={index} className="pl-12 text-zinc-600 select-none">
                                ⋯
                            </div>
                        ) : null;
                    }
                    return (
                        <div key={index} className={`flex ${hits.has(index) ? 'bg-orange-500/25' : ''}`}>
                            <span className="w-10 shrink-0 pr-3 text-right text-zinc-600 select-none">{index + 1}</span>
                            <span className="pr-4 whitespace-pre text-zinc-100">{text || ' '}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
