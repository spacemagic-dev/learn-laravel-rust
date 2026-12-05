import { Form, Link } from '@inertiajs/react';
import { useState } from 'react';

import { InlineCode } from '@/learn/FileDetail';
import LearnHeader from '@/learn/LearnHeader';

interface User {
    id: number;
    name: string;
    email: string;
}

interface Props {
    user: User | null;
    session: { id: string; row: { userId: number | null; ipAddress: string | null; lastActivity: string } | null };
    users: User[];
    sources: Record<string, string>;
}

const AUTH_FILE = 'src/http/handlers/learn/auth.rs';
const ROUTES_FILE = 'src/routes/web.rs';

export default function Auth({ user, session, users, sources }: Props) {
    return (
        <div className="min-h-screen bg-sky text-ink dark:text-zinc-100 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
            <LearnHeader active={6} />

            <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-12 px-6 py-10">
                <section className="flex flex-col gap-4">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">Lesson 6</span>
                    <h1 className="max-w-3xl font-semibold tracking-tight text-5xl leading-[1.05]">Logging in</h1>
                    <p className="max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                        HTTP forgets you between requests. A cookie reminds the server which session is yours, and the
                        session remembers which user you are. Log in and out below and watch that chain change.
                    </p>
                </section>

                <Chain user={user} session={session} />

                <section className="grid gap-6 lg:grid-cols-2">
                    {user ? <LoggedIn user={user} /> : <LoginForm users={users} />}
                    <LockedDoor loggedIn={user !== null} />
                </section>

                <section className="flex flex-col gap-4">
                    <h2 className="text-lg font-semibold">The code that does it</h2>
                    <div className="grid gap-4 lg:grid-cols-2">
                        <Excerpt
                            file={AUTH_FILE}
                            source={sources[AUTH_FILE]}
                            find="auth.attempt"
                            note="`attempt` finds the user by email, checks the password against the hash, starts a fresh session ID and stores the user in it. A wrong email or password comes back as a normal validation error on the email field."
                        />
                        <Excerpt
                            file={ROUTES_FILE}
                            source={sources[ROUTES_FILE]}
                            find="route.middleware(Authenticate)"
                            note="Every route inside this group needs a logged-in user. Guests are redirected to the page marked `#[laravel::auth::page(login)]`: the app's real login page at /login."
                        />
                        <Excerpt
                            file={AUTH_FILE}
                            source={sources[AUTH_FILE]}
                            find="pub async fn secret"
                            note="`Authenticated<User>` is the logged-in user, already loaded. The handler can't be called without one, so there's no `if (!user)` check to forget."
                        />
                        <Excerpt
                            file={AUTH_FILE}
                            source={sources[AUTH_FILE]}
                            find="auth.logout()"
                            note="`logout` empties the session and gives it a new ID and CSRF token. `clear_history` stops the back button from showing pages you saw while logged in."
                        />
                    </div>
                </section>

                <PhpComparison />
            </main>
        </div>
    );
}

function Chain({ user, session }: { user: User | null; session: Props['session'] }) {
    const row = session.row;
    const node = 'flex flex-col gap-1.5 rounded-2xl border-2 p-5 transition';
    const on = 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/30';
    const off = 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900';

    return (
        <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">How the server knows who you are, right now</h2>
            <div className="grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
                <div className={`${node} ${on}`}>
                    <span className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                        1. Your browser’s cookie
                    </span>
                    <span className="font-mono text-sm">session id {session.id}</span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Encrypted by EncryptCookies; sent with every request to this site.
                    </span>
                </div>
                <Arrow active />
                <div className={`${node} ${row ? on : off}`}>
                    <span className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                        2. Your row in the sessions table
                    </span>
                    {row ? (
                        <>
                            <span className="font-mono text-sm">
                                user_id:{' '}
                                <span
                                    className={row.userId ? 'text-emerald-700 dark:text-emerald-300' : 'text-zinc-400'}
                                >
                                    {row.userId ?? 'NULL'}
                                </span>
                            </span>
                            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                                ip {row.ipAddress} · last seen {new Date(row.lastActivity).toLocaleTimeString()}
                            </span>
                        </>
                    ) : (
                        <span className="text-sm text-zinc-500 dark:text-zinc-400">
                            Not saved yet: the session is written at the end of a request. Reload and it appears.
                        </span>
                    )}
                </div>
                <Arrow active={user !== null} />
                <div className={`${node} ${user ? on : off}`}>
                    <span className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                        3. The user
                    </span>
                    {user ? (
                        <>
                            <span className="text-sm font-semibold">
                                #{user.id} {user.name}
                            </span>
                            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{user.email}</span>
                        </>
                    ) : (
                        <span className="text-sm text-zinc-500 dark:text-zinc-400">Nobody: you’re a guest.</span>
                    )}
                </div>
            </div>
        </section>
    );
}

function Arrow({ active }: { active: boolean }) {
    return (
        <span
            className={`hidden items-center text-2xl lg:flex ${active ? 'text-emerald-500' : 'text-zinc-300 dark:text-zinc-700'}`}
        >
            →
        </span>
    );
}

