import { Form, Link } from '@inertiajs/react';

import AuthCard, { Field } from '@/components/AuthCard';

export default function Register() {
    return (
        <AuthCard title="Create an account" footer={<Link href="/login">Already have an account? Log in</Link>}>
            <Form action="/register" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <Field label="Name" name="name" error={errors.name} autoComplete="name" />
                        <Field label="Email" name="email" type="email" error={errors.email} autoComplete="email" />
                        <Field
                            label="Password"
                            name="password"
                            type="password"
                            error={errors.password}
                            autoComplete="new-password"
                        />
                        <Field
                            label="Confirm password"
                            name="password_confirmation"
                            type="password"
                            autoComplete="new-password"
                        />
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-magic px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        >
                            Sign up
                        </button>
                    </>
                )}
            </Form>
        </AuthCard>
    );
}
