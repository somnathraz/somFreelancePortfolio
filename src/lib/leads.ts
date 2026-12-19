import { MongoClient, ObjectId, type Collection } from 'mongodb';

export const LEAD_TYPES = ['enquiry', 'calculator', 'booking'] as const;
export type LeadType = (typeof LEAD_TYPES)[number];

export type LeadStatus =
    | 'received'
    | 'email_sent'
    | 'email_failed'
    | 'booked'
    | 'booking_failed'
    | 'slot_taken';

export interface NewLead {
    type: LeadType;
    name?: string;
    contact: string;
    /** One line for the list view. */
    summary: string;
    /** Everything else the visitor sent, shown when the lead is opened. */
    details: Record<string, string | undefined>;
}

interface LeadDocument {
    type: LeadType;
    name: string;
    contact: string;
    summary: string;
    details: Record<string, string>;
    status: LeadStatus;
    createdAt: Date;
}

export interface Lead extends LeadDocument {
    id: string;
}

export const LEADS_PER_PAGE = 50;

// A visitor never waits longer than this for the database.
const DB_TIMEOUT_MS = 4000;
const MAX_TEXT = 4000;

let clientPromise: Promise<MongoClient> | undefined;

async function leadsCollection(): Promise<Collection<LeadDocument>> {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not set');

    if (!clientPromise) {
        const connecting = new MongoClient(uri, {
            maxPoolSize: 5,
            serverSelectionTimeoutMS: DB_TIMEOUT_MS,
        }).connect();
        clientPromise = connecting;
        // Let the next request retry instead of reusing a failed connection.
        connecting.catch(() => {
            if (clientPromise === connecting) clientPromise = undefined;
        });
    }
    const client = await clientPromise;
    return client.db(process.env.MONGODB_DB || 'somsite').collection<LeadDocument>('leads');
}

async function withTimeout<T>(work: Promise<T>): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Database timed out')), DB_TIMEOUT_MS);
    });
    try {
        return await Promise.race([work, timeout]);
    } finally {
        clearTimeout(timer);
    }
}

const clip = (value: string) => value.slice(0, MAX_TEXT);

/** Saves a lead and returns its id. Returns null, never throws, if it cannot. */
export async function saveLead(lead: NewLead): Promise<string | null> {
    if (!process.env.MONGODB_URI) return null;
    try {
        const details: Record<string, string> = {};
        for (const [label, value] of Object.entries(lead.details)) {
            if (value) details[label] = clip(value);
        }
        const document: LeadDocument = {
            type: lead.type,
            name: clip(lead.name ?? ''),
            contact: clip(lead.contact),
            summary: clip(lead.summary),
            details,
            status: 'received',
            createdAt: new Date(),
        };
        const result = await withTimeout(
            leadsCollection().then((leads) => leads.insertOne(document))
        );
        return result.insertedId.toHexString();
    } catch (error) {
        console.error('Failed to save lead:', error);
        return null;
    }
}

/** Records how the email or calendar step went. Never throws. */
export async function setLeadStatus(id: string | null, status: LeadStatus): Promise<void> {
    if (!id) return;
    try {
        await withTimeout(
            leadsCollection().then((leads) =>
                leads.updateOne({ _id: new ObjectId(id) }, { $set: { status } })
            )
        );
    } catch (error) {
        console.error('Failed to update lead status:', error);
    }
}

/** Newest first. Throws if the database cannot be reached. */
export async function listLeads(
    type: LeadType | undefined,
    page: number
): Promise<{ leads: Lead[]; total: number }> {
    const filter = type ? { type } : {};
    return withTimeout(
        leadsCollection().then(async (collection) => {
            const [documents, total] = await Promise.all([
                collection
                    .find(filter)
                    .sort({ _id: -1 })
                    .skip((page - 1) * LEADS_PER_PAGE)
                    .limit(LEADS_PER_PAGE)
                    .toArray(),
                collection.countDocuments(filter),
            ]);
            return {
                total,
                leads: documents.map(({ _id, ...lead }) => ({ ...lead, id: _id.toHexString() })),
            };
        })
    );
}
