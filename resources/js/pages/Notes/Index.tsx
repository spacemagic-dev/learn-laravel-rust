import { Form, Link, router, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

interface Note {
    id: number;
    title: string;
    body: string;
    word_count: number | null;
    created_at: string;
}

interface Props {
    notes: Note[];
    name: string;
}

export default function Index({ notes, name }: Props) {
    const page = usePage();
    const lessons = page.props.lessons === true;
    const saved = (page.flash as Record<string, unknown> | undefined)?.saved as string | undefined;
    const counting = notes.some((note) => note.word_count === null);

    // While the CountWords job is still running, re-fetch just the notes until every count is in.
    useEffect(() => {
        if (!counting) return;
        const timer = window.setInterval(() => router.reload({ only: ['notes'] }), 1500);
        return () => window.clearInterval(timer);
    }, [counting]);

    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100">
            <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3">
                    <span className="flex items-center gap-2 text-sm font-semibold">
                        <span className="size-2.5 rounded-sm bg-magic" />
                        Notes <span className="font-normal text-zinc-400">· {name}</span>
                    </span>
                    <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                        {lessons && (
                            <Link href="/learn/project" className="hover:text-zinc-900 dark:hover:text-zinc-100">
                                How this was built (lesson 8)
                            </Link>
                        )}
                        <Form action="/logout" method="post">
                            <button type="submit" className="hover:text-zinc-900 dark:hover:text-zinc-100">
                                Log out
                            </button>
                        </Form>
                    </div>
                </div>
            </header>

            <main className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-10">
                <h1 className="font-semibold tracking-tight text-5xl">Your notes</h1>

                <Form
                    action="/notes"
                    method="post"
                    resetOnSuccess
                    className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                >
                    {({ errors, processing }) => (
                        <>
                            <input
                                name="title"
                                placeholder="Title"
                                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            {errors.title && (
                                <span className="text-xs text-rose-600 dark:text-rose-400">{errors.title}</span>
                            )}
                            <textarea
                                name="body"
                                rows={4}
                                placeholder="Write something…"
                                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            {errors.body && (
                                <span className="text-xs text-rose-600 dark:text-rose-400">{errors.body}</span>
                            )}
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-xs text-emerald-700 dark:text-emerald-300">{saved}</span>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-magic px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    Save note
                                </button>
                            </div>
                        </>
                    )}
                </Form>

                <ul className="flex flex-col gap-3">
                    {notes.length === 0 && (
                        <li className="rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-400 dark:border-zinc-700">
                            No notes yet. Write your first one above.
                        </li>
                    )}
                    {notes.map((note) => (
                        <li
                            key={note.id}
                            className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <h2 className="font-semibold">{note.title}</h2>
                                <span
                                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${
                                        note.word_count === null
                                            ? 'animate-pulse bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
                                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                                    }`}
                                >
                                    {note.word_count === null ? 'counting words…' : `${note.word_count} words`}
                                </span>
                            </div>
                            <p className="text-sm whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">{note.body}</p>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-zinc-400">
                                    {new Date(note.created_at).toLocaleString()}
                                </span>
                                <Form action={`/notes/${note.id}`} method="delete">
                                    {({ processing }) => (
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="text-xs text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400"
                                        >
                                            Delete
                                        </button>
                                    )}
                                </Form>
                            </div>
                        </li>
                    ))}
                </ul>
            </main>
        </div>
    );
}
