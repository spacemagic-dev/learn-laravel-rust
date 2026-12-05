import { useCallback, useEffect, useState } from 'react';

import { errorMessage } from '@/learn/errors';
import { InlineCode } from '@/learn/FileDetail';
import LearnHeader from '@/learn/LearnHeader';

interface Props {
    sources: Record<string, string>;
}

interface Column {
    name: string;
    sqlType: string;
    notnull: number;
    pk: number;
}

interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
}

interface State {
    columns: Column[];
    migrations: { id: number; migration: string; batch: number }[];
    users: User[];
}

const STRUCT_FILE = 'src/models/user.rs';
const MIGRATION_FILE = 'database/migrations/0001_01_01_000000_create_users_table.rs';

const queries = [
    {
        name: 'all',
        title: 'Every user',
        rust: 'User::query().get().await?',
        php: 'User::all();',
    },
    {
        name: 'unverified',
        title: 'Unverified users',
        rust: 'User::query()\n    .filter(User::email_verified_at.is_null())\n    .get()\n    .await?',
        php: "User::whereNull('email_verified_at')->get();",
    },
    {
        name: 'newest',
        title: 'The newest user',
        rust: 'User::query()\n    .order_by(User::id.desc())\n    .limit(1)\n    .first()\n    .await?',
        php: "User::latest('id')->first();",
        note: '`first()` returns an `Option<User>`: `null` here if the table is empty.',
    },
    {
        name: 'count',
        title: 'How many are verified',
        rust: 'User::query()\n    .filter(User::email_verified_at.is_not_null())\n    .count()\n    .await?',
        php: "User::whereNotNull('email_verified_at')->count();",
        note: '`to_sql()` shows the query before `count()`. When it runs, the database is asked only for the number, not the rows.',
    },
    {
        name: 'emails',
        title: 'Just the emails, by name',
        rust: 'User::query()\n    .order_by(User::name)\n    .pluck(User::email)\n    .await?',
        php: "User::orderBy('name')->pluck('email');",
        note: '`pluck` fetches a single column and returns a `Vec<String>`, typed from the model.',
    },
    {
        name: 'search',
        title: 'Names containing “an”',
        rust: 'User::query()\n    .filter(User::name.contains("an"))\n    .get()\n    .await?',
        php: "User::where('name', 'like', '%an%')->get();",
        note: 'The `?` is a bound parameter: the value travels separately from the SQL, so user input can never be run as SQL.',
    },
];

/** Where each column comes from in the migration: most by name, a few from helper methods. */
const migrationHelpers: Record<string, string> = {
    id: 'table.id()',
    remember_token: 'table.remember_token()',
    created_at: 'table.timestamps()',
    updated_at: 'table.timestamps()',
};

function lineOf(source: string, test: (line: string) => boolean): number {
    return source.split('\n').findIndex(test) + 1;
}

