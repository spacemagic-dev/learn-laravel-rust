import { Link } from '@inertiajs/react';
import type { InputHTMLAttributes, ReactNode } from 'react';

export default function AuthCard({
    title,
    footer,
    children,
}: {
    title: string;
    footer: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-sky px-6 text-ink dark:text-zinc-100">
            <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
                <span className="size-2.5 rounded-sm bg-magic" />
                Notes
            </Link>
            <main className="flex w-full max-w-sm flex-col gap-5 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <h1 className="font-semibold tracking-tight text-3xl">{title}</h1>
                {children}
            </main>
            <div className="text-sm text-zinc-500 underline-offset-4 hover:underline dark:text-zinc-400">{footer}</div>
        </div>
    );
}

export function Field({
    label,
    error,
    ...input
}: { label: string; error?: string; name: string } & InputHTMLAttributes<HTMLInputElement>) {
    return (
        <label className="flex flex-col gap-1 text-sm font-medium">
            {label}
            <input
                {...input}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-normal dark:border-zinc-700 dark:bg-zinc-950"
            />
            {error && <span className="text-xs font-normal text-rose-600 dark:text-rose-400">{error}</span>}
        </label>
    );
}
