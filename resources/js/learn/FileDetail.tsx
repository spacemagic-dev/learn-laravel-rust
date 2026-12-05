import { type ReactNode, useEffect, useRef } from 'react';

import { layers, noteFor, readingOrder, touchLabels } from './notes';
import { type LineRef, type ProjectFile, lineCount, mentionsOf, moduleChain } from './project';

interface Props {
    path: string;
    line: number | null;
    files: Map<string, ProjectFile>;
    onSelect: (path: string, line?: number) => void;
}

export default function FileDetail({ path, line, files, onSelect }: Props) {
    const file = files.get(path);
    const note = noteFor(path);
    const style = layers[note.layer];
    const step = readingOrder.findIndex((item) => item.path === path);
    const children = [...files.values()]
        .filter((other) => other.path.startsWith(`${path}/`) && !other.path.slice(path.length + 1).includes('/'))
        .sort((a, b) => Number(b.isDir) - Number(a.isDir) || a.path.localeCompare(b.path));

    if (!file) return null;

    return (
        <article className="flex flex-col gap-5">
            <header className="flex flex-col gap-3">
                <Breadcrumbs path={path} onSelect={onSelect} />
                <h2 className="font-semibold tracking-tight text-4xl leading-tight text-zinc-900 dark:text-zinc-100">
                    {note.title}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${style.chip}`}>
                        {style.label}
                    </span>
                    <TouchMeter touch={note.touch} />
                    {!file.isDir && file.source && (
                        <span className="text-xs text-zinc-400 dark:text-zinc-500">{lineCount(file)} lines</span>
                    )}
                </div>
                <p className="max-w-prose text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <InlineCode text={note.summary} />
                </p>
            </header>

            <div className="grid gap-3 md:grid-cols-2">
                <Callout label="In PHP Laravel" tone="php">
                    {note.php ?? 'No direct equivalent.'}
                </Callout>
                {note.concept && (
                    <Callout label={`Concept: ${note.concept.name}`} tone="concept">
                        <InlineCode text={note.concept.text} />
                    </Callout>
                )}
            </div>

            <ModuleChainView path={path} files={files} onSelect={onSelect} />
            <Mentions path={path} files={files} onSelect={onSelect} />

            {file.isDir ? (
                <Children items={children} onSelect={onSelect} hiddenBecause={file.hiddenBecause} />
            ) : file.source ? (
                <SourceView source={file.source} highlight={line} />
            ) : (
                <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 p-5 text-sm text-zinc-500 dark:text-zinc-400">
                    {file.hiddenBecause}
                </div>
            )}

            {step !== -1 && <ReadingNav step={step} onSelect={onSelect} />}
        </article>
    );
}

function Breadcrumbs({ path, onSelect }: { path: string; onSelect: Props['onSelect'] }) {
    const parts = path.split('/');
    return (
        <nav className="flex flex-wrap items-center gap-1 font-mono text-xs text-zinc-400 dark:text-zinc-500">
            <span>example-app</span>
            {parts.map((part, index) => {
                const partPath = parts.slice(0, index + 1).join('/');
                const isLast = index === parts.length - 1;
                return (
                    <span key={partPath} className="flex items-center gap-1">
                        <span>/</span>
                        {isLast ? (
                            <span className="text-zinc-700 dark:text-zinc-300">{part}</span>
                        ) : (
                            <button
                                type="button"
                                onClick={() => onSelect(partPath)}
                                className="hover:text-zinc-700 dark:hover:text-zinc-300"
                            >
                                {part}
                            </button>
                        )}
                    </span>
                );
            })}
        </nav>
    );
}

function TouchMeter({ touch }: { touch: 0 | 1 | 2 | 3 }) {
    return (
        <span
            className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
            title="How often you'll edit this"
        >
            <span className="flex gap-0.5">
                {[1, 2, 3].map((level) => (
                    <span
                        key={level}
                        className={`h-2.5 w-1.5 rounded-sm ${level <= touch ? 'bg-zinc-800 dark:bg-zinc-200' : 'bg-zinc-200 dark:bg-zinc-700'}`}
                    />
                ))}
            </span>
            You’ll edit this: {touchLabels[touch].toLowerCase()}
        </span>
    );
}

function Callout({ label, tone, children }: { label: string; tone: 'php' | 'concept'; children: ReactNode }) {
    const toneClass =
        tone === 'php'
            ? 'border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
            : 'border-orange-200 dark:border-orange-900 bg-orange-50/60 dark:bg-orange-950/40 text-orange-950 dark:text-orange-100';
    return (
        <div className={`flex flex-col gap-1.5 rounded-xl border p-4 ${toneClass}`}>
            <span className="text-[11px] font-semibold tracking-wide uppercase opacity-70">{label}</span>
            <div className="text-sm leading-relaxed">{children}</div>
        </div>
    );
}

/** Renders `backticked` spans as inline code. */
export function InlineCode({ text }: { text: string }) {
    return (
        <>
            {text.split(/(`[^`]+`)/).map((part, index) =>
                part.startsWith('`') ? (
                    <code key={index} className="rounded bg-black/5 dark:bg-white/10 px-1 py-0.5 font-mono text-[12px]">
                        {part.slice(1, -1)}
                    </code>
                ) : (
                    part
                ),
            )}
        </>
    );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-2.5">
            <div className="flex items-baseline gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400 uppercase">
                    {title}
                </h3>
                {hint && <span className="text-xs text-zinc-400 dark:text-zinc-500">{hint}</span>}
            </div>
            {children}
        </section>
    );
}

