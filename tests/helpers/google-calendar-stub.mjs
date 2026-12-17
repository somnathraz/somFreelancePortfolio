export const calendar = { busy: [], events: [] };

export async function getBusyTimes() {
    return calendar.busy;
}

export async function createCalendarEvent(summary, description, start, end, attendeeEmail) {
    calendar.events.push({ summary, description, start, end, attendeeEmail });
    return {
        id: 'test-event',
        start: { dateTime: start.toISOString() },
        end: { dateTime: end.toISOString() },
    };
}

export function getGoogleApiErrorMessage(error) {
    return String(error);
}
