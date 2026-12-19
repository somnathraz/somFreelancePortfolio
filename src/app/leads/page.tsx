import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isSignInConfigured, isValidSession, MIN_PASSWORD_LENGTH, SESSION_COOKIE } from '@/lib/leads-auth';
import { LEAD_TYPES, LEADS_PER_PAGE, listLeads, type LeadStatus, type LeadType } from '@/lib/leads';
import { cn } from '@/lib/utils';
import { signIn, signOut } from './actions';

export const metadata: Metadata = {
    title: 'Leads',
    robots: { index: false, follow: false },
};

const TYPE_LABELS: Record<LeadType, string> = {
    enquiry: 'Enquiry',
    calculator: 'Calculator',
    booking: 'Booking',
};

const FILTER_LABELS: Record<LeadType, string> = {
    enquiry: 'Enquiries',
    calculator: 'Calculator',
    booking: 'Bookings',
};

const STATUS_LABELS: Record<LeadStatus, string> = {
    received: 'Saved',
    email_sent: 'Email sent',
    email_failed: 'Email failed',
    booked: 'Booked',
    booking_failed: 'Booking failed',
    slot_taken: 'Slot was taken',
};

const NEEDS_ATTENTION = new Set<LeadStatus>(['email_failed', 'booking_failed', 'slot_taken']);

const formatDate = (date: Date) =>
    date.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });

function SignIn({ failed }: { failed: boolean }) {
    return (
        <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-4">
            <h1 className="text-2xl font-semibold">Leads</h1>
            {isSignInConfigured() ? (
                <form action={signIn} className="flex flex-col gap-3">
                    <label htmlFor="password" className="text-sm text-muted-foreground">
                        Password
                    </label>
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        aria-invalid={failed || undefined}
                        aria-describedby={failed ? 'sign-in-error' : undefined}
                    />
                    {failed && (
                        <p id="sign-in-error" role="alert" className="text-sm text-red-400">
                            That password is not correct.
                        </p>
                    )}
                    <Button type="submit">Sign in</Button>
                </form>
            ) : (
                <p className="text-sm text-muted-foreground">
                    Sign-in is off. Set LEADS_PASSWORD to at least {MIN_PASSWORD_LENGTH} characters, then
                    redeploy.
                </p>
            )}
        </main>
    );
}

function leadsUrl(type: LeadType | undefined, page = 1) {
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (page > 1) params.set('page', String(page));
    const query = params.toString();
    return query ? `/leads?${query}` : '/leads';
}

export default async function LeadsPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const [params, cookieStore] = await Promise.all([searchParams, cookies()]);
    if (!isValidSession(cookieStore.get(SESSION_COOKIE)?.value)) {
        return <SignIn failed={params.error === '1'} />;
    }

    const type = LEAD_TYPES.find((value) => value === params.type);
    const requestedPage = Number(params.page);
    const page = Number.isInteger(requestedPage) && requestedPage > 0 && requestedPage < 100_000 ? requestedPage : 1;

    const result = await listLeads(type, page).catch((error) => {
        console.error('Failed to load leads:', error);
        return null;
    });
    const lastPage = result ? Math.max(1, Math.ceil(result.total / LEADS_PER_PAGE)) : 1;

    return (
        <main className="mx-auto min-h-screen max-w-5xl px-4 py-10">
            <header className="flex items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold">Leads{result && ` (${result.total})`}</h1>
                <form action={signOut}>
                    <Button type="submit" variant="outline" size="sm">
                        Sign out
                    </Button>
                </form>
            </header>

            <nav aria-label="Filter leads" className="mt-6 flex flex-wrap gap-2">
                {[undefined, ...LEAD_TYPES].map((value) => (
                    <Button key={value ?? 'all'} asChild size="sm" variant={value === type ? 'default' : 'outline'}>
                        <Link href={leadsUrl(value)} prefetch={false} aria-current={value === type ? 'page' : undefined}>
                            {value ? FILTER_LABELS[value] : 'All'}
                        </Link>
                    </Button>
                ))}
            </nav>

            {!result && (
                <p role="alert" className="mt-8 text-sm text-red-400">
                    Could not reach the database. Check MONGODB_URI and the Atlas network access list, then reload.
                </p>
            )}
            {result?.leads.length === 0 && (
                <p className="mt-8 text-sm text-muted-foreground">No leads here yet.</p>
            )}

            <ul className="mt-6 divide-y divide-border">
                {result?.leads.map((lead) => (
                    <li key={lead.id}>
                        <details className="group py-3">
                            <summary className="grid cursor-pointer gap-x-4 gap-y-1 text-sm md:grid-cols-[11rem_6rem_1fr_1fr_7rem]">
                                <span className="text-muted-foreground">{formatDate(lead.createdAt)}</span>
                                <span>{TYPE_LABELS[lead.type]}</span>
                                <span className="min-w-0 break-words">
                                    {lead.name && <span className="block font-medium">{lead.name}</span>}
                                    <span className="block text-muted-foreground">{lead.contact}</span>
                                </span>
                                <span className="min-w-0 break-words">{lead.summary}</span>
                                <span
                                    className={cn(
                                        NEEDS_ATTENTION.has(lead.status) ? 'text-red-400' : 'text-muted-foreground'
                                    )}
                                >
                                    {STATUS_LABELS[lead.status]}
                                </span>
                            </summary>
                            <dl className="mt-4 grid gap-x-4 gap-y-2 rounded-md border p-4 text-sm md:grid-cols-[10rem_1fr]">
                                {Object.entries(lead.details).map(([label, value]) => (
                                    <div key={label} className="contents">
                                        <dt className="text-muted-foreground">{label}</dt>
                                        <dd className="min-w-0 whitespace-pre-wrap break-words">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </details>
                    </li>
                ))}
            </ul>

            {lastPage > 1 && (
                <nav aria-label="Pages" className="mt-6 flex items-center justify-between text-sm">
                    {page > 1 ? (
                        <Link href={leadsUrl(type, page - 1)} prefetch={false}>Newer</Link>
                    ) : <span />}
                    <span className="text-muted-foreground">Page {page} of {lastPage}</span>
                    {page < lastPage ? (
                        <Link href={leadsUrl(type, page + 1)} prefetch={false}>Older</Link>
                    ) : <span />}
                </nav>
            )}
        </main>
    );
}
