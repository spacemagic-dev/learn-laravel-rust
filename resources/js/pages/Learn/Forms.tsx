import { Form, usePage } from '@inertiajs/react';
import { type ChangeEvent, useState } from 'react';

import { InlineCode } from '@/learn/FileDetail';
import LearnHeader from '@/learn/LearnHeader';

interface User {
    id: number;
    name: string;
    email: string;
    created_at: string;
}

interface Props {
    sources: Record<string, string>;
    users: User[];
}

type Values = { name: string; email: string; password: string; password_confirmation: string };
type Outcome = 'idle' | 'invalid' | 'created';

const FILE = 'src/http/handlers/learn/forms.rs';

function presets(takenEmail: string | undefined): { label: string; values: Values }[] {
    const unique = `learner${Math.floor(Math.random() * 100000)}@Example.com`;
    return [
        { label: 'Empty', values: { name: '', email: '', password: '', password_confirmation: '' } },
        {
            label: 'Bad email',
            values: {
                name: 'Ada',
                email: 'ada-at-example',
                password: 'correct-horse',
                password_confirmation: 'correct-horse',
            },
        },
        {
            label: 'Email taken',
            values: {
                name: 'Copycat',
                email: takenEmail ?? 'test@example.com',
                password: 'correct-horse',
                password_confirmation: 'correct-horse',
            },
        },
        {
            label: 'Short password',
            values: { name: 'Ada', email: unique, password: 'abc', password_confirmation: 'abc' },
        },
        {
            label: 'Passwords differ',
            values: { name: 'Ada', email: unique, password: 'correct-horse', password_confirmation: 'battery-staple' },
        },
        {
            label: 'All valid',
            values: {
                name: 'Ada Lovelace',
                email: unique,
                password: 'correct-horse',
                password_confirmation: 'correct-horse',
            },
        },
    ];
}

