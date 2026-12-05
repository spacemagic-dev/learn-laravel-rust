import { Form, Link } from '@inertiajs/react';

import AuthCard, { Field } from '@/components/AuthCard';

export default function Login() {
    return (
        <AuthCard title="Log in" footer={<Link href="/register">No account yet? Sign up</Link>}>
            <Form action="/login" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <Field label="Email" name="email" type="email" error={errors.email} autoComplete="email" />
                        <Field label="Password" name="password" type="password" autoComplete="current-password" />
                        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                            <input type="checkbox" name="remember" value="1" className="size-4" />
                            Remember me
                        </label>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-magic px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        >
                            Log in
                        </button>
                    </>
                )}
            </Form>
        </AuthCard>
    );
}
