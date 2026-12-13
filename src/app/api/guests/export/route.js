import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getStudioUser } from '@/lib/auth';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';

export async function GET(request) {
  const auth = await getStudioUser(request);
  await connectDB();

  const { searchParams } = new URL(request.url);
  const invitationId = searchParams.get('invitationId');
  const side = searchParams.get('side');

  const userInvs = await Invitation.find({ user_id: auth.id }).select('_id').lean();
  const invIds = userInvs.map((i) => i._id);

  const query = {
    invitation_id:
      invitationId && invitationId !== 'all' ? invitationId : { $in: invIds },
  };
  if (side && side !== 'All') query.side = side;

  const rows = await Guest.find(query).sort({ side: 1, name: 1 }).lean();
  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const header = [
    'Name',
    'Category',
    'Side',
    'Attendees',
    'Invitation Status',
    'RSVP Status',
    'Meal Preference',
    'Special Requests',
  ].join(',');

  const lines = rows.map((r) =>
    [
      escapeCsv(r.name),
      escapeCsv(r.category),
      escapeCsv(r.side),
      r.attendees_count,
      escapeCsv(r.invitation_status),
      escapeCsv(r.rsvp_status),
      escapeCsv(r.meal_preference),
      escapeCsv(r.special_requests),
    ].join(',')
  );

  return new NextResponse([header, ...lines].join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="wedding-guests.csv"',
    },
  });
}