export default function Forms({ sources, users }: Props) {
    const page = usePage();
    const created = (page.flash as Record<string, unknown> | undefined)?.created as User | undefined;
    const [values, setValues] = useState<Values>(presets(undefined)[1].values);
    const [outcome, setOutcome] = useState<Outcome>('idle');
    const [errors, setErrors] = useState<Record<string, string>>({});

    const set = (field: keyof Values) => (event: ChangeEvent<HTMLInputElement>) =>
        setValues((current) => ({ ...current, [field]: event.target.value }));

    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={5} />

            <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-12 px-6 py-10">
                <section className="flex flex-col gap-4">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">Lesson 5</span>
                    <h1 className="max-w-3xl font-semibold tracking-tight text-5xl leading-[1.05]">
                        Forms and validation
                    </h1>
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        You describe the input you expect as a Rust struct with rules on each field. Your handler only
                        ever receives input that passed every rule. This is a real sign-up form: break it on purpose,
                        then make it work, and watch what the server does each time.
                    </p>
                </section>

                <section className="grid gap-6 lg:grid-cols-2">
                    <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex flex-col gap-2">
                            <span className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                                Fill it with
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {presets(users[0]?.email).map((preset) => (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => setValues(preset.values)}
                                        className={`rounded-full px-3 py-1 text-xs font-medium ring-1 transition ${
                                            preset.label === 'All valid'
                                                ? 'bg-emerald-50 text-emerald-800 ring-emerald-200 hover:ring-emerald-400 dark:bg-emerald-950/40 dark:text-emerald-200 dark:ring-emerald-800'
                                                : 'bg-zinc-50 text-zinc-700 ring-zinc-200 hover:ring-zinc-400 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700'
                                        }`}
                                    >
                                        {preset.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <Form
                            action="/learn/forms"
                            method="post"
                            onStart={() => setOutcome('idle')}
                            onError={(formErrors) => {
                                setErrors(formErrors as Record<string, string>);
                                setOutcome('invalid');
                            }}
                            onSuccess={() => {
                                setErrors({});
                                setOutcome('created');
                            }}
                            className="flex flex-col gap-3"
                        >
                            {({ processing }) => (
                                <>
                                    <Field
                                        label="Name"
                                        name="name"
                                        value={values.name}
                                        onChange={set('name')}
                                        error={errors.name}
                                    />
                                    <Field
                                        label="Email"
                                        name="email"
                                        value={values.email}
                                        onChange={set('email')}
                                        error={errors.email}
                                    />
                                    <Field
                                        label="Password"
                                        name="password"
                                        value={values.password}
                                        onChange={set('password')}
                                        error={errors.password}
                                    />
                                    <Field
                                        label="Confirm password"
                                        name="password_confirmation"
                                        value={values.password_confirmation}
                                        onChange={set('password_confirmation')}
                                    />
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-1 rounded-lg bg-magic px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                    >
                                        {processing ? 'Sending…' : 'Sign up (POST /learn/forms)'}
                                    </button>
                                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                                        Passwords are shown as plain text here so you can see what you’re sending.
                                    </p>
                                </>
                            )}
                        </Form>

                        {outcome === 'created' && created && (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
                                Created user #{created.id}: {created.name} ({created.email}). Notice the email arrived
                                lowercased: that was <code className="font-mono text-xs">#[transform(lowercase)]</code>.
                            </div>
                        )}
                    </div>

                    <RulesView source={sources[FILE] ?? ''} errors={errors} outcome={outcome} />
                </section>

                <RoundTrip outcome={outcome} errorCount={Object.keys(errors).length} />
                <ApiComparison values={values} />
                <RecentUsers users={users} />
                <PhpComparison />
            </main>
        </div>
    );
}

function Field({
    label,
    name,
    value,
    onChange,
    error,
}: {
    label: string;
    name: string;
    value: string;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    error?: string;
}) {
    return (
        <label className="flex flex-col gap-1">
            <span className="flex items-baseline justify-between text-sm font-medium">
                {label}
                <code className="font-mono text-[11px] font-normal text-zinc-400 dark:text-zinc-500">
                    name="{name}"
                </code>
            </span>
            <input
                name={name}
                value={value}
                onChange={onChange}
                autoComplete="off"
                className={`rounded-lg border bg-white px-3 py-2 font-mono text-sm outline-none focus:ring-2 dark:bg-zinc-950 ${
                    error
                        ? 'border-rose-400 focus:ring-rose-200 dark:border-rose-700 dark:focus:ring-rose-900'
                        : 'border-zinc-300 focus:ring-zinc-200 dark:border-zinc-700 dark:focus:ring-zinc-800'
                }`}
            />
            {error && <span className="text-xs text-rose-600 dark:text-rose-400">{error}</span>}
        </label>
    );
}

/** Shows the SignUp struct, colouring each field's rules by the last submission's result. */
function RulesView({ source, errors, outcome }: { source: string; errors: Record<string, string>; outcome: Outcome }) {
    const lines = source.split('\n');
    const start = lines.findIndex((line) => line.startsWith('#[laravel::input'));
    const end = lines.findIndex((line, index) => index > start && line === '}');
    const shown = start === -1 ? [] : lines.slice(start, end + 1);

    // Each field's attribute lines belong to the `name: Type` line that follows them.
    const fieldOf = (index: number): string | undefined => {
        for (let i = index; i < shown.length; i++) {
            const match = /^\s+(\w+): /.exec(shown[i]);
            if (match) return match[1];
            if (!shown[i].trim().startsWith('#[')) return undefined;
        }
        return undefined;
    };

    return (
        <div className="flex min-w-0 flex-col gap-3">
            <span className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                The rules, in {FILE}
            </span>
            <div className="overflow-auto rounded-xl bg-[#040b12] py-3 font-mono text-[12.5px] leading-6 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                {shown.map((text, index) => {
                    const field = index > 1 ? fieldOf(index) : undefined;
                    const failed = field && errors[field];
                    const passed = field && outcome !== 'idle' && !errors[field];
                    return (
                        <div
                            key={index}
                            className={`flex transition ${failed ? 'bg-rose-500/25' : passed ? 'bg-emerald-500/15' : ''}`}
                        >
                            <span className="w-8 shrink-0 pr-3 text-right text-zinc-600 select-none">
                                {failed ? '✗' : passed ? '✓' : ''}
                            </span>
                            <span className="pr-4 whitespace-pre text-zinc-100">{text || ' '}</span>
                        </div>
                    );
                })}
            </div>
            <ul className="flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                <li>
                    <InlineCode text="`fills = User`: the struct may fill a User, and only these three columns. Extra fields a user sneaks into the form are ignored." />
                </li>
                <li>
                    <InlineCode text="`#[validate(anyone)]`: who may submit. Leave it out and the code doesn't compile." />
                </li>
                <li>
                    <InlineCode text="`confirmed` compares `password` with a `password_confirmation` field; `password` requires 8+ characters by default." />
                </li>
                <li>
                    <InlineCode text="`Password` is hashed automatically when `create!` saves it; the plain text is never stored." />
                </li>
            </ul>
        </div>
    );
}

