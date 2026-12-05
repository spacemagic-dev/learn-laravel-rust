interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <>
            <div className="flex min-h-screen items-center justify-center bg-white dark:bg-zinc-900 px-6 text-ink dark:text-zinc-100">
                <main className="flex items-center gap-4 text-zinc-600 dark:text-zinc-400">
                    <span className="border-r border-ink/10 dark:border-white/10 pr-4 text-lg font-medium text-ink dark:text-zinc-100">
                        {error.status}
                    </span>
                    <p className="text-sm">{error.message}</p>
                </main>
            </div>
        </>
    );
}
