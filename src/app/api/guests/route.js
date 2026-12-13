import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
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

export async function GET(request) {
  const auth = await getStudioUser(request);
  await connectDB();

  const { searchParams } = new URL(request.url);
  const invitationId = searchParams.get('invitationId');
  const side = searchParams.get('side');
  const invitationStatus = searchParams.get('invitationStatus');
  const rsvpStatus = searchParams.get('rsvpStatus');
  const search = searchParams.get('search');

  const userInvs = await Invitation.find({ user_id: auth.id }).select('_id title slug').lean();
  const invMap = new Map(userInvs.map((i) => [String(i._id), i]));
  const invIds = userInvs.map((i) => i._id);

  const baseQuery = {
    invitation_id:
      invitationId && invitationId !== 'all' ? invitationId : { $in: invIds },
  };

  const allForCounts = await Guest.find(baseQuery).lean();
  const counts = {
    total: allForCounts.length,
    brideHeadcount: allForCounts
      .filter((g) => g.side === 'Bride')
      .reduce((s, g) => s + (g.attendees_count || 1), 0),
    groomHeadcount: allForCounts
      .filter((g) => g.side === 'Groom')
      .reduce((s, g) => s + (g.attendees_count || 1), 0),
    brideEntries: allForCounts.filter((g) => g.side === 'Bride').length,
    groomEntries: allForCounts.filter((g) => g.side === 'Groom').length,
    sentCount: allForCounts.filter((g) => g.invitation_status === 'Sent').length,
    acceptedCount: allForCounts.filter((g) => g.rsvp_status === 'Accepted').length,
    pendingCount: allForCounts.filter((g) => g.rsvp_status === 'Pending').length,
    declinedCount: allForCounts.filter((g) => g.rsvp_status === 'Declined').length,
    maybeCount: allForCounts.filter((g) => g.rsvp_status === 'Maybe').length,
  };

  const filterQuery = { ...baseQuery };
  if (side && side !== 'All') filterQuery.side = side;
  if (invitationStatus && invitationStatus !== 'All') {
    filterQuery.invitation_status = invitationStatus;
  }
  if (rsvpStatus && rsvpStatus !== 'All') filterQuery.rsvp_status = rsvpStatus;
  if (search && search.trim()) {
    filterQuery.name = { $regex: search.trim(), $options: 'i' };
  }

  const guests = await Guest.find(filterQuery).sort({ createdAt: -1 }).lean();
  const formatted = guests.map((g) => {
    const inv = invMap.get(String(g.invitation_id));
    return {
      ...g,
      id: String(g._id),
      invitation_id: String(g.invitation_id),
      invitation_title: inv?.title || '',
      invitation_slug: inv?.slug || '',
    };
  });

  return NextResponse.json({ guests: formatted, counts });
}

export async function POST(request) {
  const auth = await getStudioUser(request);
  await connectDB();

  const body = await request.json();
  const inv = body.invitation_id
    ? await Invitation.findOne({ _id: body.invitation_id, user_id: auth.id }).lean()
    : await Invitation.findOne({ user_id: auth.id }).lean();

  if (!inv) {
    return NextResponse.json({ error: 'Selected invitation not found.' }, { status: 404 });
  }
  if (!body.name?.trim()) {
    return NextResponse.json({ error: 'Guest name is required.' }, { status: 400 });
  }

  const rsvpStatus = VALID_RSVP_STATUS.has(body.rsvp_status) ? body.rsvp_status : 'Pending';
  const created = await Guest.create({
    invitation_id: inv._id,
    name: body.name.trim(),
    category: normalizeCategory(body.category),
    side: VALID_SIDES.has(body.side) ? body.side : 'Bride',
    attendees_count: Math.max(1, Math.min(20, Number(body.attendees_count) || 1)),
    invitation_status: VALID_INV_STATUS.has(body.invitation_status)
      ? body.invitation_status
      : 'Not Sent',
    rsvp_status: rsvpStatus,
    rsvp_token: crypto.randomBytes(12).toString('hex'),
    meal_preference: (body.meal_preference || '').trim(),
    special_requests: (body.special_requests || '').trim(),
    responded_at: rsvpStatus !== 'Pending' ? new Date() : null,
  });

  const obj = created.toObject();
  return NextResponse.json(
    {
      guest: {
        ...obj,
        id: String(obj._id),
        invitation_id: String(inv._id),
        invitation_title: inv.title,
        invitation_slug: inv.slug,
      },
    },
    { status: 201 }
  );
}