function RoundTrip({ outcome, errorCount }: { outcome: Outcome; errorCount: number }) {
    const shared = [
        { title: 'Browser', text: 'POST /learn/forms with the form fields and the CSRF token Inertia adds for you' },
        { title: 'Web middleware', text: 'Session starts; PreventRequestForgery checks the CSRF token' },
        { title: 'Valid<SignUp>', text: 'Lowercases the email, then checks every rule on every field' },
    ];
    const invalid = [
        { title: 'Handler skipped', text: 'store() never runs: there is nothing to defend against inside it' },
        { title: '302 back', text: 'Errors and your input go in the session; Inertia hands the page an `errors` prop' },
    ];
    const valid = [
        { title: 'store() runs', text: '`create!(User { ..form })` hashes the password and inserts the row' },
        {
            title: '302 back + flash',
            text: '`inertia::flash("created", …)` puts the new user in the page’s flash data',
        },
    ];

    const box = (item: { title: string; text: string }, state: 'on' | 'off' | 'good' | 'bad') => (
        <div
            key={item.title}
            className={`flex flex-col gap-1 rounded-xl border p-3 transition ${
                state === 'good'
                    ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40'
                    : state === 'bad'
                      ? 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40'
                      : state === 'on'
                        ? 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900'
                        : 'border-zinc-200 bg-white opacity-40 dark:border-zinc-800 dark:bg-zinc-900'
            }`}
        >
            <span className="text-sm font-semibold">{item.title}</span>
            <span className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                <InlineCode text={item.text} />
            </span>
        </div>
    );

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">What happened on the server</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {outcome === 'idle'
                        ? 'Submit the form and the path it took lights up.'
                        : outcome === 'invalid'
                          ? `Validation failed on ${errorCount} field${errorCount === 1 ? '' : 's'}: the red path.`
                          : 'Everything passed: the green path.'}
                </p>
            </div>
            <div className="grid gap-3 lg:grid-cols-[repeat(3,1fr)_1.6fr]">
                {shared.map((item) => box(item, outcome === 'idle' ? 'off' : 'on'))}
                <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-2 gap-2">
                        {invalid.map((item) => box(item, outcome === 'invalid' ? 'bad' : 'off'))}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {valid.map((item) => box(item, outcome === 'created' ? 'good' : 'off'))}
                    </div>
                </div>
            </div>
        </section>
    );
}

function ApiComparison({ values }: { values: Values }) {
    const [result, setResult] = useState<{ status: number; body: string } | null>(null);

    const send = async () => {
        const response = await fetch('/api/learn/forms', {
            method: 'POST',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify(values),
        });
        const text = await response.text();
        let body = text;
        try {
            body = JSON.stringify(JSON.parse(text), null, 2);
        } catch {
            // Not JSON: show it as it came.
        }
        setResult({ status: response.status, body });
    };

    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex max-w-2xl flex-col gap-1">
                    <h2 className="text-lg font-semibold">The same rules, from an API client</h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        <InlineCode text="POST /api/learn/forms uses the exact same `SignUp` struct. An API client can't follow a redirect back to a form, so it gets `422 Unprocessable Content` with the errors as JSON instead. Sends whatever is in the form above." />
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void send()}
                    className="rounded-lg bg-zinc-900 px-4 py-2 font-mono text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                    Send as JSON
                </button>
            </div>
            {result && (
                <div className="flex flex-col gap-2">
                    <span
                        className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            result.status < 400
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                        }`}
                    >
                        HTTP {result.status}
                    </span>
                    <pre className="max-h-72 overflow-auto rounded-xl bg-[#040b12] p-4 font-mono text-[12px] leading-5 text-zinc-100 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                        {result.body}
                    </pre>
                </div>
            )}
        </section>
    );
}

function RecentUsers({ users }: { users: User[] }) {
    return (
        <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Newest users</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Sent as props by the page’s handler. After a successful sign-up, the redirect back reloads them, so your
                new user appears at the top.
            </p>
            <ul className="flex flex-col divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
                {users.length === 0 && <li className="px-4 py-3 text-sm text-zinc-400">No users yet.</li>}
                {users.map((user) => (
                    <li key={user.id} className="flex items-center gap-4 px-4 py-2.5 text-sm">
                        <span className="font-mono text-xs text-zinc-400">#{user.id}</span>
                        <span className="font-medium">{user.name}</span>
                        <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{user.email}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function PhpComparison() {
    const rows = [
        [
            'Describe the input',
            'A FormRequest class with a rules() array',
            'A struct with #[validate(...)] on each field',
        ],
        ['A rule', "'email' => 'required|email|unique:users'", '#[validate(required, email, unique(User::email))]'],
        ['Who may submit', 'authorize() returning true', '#[validate(anyone)], required or it won’t compile'],
        ['Mass assignment', 'protected $fillable = [...]', 'fills = User: only the struct’s fields'],
        ['Get the clean input', '$request->validated()', 'Valid(form): Valid<SignUp>'],
        ['Hash the password', 'Hash::make($password)', 'Automatic for a Password field'],
        ['Flash a message', "back()->with('created', ...)", 'inertia::flash("created", ...)'],
        ['Typo in a rule name', 'Error when the form is submitted', 'Compile error'],
    ];

    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">The same ideas in PHP Laravel</h2>
            <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase dark:bg-zinc-900 dark:text-zinc-400">
                        <tr>
                            <th className="px-4 py-2.5 font-semibold" />
                            <th className="px-4 py-2.5 font-semibold">PHP Laravel</th>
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
