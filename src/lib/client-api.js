const TOKEN_KEY = 'amorea_auth_token';

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message = typeof data === 'object' && data?.error ? data.error : 'Request failed';
    throw new Error(message);
  }

  return data;
}

export function buildGoogleCalendarUrl(inv) {
  if (!inv?.wedding_date) return '#';
  const dateClean = inv.wedding_date.replace(/-/g, '');
  const [rawH = '08', rawM = '30'] = (inv.wedding_time || '08:30').split(':');
  const hh = String(rawH).padStart(2, '0');
  const mm = String(rawM).padStart(2, '0');
  const [rawEH, rawEM] = (inv.wedding_end_time || '').split(':');
  const endH = rawEH
    ? String(rawEH).padStart(2, '0')
    : String((Number(hh) + 4) % 24).padStart(2, '0');
  const endM = rawEM ? String(rawEM).padStart(2, '0') : mm;
  const dates = `${dateClean}T${hh}${mm}00/${dateClean}T${endH}${endM}00`;
  const location = [inv.venue_name, inv.venue_address].filter(Boolean).join(', ');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: inv.title || `${inv.bride_name} & ${inv.groom_name} Wedding`,
    dates,
    details: inv.invitation_message || 'Join us to celebrate our wedding day!',
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function getAppleCalendarUrl(slug) {
  return `/api/public/invitations/${encodeURIComponent(slug)}/calendar.ics`;
}

export function formatDotDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleDateString('en-US', { month: 'long' });
  const year = date.getFullYear();
  return `${day} · ${month} · ${year}`;
}

export function formatWeddingDate(dateStr) {
  if (!dateStr) return 'Date TBD';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr = '00'] = timeStr.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${mStr.padStart(2, '0')} ${period}`;
}

export function getPublicInvitationUrl(slug, guestToken = '') {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const base = `${origin}/invitation/${slug}`;
  return guestToken ? `${base}?guest=${encodeURIComponent(guestToken)}` : base;
}

export function parseTimeline(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
