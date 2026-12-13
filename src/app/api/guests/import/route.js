import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { connectDB } from '@/lib/mongodb';
import { getStudioUser } from '@/lib/auth';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';

export async function POST(request) {
  const auth = await getStudioUser(request);
  await connectDB();

  const { invitation_id, guests } = await request.json();
  const inv = invitation_id
    ? await Invitation.findOne({ _id: invitation_id, user_id: auth.id }).lean()
    : await Invitation.findOne({ user_id: auth.id }).lean();

  if (!inv) {
    return NextResponse.json({ error: 'Invitation not found.' }, { status: 404 });
  }
  if (!Array.isArray(guests) || guests.length === 0) {
    return NextResponse.json({ error: 'No valid guest rows provided.' }, { status: 400 });
  }

  const docs = guests
    .filter((r) => r?.name?.trim())
    .map((r) => ({
      invitation_id: inv._id,
      name: r.name.trim(),
      category: String(r.category || 'Family').trim().slice(0, 60) || 'Family',
      side: r.side === 'Groom' ? 'Groom' : 'Bride',
      attendees_count: Math.max(1, Math.min(20, Number(r.attendees_count) || 1)),
      invitation_status: 'Not Sent',
      rsvp_status: 'Pending',
      rsvp_token: crypto.randomBytes(12).toString('hex'),
    }));

  if (docs.length > 0) {
    await Guest.insertMany(docs);
  }
  return NextResponse.json({ imported: docs.length });
}