function ModuleChainView({
    path,
    files,
    onSelect,
}: {
    path: string;
    files: Map<string, ProjectFile>;
    onSelect: Props['onSelect'];
}) {
    const chain = moduleChain(path, files);
    const title = 'How Rust finds this file';

    switch (chain.kind) {
        case 'not-rust':
            return null;
        case 'root':
            return (
                <Section title={title}>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        {chain.role === 'binary'
                            ? 'This is where the program starts. Cargo looks for src/main.rs automatically; nothing declares it.'
                            : 'This is the root of the `app` library. Cargo finds src/lib.rs automatically, and every other file in src/ hangs off the mod lines in here.'}
                    </p>
                </Section>
            );
        case 'test':
            return (
                <Section title={title}>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        Cargo compiles every file in tests/ as its own program, automatically. It reaches your code
                        through the library, written <code className="font-mono text-xs">app::…</code>.
                    </p>
                </Section>
            );
        case 'migration':
            return (
                <Section title={title}>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        Not a module: the <code className="font-mono text-xs">migrations!("database/migrations")</code>{' '}
                        macro in src/app.rs reads this folder when compiling and builds every file into the program.
                    </p>
                </Section>
            );
        case 'missing':
            return (
                <Section title={title}>
                    <div className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-900 dark:text-red-200">
                        Nothing declares this file, so Rust ignores it completely. Add a{' '}
                        <code className="font-mono text-xs">mod</code> line to{' '}
                        {chain.expectedIn.join(' or ') || 'its parent module'}.
                    </div>
                </Section>
            );
        case 'declared': {
            const steps = [...chain.steps].reverse();
            return (
                <Section title={title} hint="click a step to see the line">
                    <ol className="flex flex-col">
                        <li>
                            <ChainStep path={steps[0].path} label="crate root" onSelect={onSelect} />
                        </li>
                        {steps.map((step, index) => (
                            <li key={`${step.path}:${step.line}`} className="flex flex-col">
                                <ChainArrow step={step} onSelect={onSelect} />
                                <ChainStep
                                    path={steps[index + 1]?.path ?? path}
                                    label={index === steps.length - 1 ? 'this file' : undefined}
                                    onSelect={onSelect}
                                />
                            </li>
                        ))}
                    </ol>
                </Section>
            );
        }
    }
}

function ChainStep({ path, label, onSelect }: { path: string; label?: string; onSelect: Props['onSelect'] }) {
    const style = layers[noteFor(path).layer];
    return (
        <button
            type="button"
            onClick={() => onSelect(path)}
            className="flex w-fit items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-left shadow-xs transition hover:border-zinc-400 dark:hover:border-zinc-500"
        >
            <span className={`size-2 rounded-full ${style.dot}`} />
            <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">{path}</span>
            {label && <span className="text-[11px] text-zinc-400 dark:text-zinc-500">{label}</span>}
        </button>
    );
}

function ChainArrow({ step, onSelect }: { step: LineRef; onSelect: Props['onSelect'] }) {
    return (
        <button
            type="button"
            onClick={() => onSelect(step.path, step.line)}
            className="group ml-4 flex items-center gap-2 border-l-2 border-dashed border-zinc-300 dark:border-zinc-700 py-1.5 pl-4 text-left"
        >
            <span className="text-zinc-400 dark:text-zinc-500">↓</span>
            <code className="rounded bg-orange-50 dark:bg-orange-950/40 px-1.5 py-0.5 font-mono text-xs text-orange-900 dark:text-orange-200 ring-1 ring-orange-200 dark:ring-orange-900 group-hover:ring-orange-400">
                {step.text}
            </code>
            <span className="text-[11px] text-zinc-400 dark:text-zinc-500">line {step.line}</span>
        </button>
    );
}

