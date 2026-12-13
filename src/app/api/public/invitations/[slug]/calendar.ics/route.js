import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Invitation from '@/models/Invitation';

export async function GET(_request, { params }) {
  await connectDB();
  const { slug } = await params;
  const invitation = await Invitation.findOne({ slug }).lean();

  if (!invitation) {
    return new NextResponse('Invitation not found', { status: 404 });
  }

  const dateClean = invitation.wedding_date.replace(/-/g, '');
  const [rawH = '08', rawM = '30'] = (invitation.wedding_time || '08:30').split(':');
  const hh = String(rawH).padStart(2, '0');
  const mm = String(rawM).padStart(2, '0');
  const startDt = `${dateClean}T${hh}${mm}00`;

  const [rawEH, rawEM] = (invitation.wedding_end_time || '15:30').split(':');
  const endH = String(rawEH || String((Number(hh) + 4) % 24)).padStart(2, '0');
  const endM = String(rawEM || mm).padStart(2, '0');
  const endDt = `${dateClean}T${endH}${endM}00`;

  const location = [invitation.venue_name, invitation.venue_address].filter(Boolean).join(', ');
  const description = (invitation.invitation_message || '').replace(/\r?\n/g, '\\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Amorea Wedding//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${invitation.slug}@amorea.wed`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${startDt}`,
    `DTEND:${endDt}`,
    `SUMMARY:${invitation.title}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return new NextResponse(ics, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${invitation.slug}.ics"`,
    },
  });
}
