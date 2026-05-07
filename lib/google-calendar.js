import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

// TODO: Replace with your Google OAuth Client ID
// Get this from console.cloud.google.com → APIs & Services → Credentials → OAuth 2.0 Client IDs
// Create an "iOS" client with bundle ID: com.innovativeadvisor.os
// Create a "Web application" client for web
export const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';

const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events',
];

export function useGoogleAuth() {
  const discovery = AuthSession.useAutoDiscovery('https://accounts.google.com');
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'advisoros' });

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: GOOGLE_CLIENT_ID,
      scopes: SCOPES,
      redirectUri,
      responseType: AuthSession.ResponseType.Token,
    },
    discovery
  );

  return { request, response, promptAsync, redirectUri };
}

// Fetch all events from Google Calendar for a given month
export async function fetchGoogleEvents(accessToken, year, month) {
  const timeMin = new Date(year, month, 1).toISOString();
  const timeMax = new Date(year, month + 1, 0, 23, 59, 59).toISOString();

  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}&singleEvents=true&orderBy=startTime`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) throw new Error('Failed to fetch Google Calendar events');
  const data = await res.json();
  return (data.items || []).map(ev => ({
    googleEventId: ev.id,
    title: ev.summary || '(No title)',
    date: (ev.start.dateTime || ev.start.date || '').slice(0, 10),
    time: ev.start.dateTime ? ev.start.dateTime.slice(11, 16) : '00:00',
    kind: 'meeting',
    priority: 'med',
    color: '#4A6B8A',
  }));
}

// Create an event in Google Calendar
export async function createGoogleEvent(accessToken, event) {
  const startDateTime = `${event.date}T${event.time}:00`;
  const endDateTime = `${event.date}T${addHour(event.time)}:00`;

  const body = {
    summary: event.title,
    start: { dateTime: startDateTime, timeZone: 'Africa/Johannesburg' },
    end: { dateTime: endDateTime, timeZone: 'Africa/Johannesburg' },
  };

  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) throw new Error('Failed to create Google Calendar event');
  const data = await res.json();
  return data.id;
}

// Delete an event from Google Calendar
export async function deleteGoogleEvent(accessToken, googleEventId) {
  await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${googleEventId}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
}

function addHour(time) {
  const [h, m] = time.split(':').map(Number);
  const newH = (h + 1) % 24;
  return `${String(newH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
