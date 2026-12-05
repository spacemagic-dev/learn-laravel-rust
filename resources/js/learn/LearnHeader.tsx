import { Link } from '@inertiajs/react';
import LearnLogo from '@/learn/LearnLogo';

const lessons = [
    { number: 1, title: 'File structure', href: '/learn/structure' },
    { number: 2, title: 'A request’s journey', href: '/learn/journey' },
    { number: 3, title: 'Background jobs', href: '/learn/jobs' },
    { number: 4, title: 'Models & database', href: '/learn/models' },
    { number: 5, title: 'Forms & validation', href: '/learn/forms' },
    { number: 6, title: 'Logging in', href: '/learn/auth' },
    { number: 7, title: 'Rust for PHP devs', href: '/learn/rust' },
    { number: 8, title: 'Final project', href: '/learn/project' },
];

function LessonNav({ active }: { active: number }) {
    return (
        <nav aria-label="Lessons" className="flex flex-col gap-1">
            {lessons.map((lesson) => (
                <Link
                    key={lesson.number}
                    href={lesson.href}
                    aria-current={lesson.number === active ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        lesson.number === active
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                    }`}
                >
                    <span className="w-5 shrink-0 text-center text-xs opacity-70">{lesson.number}</span>
                    <span>{lesson.title}</span>
                </Link>
            ))}
        </nav>
    );
}

export default function LearnHeader({ active }: { active: number }) {
    return (
        <aside className="border-b border-zinc-200 bg-white/95 dark:border-zinc-800 dark:bg-zinc-950/95 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0">
            <div className="flex items-center justify-between gap-4 px-6 py-4">
                <Link
                    href="/"
                    className="flex shrink-0 items-baseline gap-2.5 whitespace-nowrap"
                    aria-label="learn: Laravel Rust"
                >
                    <LearnLogo className="text-[22px]" />
                    <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Laravel Rust</span>
                </Link>
            </div>
            <div className="hidden px-3 pb-6 lg:block">
                <LessonNav active={active} />
            </div>
            <details className="px-6 pb-4 lg:hidden">
                <summary className="cursor-pointer text-sm font-medium text-zinc-600 dark:text-zinc-400">
                    Lessons
                </summary>
                <div className="mt-3">
                    <LessonNav active={active} />
                </div>
            </details>
        </aside>
    );
}
