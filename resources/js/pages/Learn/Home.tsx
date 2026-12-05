import { Link } from '@inertiajs/react';

import LearnHeader from '@/learn/LearnHeader';
import Practice from '@/learn/Practice';

const lessons = [
    {
        href: '/learn/structure',
        title: 'File structure',
        text: 'A colour-coded map of every file in this app, what it does, and its PHP Laravel twin.',
        kind: 'Explore',
    },
    {
        href: '/learn/journey',
        title: 'A request’s journey',
        text: 'Follow one request through the kernel, router, middleware and handler, step by step.',
        kind: 'Animated',
    },
    {
        href: '/learn/jobs',
        title: 'Background jobs',
        text: 'Dispatch jobs and watch the real queue tables as the worker runs, retries and fails them.',
        kind: 'Live',
    },
    {
        href: '/learn/models',
        title: 'Models & database',
        text: 'One row as a Rust struct, a table and JSON, plus queries with the SQL they generate.',
        kind: 'Live',
    },
    {
        href: '/learn/forms',
        title: 'Forms & validation',
        text: 'Break a real sign-up form on purpose and see which rule caught it, and what the server did.',
        kind: 'Hands-on',
    },
    {
        href: '/learn/auth',
        title: 'Logging in',
        text: 'Cookie → session → user: watch the chain change as you log in, out, and hit a locked door.',
        kind: 'Hands-on',
    },
    {
        href: '/learn/rust',
        title: 'Rust for PHP developers',
        text: 'Eight ideas, each with the PHP you know, the compiler error you’ll meet, and examples from this app.',
        kind: 'Concepts',
    },
    {
        href: '/learn/project',
        title: 'Final project: Notes',
        text: 'A real feature built with everything above, file by file, then four changes to make yourself.',
        kind: 'Build',
    },
];

const video = '/video/learn-laravel-rust-request-lifecycle';

