import LearnHeader from '@/learn/LearnHeader';
import { useMemo, useState } from 'react';

import AppMap from '@/learn/AppMap';
import FileDetail from '@/learn/FileDetail';
import FileTree from '@/learn/FileTree';
import { readingOrder } from '@/learn/notes';
import { type ProjectFile, buildTree } from '@/learn/project';

interface Props {
    files: ProjectFile[];
}

const initiallyOpen = [
    'src',
    'src/http',
    'src/http/handlers',
    'resources',
    'resources/js',
    'resources/js/pages',
    'database',
    'tests',
];

function ancestorsOf(path: string): string[] {
    const parts = path.split('/');
    return parts.slice(0, -1).map((_, index) => parts.slice(0, index + 1).join('/'));
}

function initialPath(files: Map<string, ProjectFile>): string {
    if (typeof window !== 'undefined') {
        const fromUrl = new URLSearchParams(window.location.search).get('file');
        if (fromUrl && files.has(fromUrl)) return fromUrl;
    }
    return readingOrder[0].path;
}

export default function Structure({ files }: Props) {
    const byPath = useMemo(() => new Map(files.map((file) => [file.path, file])), [files]);
    const tree = useMemo(() => buildTree(files), [files]);

    const [selection, setSelection] = useState(() => ({ path: initialPath(byPath), line: null as number | null }));
    const [expanded, setExpanded] = useState(() => new Set([...initiallyOpen, ...ancestorsOf(selection.path)]));
    const [editableOnly, setEditableOnly] = useState(false);

    const select = (path: string, line?: number) => {
        setSelection({ path, line: line ?? null });
        setExpanded((current) => new Set([...current, ...ancestorsOf(path)]));
        window.history.replaceState(window.history.state, '', `?file=${encodeURIComponent(path)}`);

        // Bring the explorer into view, unless its top is already on screen or a source line will scroll itself.
        const explorer = document.getElementById('explorer');
        const top = explorer?.getBoundingClientRect().top ?? 0;
        if (line === undefined && (top < 0 || top > window.innerHeight / 2)) {
            explorer?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const toggle = (path: string) =>
        setExpanded((current) => {
            const next = new Set(current);
            if (next.has(path)) next.delete(path);
            else next.add(path);
            return next;
        });

    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={1} />

            <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-12 px-6 py-10">
                <section className="flex flex-col gap-4">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">Lesson 1</span>
                    <h1 className="max-w-3xl font-semibold tracking-tight text-5xl leading-[1.05]">
                        How your app is organised
                    </h1>
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        Every box, file and line below is read live from this project, so the page changes as your app
                        does. Colours show what each part is for. Click anything to see what it does, what it would be
                        called in PHP Laravel, and how it connects to the rest.
                    </p>
                </section>

                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold">The app at a glance</h2>
                    <AppMap files={files} onSelect={select} />
                </section>

                <section className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-lg font-semibold">Start here: follow one page from start to finish</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            Eight files, in the order the app uses them to show the home page.
                        </p>
                    </div>
                    <ol className="grid gap-2 sm:grid-cols-4 lg:grid-cols-8">
                        {readingOrder.map((item, index) => {
                            const isActive = item.path === selection.path;
                            return (
                                <li key={item.path}>
                                    <button
                                        type="button"
                                        onClick={() => select(item.path)}
                                        className={`flex h-full w-full flex-col gap-1.5 rounded-xl border p-3 text-left transition ${
                                            isActive
                                                ? 'border-primary bg-primary/10'
                                                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-600'
                                        }`}
                                    >
                                        <span className="flex size-5 items-center justify-center rounded-full bg-magic text-[10px] font-bold text-white">
                                            {index + 1}
                                        </span>
                                        <span className="text-xs leading-snug font-medium text-zinc-800 dark:text-zinc-200">
                                            {item.step}
                                        </span>
                                        <span className="truncate font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                                            {item.path.split('/').pop()}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </section>

                <section id="explorer" className="grid scroll-mt-16 gap-6 lg:grid-cols-[20rem_1fr]">
                    <aside className="flex flex-col gap-3 lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)]">
                        <div className="flex rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5 text-xs font-medium">
                            {[
                                { value: false, label: 'Everything' },
                                { value: true, label: 'What you’ll edit' },
                            ].map((option) => (
                                <button
                                    key={option.label}
                                    type="button"
                                    onClick={() => setEditableOnly(option.value)}
                                    className={`flex-1 rounded-md px-3 py-1.5 transition ${
                                        editableOnly === option.value
                                            ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
                                            : 'text-zinc-500 dark:text-zinc-400'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                        <div className="overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2">
                            <FileTree
                                node={tree}
                                selected={selection.path}
                                expanded={expanded}
                                editableOnly={editableOnly}
                                onToggle={toggle}
                                onSelect={select}
                            />
                        </div>
                        <p className="px-1 text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
                            <strong className="font-semibold text-zinc-600 dark:text-zinc-400">Bold</strong> = you’ll
                            edit it all the time. <span className="text-zinc-300 dark:text-zinc-600">Faded</span> =
                            leave it alone. Red numbers = reading order.
                        </p>
                    </aside>

                    <div className="min-w-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xs lg:p-8">
                        <FileDetail path={selection.path} line={selection.line} files={byPath} onSelect={select} />
                    </div>
                </section>
            </main>
        </div>
    );
}
