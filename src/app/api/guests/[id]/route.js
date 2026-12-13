import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getStudioUser } from '@/lib/auth';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';

const VALID_SIDES = new Set(['Bride', 'Groom']);
const VALID_INV_STATUS = new Set(['Not Sent', 'Sent']);
const VALID_RSVP_STATUS = new Set(['Pending', 'Accepted', 'Declined', 'Maybe']);

function normalizeCategory(val) {
  const trimmed = String(val ?? '').trim();
  return trimmed ? trimmed.slice(0, 60) : 'Family';
}

export async function PUT(request, { params }) {
  const auth = await getStudioUser(request);
  await connectDB();

  const { id } = await params;
  const existing = await Guest.findById(id);
  if (!existing) {
    return NextResponse.json({ error: 'Guest not found.' }, { status: 404 });
  }
  const inv = await Invitation.findOne({ _id: existing.invitation_id, user_id: auth.id }).lean();
  if (!inv) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 403 });
  }

  const body = await request.json();
  const nextName = (body.name ?? existing.name).trim();
  if (!nextName) {
    return NextResponse.json({ error: 'Guest name is required.' }, { status: 400 });
  }

  const nextRsvp = VALID_RSVP_STATUS.has(body.rsvp_status)
    ? body.rsvp_status
    : existing.rsvp_status;
  if (nextRsvp !== existing.rsvp_status && nextRsvp !== 'Pending') {
    existing.responded_at = new Date();
  }

  existing.name = nextName;
  if (body.category !== undefined) existing.category = normalizeCategory(body.category);
  if (VALID_SIDES.has(body.side)) existing.side = body.side;
  if (body.attendees_count) {
    existing.attendees_count = Math.max(1, Math.min(20, Number(body.attendees_count)));
  }
  if (VALID_INV_STATUS.has(body.invitation_status)) {
    existing.invitation_status = body.invitation_status;
  }
  existing.rsvp_status = nextRsvp;
  existing.meal_preference = (body.meal_preference ?? existing.meal_preference).trim();
  existing.special_requests = (body.special_requests ?? existing.special_requests).trim();

  await existing.save();
  const obj = existing.toObject();
  return NextResponse.json({
    guest: {
      ...obj,
      id: String(obj._id),
      invitation_id: String(inv._id),
      invitation_title: inv.title,
      invitation_slug: inv.slug,
    },
  });
}

export async function DELETE(request, { params }) {
  const auth = await getStudioUser(request);
  await connectDB();

  const { id } = await params;
  const existing = await Guest.findById(id);
  if (!existing) {
    return NextResponse.json({ error: 'Guest not found.' }, { status: 404 });
  }
  const inv = await Invitation.findOne({ _id: existing.invitation_id, user_id: auth.id }).lean();
  if (!inv) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 403 });
  }

  await existing.deleteOne();
  return NextResponse.json({ success: true });
}
