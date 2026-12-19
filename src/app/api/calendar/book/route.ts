import { NextRequest, NextResponse } from 'next/server';
import { createCalendarEvent, getBusyTimes, getGoogleApiErrorMessage } from '@/lib/google-calendar';
import { sendBookingConfirmation } from '@/lib/email';
import { MEETING_DURATION, YOUR_TIMEZONE, parseBookingRequest } from '@/lib/booking';
import { saveLead, setLeadStatus } from '@/lib/leads';
import { addMinutes } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';

export async function POST(request: NextRequest) {
    let leadId: string | null = null;
    let booked = false;
    try {
        const body: unknown = await request.json().catch(() => null);
        const parsed = parseBookingRequest(body, new Date());
        if (!parsed.ok) {
            return NextResponse.json({ error: parsed.error }, { status: 400 });
        }

        const { name, email, phone, projectDetails, timezone, start } = parsed.booking;
        const end = addMinutes(start, MEETING_DURATION);

        const callTime = `${formatInTimeZone(start, YOUR_TIMEZONE, 'd MMM yyyy, h:mm a')} IST`;
        leadId = await saveLead({
            type: 'booking',
            name,
            contact: email,
            summary: callTime,
            details: {
                'Call time': callTime,
                Phone: phone,
                'Client timezone': timezone,
                'Project details': projectDetails,
            },
        });

        // Double-check availability before booking
        const busySlots = await getBusyTimes(start, end);
        const isStillAvailable = !busySlots.some((busy: { start?: string | null; end?: string | null }) => {
            if (!busy.start || !busy.end) return false;
            const busyStart = new Date(busy.start);
            const busyEnd = new Date(busy.end);
            return start < busyEnd && end > busyStart;
        });

        if (!isStillAvailable) {
            await setLeadStatus(leadId, 'slot_taken');
            return NextResponse.json(
                { error: 'This time slot is no longer available. Please select another time.' },
                { status: 409 }
            );
        }

        const summary = `Project Discussion: ${name}`;
        const description = `
📋 Project Meeting

👤 Client: ${name}
📧 Email: ${email}
${phone ? `📱 Phone: ${phone}` : ''}
🌍 Client Timezone: ${timezone || 'Not specified'}

📝 Project Details:
${projectDetails || 'To be discussed on the call'}

---
${process.env.NEXT_PUBLIC_MEETING_URL ? `🔗 Meeting Link: ${process.env.NEXT_PUBLIC_MEETING_URL}` : ''}
    `.trim();

        const event = await createCalendarEvent(
            summary,
            description,
            start,
            end,
            email
        );

        booked = true;
        await setLeadStatus(leadId, 'booked');

        const meetingUrl = event.hangoutLink || process.env.NEXT_PUBLIC_MEETING_URL;

        try {
            await sendBookingConfirmation({
                clientName: name,
                clientEmail: email,
                clientPhone: phone,
                startTime: start,
                endTime: end,
                meetLink: meetingUrl ?? undefined,
                timezone: timezone,
                projectDetails: projectDetails,
            });
        } catch (emailError) {
            // Don't fail the booking if email fails — log and continue
            console.error('Failed to send confirmation email:', emailError);
        }

        return NextResponse.json({
            success: true,
            event: {
                id: event.id,
                htmlLink: event.htmlLink,
                hangoutLink: meetingUrl,
                start: event.start?.dateTime,
                end: event.end?.dateTime,
            },
        });
    } catch (error) {
        if (!booked) await setLeadStatus(leadId, 'booking_failed');
        const detail = getGoogleApiErrorMessage(error);
        console.error('Error creating booking:', detail, error);
        return NextResponse.json(
            {
                error: 'Failed to create booking. Please try again.',
                ...(process.env.NODE_ENV !== 'production' ? { detail } : {}),
            },
            { status: 500 }
        );
    }
}
