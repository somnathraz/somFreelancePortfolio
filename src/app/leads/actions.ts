'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSession, isCorrectPassword, SESSION_COOKIE, SESSION_SECONDS } from '@/lib/leads-auth';

export async function signIn(formData: FormData) {
    const password = formData.get('password');
    if (typeof password !== 'string' || !isCorrectPassword(password)) {
        // Slows down guessing.
        await new Promise((resolve) => setTimeout(resolve, 1000));
        redirect('/leads?error=1');
    }

    (await cookies()).set(SESSION_COOKIE, createSession(Date.now()), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/leads',
        maxAge: SESSION_SECONDS,
    });
    redirect('/leads');
}

export async function signOut() {
    (await cookies()).delete({ name: SESSION_COOKIE, path: '/leads' });
    redirect('/leads');
}