function Mentions({
    path,
    files,
    onSelect,
}: {
    path: string;
    files: Map<string, ProjectFile>;
    onSelect: Props['onSelect'];
}) {
    const mentions = mentionsOf(path, files);
    if (mentions.length === 0) return null;

    return (
        <Section title="Where other files use it" hint={`${mentions.length} place${mentions.length === 1 ? '' : 's'}`}>
            <ul className="flex flex-col gap-1">
                {mentions.map((mention) => (
                    <li key={`${mention.path}:${mention.line}`}>
                        <button
                            type="button"
                            onClick={() => onSelect(mention.path, mention.line)}
                            className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                            <span
                                className={`size-2 shrink-0 rounded-full ${layers[noteFor(mention.path).layer].dot}`}
                            />
                            <span className="shrink-0 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                                {mention.path}:{mention.line}
                            </span>
                            <code className="truncate font-mono text-xs text-zinc-800 dark:text-zinc-200">
                                {mention.text}
                            </code>
                        </button>
                    </li>
                ))}
            </ul>
        </Section>
    );
}

function Children({
    items,
    onSelect,
    hiddenBecause,
}: {
    items: ProjectFile[];
    onSelect: Props['onSelect'];
    hiddenBecause: string | null;
}) {
    if (hiddenBecause) {
        return (
            <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 p-5 text-sm text-zinc-500 dark:text-zinc-400">
                {hiddenBecause}
            </div>
        );
    }

    return (
        <Section title="Inside this folder">
            <ul className="grid gap-2 sm:grid-cols-2">
                {items.map((item) => {
                    const note = noteFor(item.path);
                    return (
                        <li key={item.path}>
                            <button
                                type="button"
                                onClick={() => onSelect(item.path)}
                                className={`flex h-full w-full flex-col gap-1 rounded-xl border border-t-4 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 text-left shadow-xs transition hover:border-zinc-300 dark:hover:border-zinc-600 ${layers[note.layer].border}`}
                            >
                                <span className="font-mono text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
                                    {item.path.split('/').pop()}
                                    {item.isDir ? '/' : ''}
                                </span>
                                <span className="text-xs text-zinc-500 dark:text-zinc-400">{note.title}</span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </Section>
    );
}

function SourceView({ source, highlight }: { source: string; highlight: number | null }) {
    const highlighted = useRef<HTMLDivElement>(null);
    const lines = source.replace(/\n$/, '').split('\n');

    useEffect(() => {
        highlighted.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, [highlight, source]);

    return (
        <Section title="The actual file" hint="read live from disk">
            <div className="max-h-[36rem] overflow-auto rounded-xl bg-[#040b12] dark:bg-black/50 dark:ring-1 dark:ring-zinc-800 py-3 font-mono text-[12.5px] leading-6">
                {lines.map((text, index) => {
                    const number = index + 1;
                    const isHighlighted = number === highlight;
                    const isComment = /^\s*(\/\/|#(?!\[)|\/\*|\*|<!--)/.test(text);
                    return (
                        <div
                            key={number}
                            ref={isHighlighted ? highlighted : undefined}
                            className={`flex ${isHighlighted ? 'bg-orange-500/25' : ''}`}
                        >
                            <span className="w-12 shrink-0 pr-4 text-right text-zinc-600 dark:text-zinc-400 select-none">
                                {number}
                            </span>
                            <span
                                className={`pr-4 whitespace-pre ${isComment ? 'text-zinc-500 dark:text-zinc-400 italic' : 'text-zinc-100'}`}
                            >
                                {text || ' '}
                            </span>
                        </div>
                    );
                })}
            </div>
        </Section>
    );
}

function ReadingNav({ step, onSelect }: { step: number; onSelect: Props['onSelect'] }) {
    const previous = readingOrder[step - 1];
    const next = readingOrder[step + 1];
    return (
        <nav className="flex items-center justify-between gap-3 border-t border-zinc-200 dark:border-zinc-800 pt-4">
            {previous ? (
                <button
                    type="button"
                    onClick={() => onSelect(previous.path)}
                    className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                    ← {step}. {previous.step}
                </button>
            ) : (
                <span />
            )}
            {next && (
                <button
                    type="button"
                    onClick={() => onSelect(next.path)}
                    className="rounded-lg bg-magic px-3 py-1.5 text-sm font-medium text-white hover:brightness-110"
                >
                    {step + 2}. {next.step} →
                </button>
            )}
        </nav>
    );
}