export default function Home({ transcript }: { transcript: string }) {
    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={0} />

            <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-14 px-6 py-14">
                <section className="flex flex-col items-start gap-5">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">
                        Learn Laravel Rust
                    </span>
                    <h1 className="max-w-4xl font-semibold tracking-tight text-6xl leading-[1.02]">
                        Learn the framework by taking this app apart.
                    </h1>
                    <p className="max-w-2xl text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        Eight visual lessons, built into the app they teach. Every file, table and line of code you see
                        is read live from this project, so nothing is a screenshot and nothing goes stale.{' '}
                        <a
                            href="https://github.com/spacemagic-dev/learn-laravel-rust"
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-primary underline-offset-4 hover:underline"
                        >
                            Fork it on GitHub
                        </a>{' '}
                        and show us what you build.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/learn/structure"
                            className="rounded-lg bg-magic px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
                        >
                            Start with lesson 1 →
                        </Link>
                        <Link
                            href="/notes"
                            className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-semibold hover:border-zinc-500 dark:border-zinc-700 dark:hover:border-zinc-500"
                        >
                            Open Notes, the app you’ll build
                        </Link>
                    </div>
                    <figure className="mt-4 flex w-full max-w-5xl flex-col gap-3">
                        <video
                            className="aspect-video w-full rounded-2xl border border-zinc-200 bg-[#060d14] shadow-xl dark:border-zinc-800"
                            src={`${video}.mp4`}
                            poster={`${video}.jpg`}
                            title="Follow one request through Laravel Rust"
                            autoPlay
                            muted
                            loop
                            playsInline
                            controls
                            preload="metadata"
                        >
                            <track kind="captions" src={`${video}.en.vtt`} srcLang="en" label="English" default />
                        </video>
                        <figcaption className="text-sm text-zinc-500 dark:text-zinc-400">
                            <details>
                                <summary className="cursor-pointer hover:text-zinc-800 dark:hover:text-zinc-200">
                                    Read the transcript
                                </summary>
                                <p className="mt-2 max-w-3xl leading-relaxed">{transcript}</p>
                            </details>
                        </figcaption>
                    </figure>
                </section>

                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold">The course</h2>
                    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {lessons.map((lesson, index) => {
                            const last = index === lessons.length - 1;
                            return (
                                <li key={lesson.href} className={last ? 'sm:col-span-2 lg:col-span-1' : ''}>
                                    <Link
                                        href={lesson.href}
                                        className={`group flex h-full flex-col gap-3 rounded-2xl border p-5 transition ${
                                            last
                                                ? 'border-primary/40 bg-primary/10 hover:border-primary'
                                                : 'border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="flex size-8 items-center justify-center rounded-full bg-magic text-sm font-bold text-white">
                                                {index + 1}
                                            </span>
                                            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                                {lesson.kind}
                                            </span>
                                        </div>
                                        <span className="text-base font-semibold">{lesson.title}</span>
                                        <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                                            {lesson.text}
                                        </span>
                                        <span className="mt-auto text-sm font-medium text-primary opacity-0 transition group-hover:opacity-100">
                                            Open →
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ol>
                </section>

                <section className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-lg font-semibold">Guides and references</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            Optional reading, for quick answers or for coming at Laravel Rust from another language.
                        </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            ['/learn/cheat-sheet', 'PHP vs Rust cheat sheet', 'Everyday Laravel tasks, side by side'],
                            ['/learn/glossary', 'Glossary', 'Rust and Laravel Rust terms, in plain words'],
                            ['/learn/for-rust-developers', 'For Rust developers', 'Axum and Tokio, with batteries'],
                            [
                                '/learn/for-javascript-developers',
                                'For JavaScript developers',
                                'From Express, Next.js and Prisma',
                            ],
                            [
                                '/learn/for-python-developers',
                                'For Python developers',
                                'From Django, FastAPI and Celery',
                            ],
                            ['/learn/infrastructure', 'What it runs on', '1 GB of memory, 69 MB used, measured'],
                            [
                                '/learn/is-laravel-rust-production-ready',
                                'Is it production-ready?',
                                'What’s solid, what’s missing, when to wait',
                            ],
                            [
                                '/learn/migrate-laravel-php-to-rust',
                                'Migrating from Laravel PHP',
                                'A step-by-step plan, one piece at a time',
                            ],
                        ].map(([href, title, text]) => (
                            <Link
                                key={href}
                                href={href}
                                className="flex flex-col gap-1 rounded-2xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                            >
                                <span className="text-sm font-semibold">{title}</span>
                                <span className="text-xs text-zinc-500 dark:text-zinc-400">{text}</span>
                            </Link>
                        ))}
                    </div>
                </section>

                <Practice
                    quizzes={['laravel-rust', 'rust', 'php', 'node', 'cloud']}
                    title="Practice quizzes"
                    body="Free multiple-choice quizzes on LeetTrivia, with an explanation for every answer. Good for checking what stuck after each lesson."
                />

                <section className="flex flex-col items-start gap-5 rounded-2xl border border-zinc-200 bg-white p-6 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900">
                    <img
                        src="/team/vlad.webp"
                        alt="Photo of Vlad Balan"
                        width={80}
                        height={80}
                        loading="lazy"
                        className="size-20 shrink-0 rounded-full"
                    />
                    <div className="flex flex-col gap-1.5">
                        <h2 className="text-lg font-semibold">Who made this</h2>
                        <p className="max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            Written by Vlad Balan, a full-stack engineer and architect shipping apps since 2010, and
                            founder of Space Magic, the studio behind 50+ web and mobile projects since 2014. Every
                            lesson is checked against the official docs for Laravel Rust 0.1.4.
                        </p>
                        <Link href="/about" className="text-sm font-semibold text-primary hover:underline">
                            About the author, and why you can trust this course →
                        </Link>
                    </div>
                </section>

                <section className="grid gap-3 sm:grid-cols-3">
                    {[
                        ['Built for visual learners', 'Maps, animations and live boards instead of walls of text.'],
                        ['Coming from PHP?', 'Every lesson puts the PHP Laravel way next to the Rust one.'],
                        ['Nothing to set up', 'The lessons run inside this app. Change the code and they change too.'],
                    ].map(([title, text]) => (
                        <div
                            key={title}
                            className="flex flex-col gap-1 rounded-2xl border border-dashed border-zinc-300 p-5 dark:border-zinc-700"
                        >
                            <span className="text-sm font-semibold">{title}</span>
                            <span className="text-sm text-zinc-600 dark:text-zinc-400">{text}</span>
                        </div>
                    ))}
                </section>
            </main>
        </div>
    );
}
