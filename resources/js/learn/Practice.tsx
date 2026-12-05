export type Quiz = 'laravel-rust' | 'rust' | 'php' | 'node' | 'cloud';

const quizzes: Record<Quiz, { label: string; text: string }> = {
    'laravel-rust': { label: 'Laravel Rust', text: 'Routing, models, queues, auth and deployment' },
    rust: { label: 'Rust', text: 'Ownership, borrowing, traits and the compiler' },
    php: { label: 'PHP', text: 'The language you’re translating from' },
    node: { label: 'Node.js', text: 'The event loop and async, for comparison' },
    cloud: { label: 'Cloud', text: 'VMs, containers, scaling and costs' },
};

export default function Practice({
    quizzes: keys,
    title = 'Test what stuck',
    body = 'Free multiple-choice quizzes on LeetTrivia, each answer with an explanation.',
}: {
    quizzes: Quiz[];
    title?: string;
    body?: string;
}) {
    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-col gap-1">
                <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{body}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {keys.map((key) => (
                    <a
                        key={key}
                        href={`https://leettrivia.com/learn/${key}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-col gap-1 rounded-xl border border-zinc-200 p-4 transition hover:border-primary hover:bg-primary/5 dark:border-zinc-700"
                    >
                        <span className="font-semibold">{quizzes[key].label} quiz →</span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">{quizzes[key].text}</span>
                    </a>
                ))}
            </div>
        </section>
    );
}