export default function Models({ sources }: Props) {
    const [state, setState] = useState<State | null>(null);
    const [hovered, setHovered] = useState('email_verified_at');

    const refresh = useCallback(async () => {
        const response = await fetch('/api/learn/models', { headers: { Accept: 'application/json' } });
        if (response.ok) setState((await response.json()) as State);
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    const call = async (method: 'POST' | 'DELETE', url: string, times = 1) => {
        let refused: string | null = null;
        for (let i = 0; i < times; i++) {
            const response = await fetch(url, { method, headers: { Accept: 'application/json' } });
            if (!response.ok) {
                refused = await errorMessage(response);
                break;
            }
        }
        await refresh();
        return refused;
    };

    const structSource = sources[STRUCT_FILE] ?? '';
    const migrationSource = sources[MIGRATION_FILE] ?? '';
    const fields = parseStruct(structSource);

    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={4} />

            <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-12 px-6 py-10">
                <section className="flex flex-col gap-4">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">Lesson 4</span>
                    <h1 className="max-w-3xl font-semibold tracking-tight text-5xl leading-[1.05]">
                        Models and the database
                    </h1>
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        A model is a Rust struct shaped like one row of a table. A migration creates the table; the
                        model reads and writes its rows. Everything below is live: the real struct, the real table in
                        storage/app/database.sqlite, and real queries you can run.
                    </p>
                </section>

                <section className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-lg font-semibold">One row, three shapes</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            The same user as a Rust field, a database column, and the JSON React receives. Hover a row
                            to find it in both files.
                        </p>
                    </div>
                    <ShapeMap fields={fields} columns={state?.columns ?? []} hovered={hovered} onHover={setHovered} />
                    <div className="grid gap-4 lg:grid-cols-2">
                        <SourceBox
                            title="The model: src/models/user.rs"
                            source={structSource}
                            highlight={lineOf(structSource, (line) => new RegExp(`pub ${hovered}:`).test(line))}
                            until="#[factory"
                        />
                        <SourceBox
                            title="The migration that made the table"
                            source={migrationSource}
                            highlight={lineOf(migrationSource, (line) =>
                                line.includes(migrationHelpers[hovered] ?? `"${hovered}"`),
                            )}
                            until={'tx.schema()\n        .create("sessions"'}
                        />
                    </div>
                </section>

                <UsersTable state={state} onCall={call} />
                <Playground onChange={refresh} />
                <Migrations migrations={state?.migrations ?? []} />
                <PhpComparison />
            </main>
        </div>
    );
}

interface Field {
    name: string;
    type: string;
    hidden: boolean;
}

/** Reads `pub name: Type` lines from the `User` struct, noting fields marked `#[serde(skip)]`. */
function parseStruct(source: string): Field[] {
    const body = /pub struct User \{([\s\S]*?)\n\}/.exec(source)?.[1] ?? '';
    const fields: Field[] = [];
    let skipNext = false;
    for (const line of body.split('\n')) {
        if (line.includes('#[serde(skip)]')) skipNext = true;
        const match = /pub (\w+): (.+),/.exec(line);
        if (match) {
            fields.push({ name: match[1], type: match[2], hidden: skipNext });
            skipNext = false;
        }
    }
    return fields;
}

function ShapeMap({
    fields,
    columns,
    hovered,
    onHover,
}: {
    fields: Field[];
    columns: Column[];
    hovered: string;
    onHover: (name: string) => void;
}) {
    return (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <div className="grid min-w-[44rem] grid-cols-[1fr_2rem_1fr_2rem_1fr] text-sm">
                {['Rust field (the model)', '', 'Database column (the table)', '', 'JSON (what React gets)'].map(
                    (heading, index) => (
                        <div
                            key={index}
                            className="border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
                        >
                            {heading}
                        </div>
                    ),
                )}
                {fields.map((field) => {
                    const column = columns.find((item) => item.name === field.name);
                    const isHovered = field.name === hovered;
                    const nullable = field.type.startsWith('Option<');
                    const cell = `px-4 py-2 transition ${isHovered ? 'bg-orange-50 dark:bg-orange-950/40' : ''}`;
                    return (
                        <div key={field.name} className="contents" onMouseEnter={() => onHover(field.name)}>
                            <div className={`${cell} font-mono text-[13px]`}>
                                <span className="text-zinc-900 dark:text-zinc-100">{field.name}</span>
                                <span className="text-zinc-400 dark:text-zinc-500">: </span>
                                <span
                                    className={
                                        nullable
                                            ? 'text-amber-700 dark:text-amber-300'
                                            : 'text-orange-700 dark:text-orange-300'
                                    }
                                >
                                    {field.type}
                                </span>
                            </div>
                            <div className={`${cell} text-center text-zinc-300 dark:text-zinc-600`}>⟷</div>
                            <div className={`${cell} font-mono text-[13px]`}>
                                {column ? (
                                    <>
                                        <span className="text-zinc-900 dark:text-zinc-100">{column.name}</span>{' '}
                                        <span className="text-emerald-700 dark:text-emerald-300">{column.sqlType}</span>{' '}
                                        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                                            {column.pk ? 'PRIMARY KEY' : column.notnull ? 'NOT NULL' : 'NULL allowed'}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-zinc-400">…</span>
                                )}
                            </div>
                            <div className={`${cell} text-center text-zinc-300 dark:text-zinc-600`}>→</div>
                            <div className={`${cell} text-[13px]`}>
                                {field.hidden ? (
                                    <span className="text-rose-600 dark:text-rose-400">
                                        hidden by <code className="font-mono text-xs">#[serde(skip)]</code>
                                    </span>
                                ) : (
                                    <span className="font-mono text-sky-700 dark:text-sky-300">
                                        "{field.name}":{' '}
                                        {nullable ? 'value or null' : field.type === 'i64' ? 'number' : 'string'}
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-zinc-200 px-4 py-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <span>
                    <span className="text-amber-700 dark:text-amber-300">Option&lt;T&gt;</span> ⟷ NULL allowed: the
                    compiler makes you handle the missing case.
                </span>
                <span>Plain types ⟷ NOT NULL: the value is always there.</span>
            </div>
        </div>
    );
}

function SourceBox({
    title,
    source,
    highlight,
    until,
}: {
    title: string;
    source: string;
    highlight: number;
    until: string;
}) {
    const cut = source.indexOf(until);
    const lines = (cut > 0 ? source.slice(0, cut) : source).replace(/\s+$/, '').split('\n');

    return (
        <div className="flex min-w-0 flex-col gap-2">
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{title}</span>
            <div className="overflow-auto rounded-xl bg-[#040b12] py-3 font-mono text-[12.5px] leading-6 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                {lines.map((text, index) => (
                    <div key={index} className={`flex transition ${index + 1 === highlight ? 'bg-orange-500/25' : ''}`}>
                        <span className="w-10 shrink-0 pr-3 text-right text-zinc-600 select-none">{index + 1}</span>
                        <span className="pr-4 whitespace-pre text-zinc-100">{text || ' '}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function UsersTable({
    state,
    onCall,
}: {
    state: State | null;
    onCall: (method: 'POST' | 'DELETE', url: string, times?: number) => Promise<string | null>;
}) {
    const [busy, setBusy] = useState(false);
    const [refused, setRefused] = useState<string | null>(null);
    const run = async (method: 'POST' | 'DELETE', url: string, times?: number) => {
        setBusy(true);
        try {
            setRefused(await onCall(method, url, times));
        } finally {
            setBusy(false);
        }
    };
    const users = state?.users ?? [];

    const actions = [
        {
            label: '+ 1 user',
            code: 'User::factory().create().await?',
            url: '/api/learn/models/users/verified',
            times: 1,
        },
        {
            label: '+ 1 unverified user',
            code: 'User::factory().unverified().create().await?',
            url: '/api/learn/models/users/unverified',
            times: 1,
        },
        {
            label: '+ 5 users',
            code: 'User::factory().create().await? × 5',
            url: '/api/learn/models/users/verified',
            times: 5,
        },
    ];

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">The users table, live</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    The factory in user.rs invents realistic fake users. Each button runs the Rust shown under it.
                </p>
            </div>
            <div className="flex flex-wrap gap-2">
                {actions.map((action) => (
                    <button
                        key={action.label}
                        type="button"
                        disabled={busy}
                        onClick={() => void run('POST', action.url, action.times)}
                        className="flex flex-col items-start gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-left transition hover:border-zinc-400 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                    >
                        <span className="text-sm font-semibold">{action.label}</span>
                        <code className="font-mono text-[11px] text-orange-700 dark:text-orange-300">
                            {action.code}
                        </code>
                    </button>
                ))}
                <button
                    type="button"
                    disabled={busy || users.length === 0}
                    onClick={() => void run('DELETE', '/api/learn/models/users')}
                    className="flex flex-col items-start gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-left transition hover:border-rose-400 disabled:opacity-40 dark:border-rose-900 dark:bg-rose-950/40"
                >
                    <span className="text-sm font-semibold text-rose-800 dark:text-rose-200">Delete all</span>
                    <code className="font-mono text-[11px] text-rose-700 dark:text-rose-300">
                        User::query().delete().await?
                    </code>
                </button>
            </div>
            {refused && <p className="text-sm text-amber-700 dark:text-amber-300">{refused}</p>}
            <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase dark:bg-zinc-900 dark:text-zinc-400">
                        <tr>
                            {['id', 'name', 'email', 'email_verified_at', 'created_at'].map((heading) => (
                                <th key={heading} className="px-4 py-2.5 font-mono font-semibold normal-case">
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 bg-white dark:divide-zinc-800 dark:bg-zinc-950">
                        {users.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-4 py-6 text-center text-zinc-400 dark:text-zinc-500">
                                    No rows yet. Add a user above.
                                </td>
                            </tr>
                        )}
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td className="px-4 py-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                                    {user.id}
                                </td>
                                <td className="px-4 py-2">{user.name}</td>
                                <td className="px-4 py-2 font-mono text-xs">{user.email}</td>
                                <td className="px-4 py-2 font-mono text-xs">
                                    {user.email_verified_at ? (
                                        new Date(user.email_verified_at).toLocaleString()
                                    ) : (
                                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                                            NULL
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 py-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                                    {new Date(user.created_at).toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
                No password column here: the model marks it <code className="font-mono">#[serde(skip)]</code>, so it
                never leaves the server, even to this page.
            </p>
        </section>
    );
}

async function runQuery(name: string): Promise<{ sql: string; result: unknown }> {
    const response = await fetch(`/api/learn/models/queries/${name}`, { headers: { Accept: 'application/json' } });
    return (await response.json()) as { sql: string; result: unknown };
}

function Playground({ onChange }: { onChange: () => Promise<void> }) {
    const [selected, setSelected] = useState(queries[0].name);
    const [output, setOutput] = useState<{ sql: string; result: unknown } | null>(null);
    const query = queries.find((item) => item.name === selected)!;

    const run = async (name: string) => {
        setSelected(name);
        setOutput(await runQuery(name));
        await onChange();
    };

    useEffect(() => {
        void runQuery(queries[0].name).then(setOutput);
    }, []);

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">Query playground</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Pick a query. The server runs the Rust, and shows you the SQL it generated and what came back.
                </p>
            </div>
            <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
                <ol className="flex flex-col gap-1.5">
                    {queries.map((item) => (
                        <li key={item.name}>
                            <button
                                type="button"
                                onClick={() => void run(item.name)}
                                className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                                    item.name === selected
                                        ? 'border-primary bg-primary/10 font-semibold'
                                        : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600'
                                }`}
                            >
                                {item.title}
                            </button>
                        </li>
                    ))}
                </ol>
                <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                    <Step label="1. You write Rust" tone="text-orange-700 dark:text-orange-300">
                        {query.rust}
                    </Step>
                    <Step label="2. Laravel writes SQL" tone="text-emerald-700 dark:text-emerald-300">
                        {output?.sql ?? '…'}
                    </Step>
                    <Step
                        label="3. You get typed data back (shown as JSON)"
                        tone="text-sky-700 dark:text-sky-300"
                        scroll
                    >
                        {output ? JSON.stringify(output.result, null, 2) : '…'}
                    </Step>
                    {query.note && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            <InlineCode text={query.note} />
                        </p>
                    )}
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        In PHP Laravel:{' '}
                        <code className="font-mono text-indigo-700 dark:text-indigo-300">{query.php}</code>
                    </p>
                </div>
            </div>
        </section>
    );
}

function Step({ label, tone, scroll, children }: { label: string; tone: string; scroll?: boolean; children: string }) {
    return (
        <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                {label}
            </span>
            <pre
                className={`overflow-auto rounded-lg bg-zinc-50 p-3 font-mono text-[12.5px] leading-5 dark:bg-zinc-950 ${tone} ${scroll ? 'max-h-64' : ''}`}
            >
                {children}
            </pre>
        </div>
    );
}

function Migrations({ migrations }: { migrations: State['migrations'] }) {
    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">Which migrations have run</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    <InlineCode text="Laravel records each migration it runs in a `migrations` table. `laravel migrate` runs only files not listed yet, in filename order. There is no rollback: to undo a change, write a new migration." />
                </p>
            </div>
            <ol className="flex flex-col">
                {migrations.map((migration, index) => (
                    <li key={migration.id} className="flex items-stretch gap-4">
                        <div className="flex flex-col items-center">
                            <span className="mt-3 size-3 rounded-full bg-emerald-500" />
                            {index < migrations.length - 1 && (
                                <span className="w-0.5 grow bg-emerald-200 dark:bg-emerald-900" />
                            )}
                        </div>
                        <div className="flex flex-col gap-0.5 py-2">
                            <span className="font-mono text-sm">{migration.migration}</span>
                            <span className="text-xs text-zinc-400 dark:text-zinc-500">
                                ran in batch {migration.batch} · row {migration.id} of the migrations table
                            </span>
                        </div>
                    </li>
                ))}
                <li className="flex items-stretch gap-4">
                    <div className="flex flex-col items-center">
                        <span className="mt-3 size-3 rounded-full border-2 border-dashed border-zinc-300 dark:border-zinc-600" />
                    </div>
                    <div className="flex flex-col gap-0.5 py-2">
                        <span className="font-mono text-sm text-zinc-400 dark:text-zinc-500">your next migration</span>
                        <span className="text-xs text-zinc-400 dark:text-zinc-500">
                            laravel make:migration create_posts_table, then laravel migrate
                        </span>
                    </div>
                </li>
            </ol>
        </section>
    );
}

function PhpComparison() {
    const rows = [
        ['A model', 'class User extends Model', '#[model] pub struct User { … }'],
        ['Its columns', 'Guessed at runtime from the table', 'Declared as typed struct fields'],
        ['Hidden from JSON', "protected $hidden = ['password'];", '#[serde(skip)] on the field'],
        ['A nullable column', 'Any property can be null', 'Option<T>, and the compiler checks it'],
        ['Filter', "where('name', 'like', '%an%')", 'filter(User::name.contains("an"))'],
        ['Typo in a column name', 'SQL error at runtime', 'Compile error: User::nmae doesn’t exist'],
        ['Factory', 'database/factories/UserFactory.php', 'UserFactory, in the same file as the model'],
        ['Run migrations', 'php artisan migrate', 'laravel migrate'],
        ['Undo a migration', 'php artisan migrate:rollback', 'Write a new migration (forward-only)'],
    ];

    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Eloquent vs Laravel Rust models</h2>
            <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase dark:bg-zinc-900 dark:text-zinc-400">
                        <tr>
                            <th className="px-4 py-2.5 font-semibold" />
                            <th className="px-4 py-2.5 font-semibold">PHP Laravel (Eloquent)</th>
                            <th className="px-4 py-2.5 font-semibold">Laravel Rust</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 bg-white dark:divide-zinc-800 dark:bg-zinc-950">
                        {rows.map(([concept, php, rust]) => (
                            <tr key={concept}>
                                <td className="px-4 py-2.5 font-medium">{concept}</td>
                                <td className="px-4 py-2.5 font-mono text-xs text-indigo-800 dark:text-indigo-300">
                                    {php}
                                </td>
                                <td className="px-4 py-2.5 font-mono text-xs text-orange-800 dark:text-orange-300">
                                    {rust}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
