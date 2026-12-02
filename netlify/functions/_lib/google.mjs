/**
 * Cliente mínimo de Google Calendar (API REST, sin dependencias).
 *
 * Autenticación: OAuth con la cuenta de Urbana. Se guarda un refresh token
 * (variable de entorno, nunca en el código) y con él se pide un access token
 * de corta duración. Se usa OAuth y no una service account porque solo así
 * Google le manda la invitación por mail a la clienta.
 *
 * Variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN,
 * GOOGLE_CALENDAR_ID (el mail de la cuenta o "primary").
 */

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const API = 'https://www.googleapis.com/calendar/v3'

let cached = { token: null, expiresAt: 0 }

function requireEnv(name) {
  const value = process.env[name]
  if (!value) throw new Error(`Falta la variable de entorno ${name}`)
  return value
}

async function accessToken() {
  if (cached.token && Date.now() < cached.expiresAt - 60_000) return cached.token
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: requireEnv('GOOGLE_CLIENT_ID'),
      client_secret: requireEnv('GOOGLE_CLIENT_SECRET'),
      refresh_token: requireEnv('GOOGLE_REFRESH_TOKEN'),
      grant_type: 'refresh_token',
    }),
  })
  if (!res.ok) throw new Error(`Google OAuth respondió ${res.status}`)
  const data = await res.json()
  cached = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 }
  return cached.token
}

async function call(path, { method = 'GET', query, body } = {}) {
  const url = new URL(API + path)
  for (const [k, v] of Object.entries(query ?? {})) if (v != null) url.searchParams.set(k, v)
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    // El detalle va al log del servidor, nunca a la clienta.
    console.error('Google Calendar', method, path, res.status, await res.text())
    throw new Error(`Google Calendar respondió ${res.status}`)
  }
  return res.status === 204 ? null : res.json()
}

const calendarPath = () => `/calendars/${encodeURIComponent(requireEnv('GOOGLE_CALENDAR_ID'))}/events`

/** Todos los eventos (expandidos) entre dos instantes ISO. */
export async function listEvents({ timeMin, timeMax, privateExtendedProperty }) {
  const items = []
  let pageToken
  do {
    const page = await call(calendarPath(), {
      query: {
        timeMin,
        timeMax,
        singleEvents: 'true',
        orderBy: 'startTime',
        maxResults: '250',
        privateExtendedProperty,
        pageToken,
      },
    })
    items.push(...(page.items ?? []))
    pageToken = page.nextPageToken
  } while (pageToken)
  return items
}

/** Crea el evento. Con `notify`, Google le manda la invitación a los invitados. */
export function insertEvent(event, { notify }) {
  return call(calendarPath(), { method: 'POST', query: { sendUpdates: notify ? 'all' : 'none' }, body: event })
}

export function patchEvent(eventId, patch) {
  return call(`${calendarPath()}/${encodeURIComponent(eventId)}`, { method: 'PATCH', query: { sendUpdates: 'none' }, body: patch })
}
