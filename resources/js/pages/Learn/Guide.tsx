import { Link } from '@inertiajs/react';

import { InlineCode } from '@/learn/FileDetail';
import LearnHeader from '@/learn/LearnHeader';
import Practice, { type Quiz } from '@/learn/Practice';

interface Code {
    label: string;
    code: string;
}

type Block =
    | { type: 'text'; title?: string; body: string[] }
    | { type: 'map'; title: string; from: string; rows: [string, string, string?][] }
    | { type: 'compare'; title: string; left: Code; right: Code; note?: string }
    | { type: 'cheats'; title: string; lesson?: string; rows: { task: string; php: string; rust: string }[] }
    | { type: 'terms'; items: { term: string; definition: string; php?: string; lesson?: string }[] }
    | { type: 'path'; title: string; steps: { href: string; title: string; why: string }[] }
    | { type: 'faq'; title?: string; items: { q: string; a: string }[] }
    | { type: 'stats'; items: { value: string; label: string }[] }
    | { type: 'specs'; title: string; rows: [string, string, string?][] }
    | { type: 'checklist'; title: string; columns: { label: string; tone: 'yes' | 'no'; items: string[] }[] }
    | { type: 'steps'; title: string; items: { title: string; body: string }[] }
    | { type: 'cta'; title: string; body: string; label: string; href: string }
    | { type: 'practice'; title?: string; body?: string; quizzes: Quiz[] }
    | {
          type: 'people';
          title: string;
          items: {
              name: string;
              role: string;
              note?: string;
              image: string;
              since: number;
              bio: string;
              skills: string[];
              links: { label: string; href: string }[];
          }[];
      };

interface Guide {
    path: string;
    eyebrow: string;
    h1: string;
    intro: string;
    updated: string;
    blocks: Block[];
    related: { href: string; label: string }[];
}

const lessonTitles: Record<string, string> = {
    '/learn/structure': 'Lesson 1: File structure',
    '/learn/journey': 'Lesson 2: A request’s journey',
    '/learn/jobs': 'Lesson 3: Background jobs',
    '/learn/models': 'Lesson 4: Models & database',
    '/learn/forms': 'Lesson 5: Forms & validation',
    '/learn/auth': 'Lesson 6: Logging in',
    '/learn/rust': 'Lesson 7: Rust for PHP devs',
    '/learn/project': 'Lesson 8: Final project',
};

const anchor = (text: string) =>
    text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