function LoginForm({ users }: { users: User[] }) {
    const [email, setEmail] = useState(users[0]?.email ?? '');
    const [password, setPassword] = useState('password');

    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold">Log in</h2>
            <div className="flex flex-col gap-1.5">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">Pick a user from the users table:</span>
                <div className="flex flex-wrap gap-1.5">
                    {users.map((user) => (
                        <button
                            key={user.id}
                            type="button"
                            onClick={() => setEmail(user.email)}
                            className={`rounded-full px-2.5 py-1 text-xs ring-1 transition ${
                                user.email === email
                                    ? 'bg-zinc-900 text-white ring-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                                    : 'bg-zinc-50 ring-zinc-200 hover:ring-zinc-400 dark:bg-zinc-800 dark:ring-zinc-700'
                            }`}
                        >
                            {user.name}
                        </button>
                    ))}
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    <InlineCode text="Users made by the factory have the password `password`; users from lesson 5's form used `correct-horse`." />
                </span>
            </div>
            <Form action="/learn/auth/login" method="post" className="flex flex-col gap-3">
                {({ errors, processing }) => (
                    <>
                        <label className="flex flex-col gap-1 text-sm font-medium">
                            Email
                            <input
                                name="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            {errors.email && (
                                <span className="text-xs text-rose-600 dark:text-rose-400">{errors.email}</span>
                            )}
                        </label>
                        <label className="flex flex-col gap-1 text-sm font-medium">
                            Password
                            <input
                                name="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
                            />
                        </label>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setPassword('wrong-password')}
                                className="text-xs text-zinc-500 underline underline-offset-2 dark:text-zinc-400"
                            >
                                Use a wrong password
                            </button>
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-magic px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        >
                            Log in (POST /learn/auth/login)
                        </button>
                    </>
                )}
            </Form>
            {users.length === 0 && (
                <p className="text-sm text-amber-700 dark:text-amber-300">
                    The users table is empty. Add some in{' '}
                    <Link href="/learn/models" className="underline">
                        lesson 4
                    </Link>{' '}
                    first.
                </p>
            )}
        </div>
    );
}

function LoggedIn({ user }: { user: User }) {
    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 dark:border-emerald-900 dark:bg-emerald-950/30">
            <h2 className="text-lg font-semibold">You’re logged in as {user.name}</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Your session’s ID changed the moment you logged in. That stops anyone who saw your old session ID from
                riding along on your login.
            </p>
            <Form action="/learn/auth/logout" method="post">
                {({ processing }) => (
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
                    >
                        Log out (POST /learn/auth/logout)
                    </button>
                )}
            </Form>
        </div>
    );
}

function LockedDoor({ loggedIn }: { loggedIn: boolean }) {
    const [apiStatus, setApiStatus] = useState<number | null>(null);

    const knock = async () => {
        const response = await fetch('/learn/auth/secret', { headers: { Accept: 'application/json' } });
        setApiStatus(response.status);
    };

    const steps = loggedIn
        ? ['Authenticate sees a user in your session', 'The secret page’s handler runs', 'You see the page']
        : [
              'Authenticate finds no user in your session',
              'It remembers the URL you wanted, then redirects you to the app’s login page, /login',
              'After you log in, Redirect::intended sends you on to the secret page',
          ];

    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold">The locked door: /learn/auth/secret</h2>
            <ol className="flex flex-col gap-2">
                {steps.map((step, index) => (
                    <li key={step} className="flex gap-3 text-sm">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
                            {index + 1}
                        </span>
                        <InlineCode text={step} />
                    </li>
                ))}
            </ol>
            <div className="flex flex-wrap items-center gap-2">
                <Link
                    href="/learn/auth/secret"
                    className="rounded-lg bg-magic px-4 py-2 text-sm font-semibold text-white"
                >
                    Try the door as a browser
                </Link>
                <button
                    type="button"
                    onClick={() => void knock()}
                    className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-700"
                >
                    Knock as an API client
                </button>
                {apiStatus !== null && (
                    <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                            apiStatus === 200
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                        }`}
                    >
                        HTTP {apiStatus}
                        {apiStatus === 401 ? ' Unauthorized: no redirect for API clients' : ''}
                    </span>
                )}
            </div>
        </div>
    );
}

function Excerpt({ file, source, find, note }: { file: string; source?: string; find: string; note: string }) {
    const lines = (source ?? '').split('\n');
    const hit = lines.findIndex((line) => line.includes(find));
    if (hit === -1) return null;
    const start = Math.max(0, hit - 2);
    const end = Math.min(lines.length, hit + 5);

    return (
        <div className="flex min-w-0 flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{file}</span>
            <div className="overflow-auto rounded-xl bg-[#040b12] py-2 font-mono text-[12px] leading-6 dark:bg-black/50 dark:ring-1 dark:ring-zinc-800">
                {lines.slice(start, end).map((text, offset) => (
                    <div key={offset} className={`flex ${start + offset === hit ? 'bg-orange-500/25' : ''}`}>
                        <span className="w-10 shrink-0 pr-3 text-right text-zinc-600 select-none">
                            {start + offset + 1}
                        </span>
                        <span className="pr-4 whitespace-pre text-zinc-100">{text || ' '}</span>
                    </div>
                ))}
            </div>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                <InlineCode text={note} />
            </p>
        </div>
    );
}

function PhpComparison() {
    const rows = [
        ['Log in', 'Auth::attempt($credentials)', 'auth.attempt(&email, &password).await?'],
        ['Protect routes', "Route::middleware('auth')->group(...)", 'route.middleware(Authenticate).group(...)'],
        ['The current user', 'Auth::user() or $request->user()', 'Authenticated<User> or auth.user().await?'],
        ['Where guests go', "Route::get('/login', ...)->name('login')", '#[laravel::auth::page(login)]'],
        ['Back to where they were', "redirect()->intended('/dashboard')", 'Redirect::intended(show, ())'],
        ['Log out', 'Auth::logout(); $request->session()->invalidate();', 'auth.logout().await? (does both)'],
        ['Forgot to check for a user', 'null user, error at runtime', 'Authenticated<User> can’t be empty'],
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
