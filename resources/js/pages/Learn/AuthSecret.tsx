import { Link } from '@inertiajs/react';

import LearnHeader from '@/learn/LearnHeader';

interface Props {
    name: string;
    email: string;
}

export default function AuthSecret({ name, email }: Props) {
    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={6} />
            <main className="mx-auto flex w-full min-w-0 max-w-3xl flex-col items-start gap-5 px-6 py-20">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                    GET /learn/auth/secret · 200
                </span>
                <h1 className="font-semibold tracking-tight text-5xl leading-tight">
                    You got through the door, {name}.
                </h1>
                <p className="text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                    The <code className="font-mono text-sm">Authenticate</code> middleware found you in the session, so
                    the handler ran. It received you as{' '}
                    <code className="font-mono text-sm">Authenticated&lt;User&gt;</code>: the user ({email}) was already
                    loaded from the database before the handler’s first line.
                </p>
                <Link
                    href="/learn/auth"
                    className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                    ← Back to the lesson
                </Link>
            </main>
        </div>
    );
}