export default function GuidePage({ guide }: { guide: Guide }) {
    const sections = guide.blocks.flatMap((block) => (block.type === 'cheats' ? [block.title] : []));
    const terms = guide.blocks.find((block) => block.type === 'terms');

    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={0} />

            <main className="mx-auto flex w-full min-w-0 max-w-5xl flex-col gap-12 px-6 py-12">
                <header className="flex flex-col gap-4">
                    <nav className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
                            Learn Laravel Rust
                        </Link>
                        <span>/</span>
                        <span>{guide.eyebrow}</span>
                    </nav>
                    <h1 className="max-w-4xl text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
                        {guide.h1}
                    </h1>
                    <p className="max-w-3xl text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        <InlineCode text={guide.intro} />
                    </p>
                    <span className="text-xs text-zinc-400 dark:text-zinc-500">{guide.updated}</span>
                    {sections.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {sections.map((title) => (
                                <a
                                    key={title}
                                    href={`#${anchor(title)}`}
                                    className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                                >
                                    {title}
                                </a>
                            ))}
                        </div>
                    )}
                    {terms?.type === 'terms' && <Letters items={terms.items.map((item) => item.term)} />}
                </header>

                {guide.blocks.map((block, index) => (
                    <BlockView key={index} block={block} />
                ))}

                {guide.related.length > 0 && (
                    <section className="flex flex-col gap-3 border-t border-zinc-200 pt-8 dark:border-zinc-800">
                        <h2 className="text-lg font-semibold">Keep learning</h2>
                        <div className="flex flex-wrap gap-2">
                            {guide.related.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                                >
                                    {link.label} →
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

function Letters({ items }: { items: string[] }) {
    const letters = [...new Set(items.map((term) => term[0].toUpperCase()))].sort();
    return (
        <div className="flex flex-wrap gap-1">
            {letters.map((letter) => (
                <a
                    key={letter}
                    href={`#letter-${letter}`}
                    className="flex size-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-sm font-semibold hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                >
                    {letter}
                </a>
            ))}
        </div>
    );
}

function BlockView({ block }: { block: Block }) {
    switch (block.type) {
        case 'text':
            return (
                <section className="flex max-w-3xl flex-col gap-3">
                    {block.title && <h2 className="text-2xl font-semibold tracking-tight">{block.title}</h2>}
                    {block.body.map((paragraph, index) => (
                        <p key={index} className="text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                            <InlineCode text={paragraph} />
                        </p>
                    ))}
                </section>
            );
        case 'map':
            return (
                <section className="flex flex-col gap-3">
                    <h2 className="text-2xl font-semibold tracking-tight">{block.title}</h2>
                    <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase dark:bg-zinc-900 dark:text-zinc-400">
                                <tr>
                                    <th className="px-4 py-2.5 font-semibold">{block.from}</th>
                                    <th className="px-4 py-2.5 font-semibold">Laravel Rust</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200 bg-white dark:divide-zinc-800 dark:bg-zinc-950">
                                {block.rows.map(([from, to, note]) => (
                                    <tr key={from}>
                                        <td className="px-4 py-3 align-top font-medium">
                                            <InlineCode text={from} />
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <div className="text-zinc-800 dark:text-zinc-200">
                                                <InlineCode text={to} />
                                            </div>
                                            {note && (
                                                <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                                    <InlineCode text={note} />
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            );
        case 'compare':
            return (
                <section className="flex flex-col gap-3">
                    <h2 className="text-2xl font-semibold tracking-tight">{block.title}</h2>
                    <div className="grid gap-3 md:grid-cols-2">
                        <CodeBox code={block.left} tone="theirs" />
                        <CodeBox code={block.right} tone="rust" />
                    </div>
                    {block.note && (
                        <p className="max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            <InlineCode text={block.note} />
                        </p>
                    )}
                </section>
            );
        case 'cheats':
            return (
                <section id={anchor(block.title)} className="flex scroll-mt-20 flex-col gap-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="text-2xl font-semibold tracking-tight">{block.title}</h2>
                        {block.lesson && lessonTitles[block.lesson] && (
                            <Link href={block.lesson} className="text-sm font-medium text-primary hover:underline">
                                See it working: {lessonTitles[block.lesson]} →
                            </Link>
                        )}
                    </div>
                    <div className="flex flex-col divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
                        <div className="hidden gap-3 bg-zinc-50 px-4 py-2 text-[11px] font-semibold tracking-wide uppercase md:grid md:grid-cols-[11rem_1fr_1fr] dark:bg-zinc-900">
                            <span className="text-zinc-500 dark:text-zinc-400">Task</span>
                            <span className="text-indigo-600 dark:text-indigo-400">PHP Laravel</span>
                            <span className="text-orange-600 dark:text-orange-400">Laravel Rust</span>
                        </div>
                        {block.rows.map((row) => (
                            <div key={row.task} className="grid gap-3 p-4 md:grid-cols-[11rem_1fr_1fr]">
                                <span className="text-sm font-medium">{row.task}</span>
                                <Snippet label="PHP Laravel" code={row.php} tone="theirs" />
                                <Snippet label="Laravel Rust" code={row.rust} tone="rust" />
                            </div>
                        ))}
                    </div>
                </section>
            );
        case 'terms': {
            const sorted = [...block.items].sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
            let previous = '';
            return (
                <section className="flex flex-col">
                    <dl className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
                        {sorted.map((item) => {
                            const letter = item.term[0].toUpperCase();
                            const first = letter !== previous;
                            previous = letter;
                            return (
                                <div
                                    key={item.term}
                                    id={first ? `letter-${letter}` : undefined}
                                    className="grid scroll-mt-20 gap-2 py-5 md:grid-cols-[13rem_1fr]"
                                >
                                    <dt
                                        id={anchor(item.term)}
                                        className="scroll-mt-20 font-mono text-[15px] font-semibold"
                                    >
                                        {item.term}
                                    </dt>
                                    <dd className="flex flex-col gap-2">
                                        <p className="text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                                            <InlineCode text={item.definition} />
                                        </p>
                                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                                            {item.php && (
                                                <span>
                                                    <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                                                        In PHP:{' '}
                                                    </span>
                                                    <InlineCode text={item.php} />
                                                </span>
                                            )}
                                            {item.lesson && lessonTitles[item.lesson] && (
                                                <Link
                                                    href={item.lesson}
                                                    className="font-medium text-primary hover:underline"
                                                >
                                                    {lessonTitles[item.lesson]} →
                                                </Link>
                                            )}
                                        </div>
                                    </dd>
                                </div>
                            );
                        })}
                    </dl>
                </section>
            );
        }
        case 'path':
            return (
                <section className="flex flex-col gap-3">
                    <h2 className="text-2xl font-semibold tracking-tight">{block.title}</h2>
                    <ol className="grid gap-3 sm:grid-cols-2">
                        {block.steps.map((step, index) => (
                            <li key={step.href}>
                                <Link
                                    href={step.href}
                                    className="flex h-full gap-3 rounded-2xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                                >
                                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-magic text-xs font-bold text-white">
                                        {index + 1}
                                    </span>
                                    <span className="flex flex-col gap-1">
                                        <span className="text-sm font-semibold">{step.title}</span>
                                        <span className="text-sm text-zinc-600 dark:text-zinc-400">
                                            <InlineCode text={step.why} />
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ol>
                </section>
            );
        case 'stats':
            return (
                <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {block.items.map((item) => (
                        <div
                            key={item.label}
                            className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <span className="bg-magic bg-clip-text text-4xl font-semibold tracking-tight text-transparent">
                                {item.value}
                            </span>
                            <span className="text-sm leading-snug text-zinc-600 dark:text-zinc-400">
                                <InlineCode text={item.label} />
                            </span>
                        </div>
                    ))}
                </section>
            );
        case 'specs':
            return (
                <section className="flex flex-col gap-3">
                    <h2 className="text-2xl font-semibold tracking-tight">{block.title}</h2>
                    <dl className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
                        {block.rows.map(([label, value, note]) => (
                            <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr]">
                                <dt className="text-sm text-zinc-500 dark:text-zinc-400">{label}</dt>
                                <dd className="flex flex-col gap-0.5">
                                    <span className="text-sm font-semibold">
                                        <InlineCode text={value} />
                                    </span>
                                    {note && (
                                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                            <InlineCode text={note} />
                                        </span>
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
            );
        case 'checklist':
            return (
                <section className="flex flex-col gap-3">
                    <h2 className="text-2xl font-semibold tracking-tight">{block.title}</h2>
                    <div className="grid gap-3 md:grid-cols-2">
                        {block.columns.map((column) => (
                            <div
                                key={column.label}
                                className={`flex flex-col gap-3 rounded-2xl border p-5 ${
                                    column.tone === 'yes'
                                        ? 'border-emerald-300/60 bg-emerald-50 dark:border-emerald-800/60 dark:bg-emerald-950/30'
                                        : 'border-amber-300/60 bg-amber-50 dark:border-amber-800/60 dark:bg-amber-950/30'
                                }`}
                            >
                                <span className="text-sm font-semibold">{column.label}</span>
                                <ul className="flex flex-col gap-2">
                                    {column.items.map((item) => (
                                        <li
                                            key={item}
                                            className="flex gap-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
                                        >
                                            <span
                                                className={
                                                    column.tone === 'yes' ? 'text-emerald-600' : 'text-amber-600'
                                                }
                                            >
                                                {column.tone === 'yes' ? '✓' : '–'}
                                            </span>
                                            <span>
                                                <InlineCode text={item} />
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>
            );
        case 'steps':
            return (
                <section className="flex flex-col gap-4">
                    <h2 className="text-2xl font-semibold tracking-tight">{block.title}</h2>
                    <ol className="flex flex-col gap-3">
                        {block.items.map((item, index) => (
                            <li
                                key={item.title}
                                className="flex gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-magic text-sm font-bold text-white">
                                    {index + 1}
                                </span>
                                <div className="flex flex-col gap-1.5">
                                    <span className="text-base font-semibold">{item.title}</span>
                                    <p className="text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                                        <InlineCode text={item.body} />
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            );
        case 'people':
            return (
                <section className="flex flex-col gap-4">
                    <h2 className="text-2xl font-semibold tracking-tight">{block.title}</h2>
                    <div className="grid gap-4 md:grid-cols-3">
                        {block.items.map((person, index) => (
                            <article
                                key={person.name}
                                className={`flex flex-col gap-3 rounded-2xl border bg-white p-5 dark:bg-zinc-900 ${
                                    index === 0
                                        ? 'border-primary/50 md:col-span-3 md:flex-row md:gap-6'
                                        : 'border-zinc-200 dark:border-zinc-800'
                                }`}
                            >
                                <img
                                    src={person.image}
                                    alt={`Photo of ${person.name}`}
                                    width={index === 0 ? 112 : 72}
                                    height={index === 0 ? 112 : 72}
                                    loading="lazy"
                                    className={`shrink-0 rounded-full ${index === 0 ? 'size-28' : 'size-18'}`}
                                />
                                <div className="flex flex-col gap-2">
                                    <div className="flex flex-col">
                                        <h3 className="text-lg font-semibold">{person.name}</h3>
                                        <span className="text-sm text-zinc-500 dark:text-zinc-400">
                                            {person.role} · building software since {person.since}
                                        </span>
                                        {person.note && (
                                            <span className="mt-1 text-xs font-semibold tracking-wide text-primary uppercase">
                                                {person.note}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                                        {person.bio}
                                    </p>
                                    {person.skills.length > 0 && (
                                        <ul className="flex flex-wrap gap-1.5">
                                            {person.skills.map((skill) => (
                                                <li
                                                    key={skill}
                                                    className="rounded-full bg-black/5 px-2.5 py-0.5 text-xs dark:bg-white/10"
                                                >
                                                    {skill}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    <div className="flex gap-3 text-sm">
                                        {person.links.map((link) => (
                                            <a
                                                key={link.href}
                                                href={link.href}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="font-medium text-primary underline-offset-2 hover:underline"
                                            >
                                                {link.label} →
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            );
        case 'practice':
            return <Practice quizzes={block.quizzes} title={block.title} body={block.body} />;
        case 'cta':
            return (
                <section className="flex flex-col items-start gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-6">
                    <h2 className="text-xl font-semibold tracking-tight">{block.title}</h2>
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                        {block.body}
                    </p>
                    <a
                        href={block.href}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg bg-magic px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
                    >
                        {block.label} →
                    </a>
                </section>
            );
        case 'faq':
            return (
                <section className="flex flex-col gap-3">
                    <h2 className="text-2xl font-semibold tracking-tight">{block.title ?? 'Questions'}</h2>
                    <div className="flex flex-col gap-2">
                        {block.items.map((item) => (
                            <details
                                key={item.q}
                                className="group rounded-2xl border border-zinc-200 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <summary className="cursor-pointer list-none text-[15px] font-semibold">
                                    <span className="mr-2 inline-block text-primary transition group-open:rotate-90">
                                        ›
                                    </span>
                                    {item.q}
                                </summary>
                                <p className="mt-3 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                                    <InlineCode text={item.a} />
                                </p>
                            </details>
                        ))}
                    </div>
                </section>
            );
    }
}

function CodeBox({ code, tone }: { code: Code; tone: 'theirs' | 'rust' }) {
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <span
                className={`text-[11px] font-semibold tracking-wide uppercase ${tone === 'rust' ? 'text-orange-600 dark:text-orange-400' : 'text-indigo-600 dark:text-indigo-400'}`}
            >
                {code.label}
            </span>
            <pre className="h-full overflow-x-auto rounded-xl bg-[#040b12] p-4 font-mono text-[12.5px] leading-5 text-zinc-100 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                {code.code}
            </pre>
        </div>
    );
}

function Snippet({ label, code, tone }: { label: string; code: string; tone: 'theirs' | 'rust' }) {
    return (
        <div className="flex min-w-0 flex-col gap-1">
            <span
                className={`text-[10px] font-semibold tracking-wide uppercase md:hidden ${tone === 'rust' ? 'text-orange-600 dark:text-orange-400' : 'text-indigo-600 dark:text-indigo-400'}`}
            >
                {label}
            </span>
            <pre
                className={`overflow-x-auto rounded-lg px-3 py-2 font-mono text-[12px] leading-5 ${
                    tone === 'rust'
                        ? 'bg-orange-50/70 text-orange-950 dark:bg-orange-950/30 dark:text-orange-100'
                        : 'bg-indigo-50/70 text-indigo-950 dark:bg-indigo-950/30 dark:text-indigo-100'
                }`}
            >
                {code}
            </pre>
        </div>
    );
}
