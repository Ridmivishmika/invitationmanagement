import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { connectDB } from '@/lib/mongodb';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';

const ALLOWED_RSVP = new Set(['Accepted', 'Declined', 'Maybe']);

export async function POST(request, { params }) {
  await connectDB();
  const { slug } = await params;
  const invitation = await Invitation.findOne({ slug, status: 'published' }).lean();

  if (!invitation) {
    return NextResponse.json(
      { error: 'Published wedding invitation not found.' },
      { status: 404 }
    );
  }

  const {
    guest_name,
    rsvp_status,
    attendees_count = 1,
    meal_preference = '',
    special_requests = '',
    rsvp_token,
    side = 'Bride',
  } = await request.json();

  if (!guest_name?.trim()) {
    return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
  }
  if (!ALLOWED_RSVP.has(rsvp_status)) {
    return NextResponse.json(
      { error: 'Please select Accept, Decline, or Maybe.' },
      { status: 400 }
    );
  }

  const safeCount = Math.max(1, Math.min(20, Number(attendees_count) || 1));
  const now = new Date();

  if (rsvp_token) {
    const existingGuest = await Guest.findOne({
      invitation_id: invitation._id,
      rsvp_token,
    });
    if (!existingGuest) {
      return NextResponse.json(
        { error: 'Unauthorized RSVP token. You can only update your own invitation response.' },
        { status: 403 }
      );
    }

    existingGuest.name = guest_name.trim();
    existingGuest.rsvp_status = rsvp_status;
    existingGuest.attendees_count = safeCount;
    existingGuest.meal_preference = meal_preference.trim();
    existingGuest.special_requests = special_requests.trim();
    existingGuest.responded_at = now;
    await existingGuest.save();

    return NextResponse.json({
      guest: {
        id: String(existingGuest._id),
        name: existingGuest.name,
        side: existingGuest.side,
        attendees_count: existingGuest.attendees_count,
        rsvp_status: existingGuest.rsvp_status,
        meal_preference: existingGuest.meal_preference,
        special_requests: existingGuest.special_requests,
        rsvp_token: existingGuest.rsvp_token,
      },
      message: 'Thank you! Your RSVP has been updated.',
    });
  }

  // Prevent overwriting an existing invited guest without their personal token
  const escaped = guest_name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const collision = await Guest.findOne({
    invitation_id: invitation._id,
    name: { $regex: `^${escaped}$`, $options: 'i' },
  }).lean();

  if (collision) {
    return NextResponse.json(
      {
        error:
          'A guest with this name is already on the guest list. Please use your personal invitation link to update your RSVP.',
      },
      { status: 403 }
    );
  }

  const newToken = crypto.randomBytes(12).toString('hex');
  const created = await Guest.create({
    invitation_id: invitation._id,
    name: guest_name.trim(),
    category: 'Other',
    side: side === 'Groom' ? 'Groom' : 'Bride',
    attendees_count: safeCount,
    invitation_status: 'Sent',
    rsvp_status,
    rsvp_token: newToken,
    meal_preference: meal_preference.trim(),
    special_requests: special_requests.trim(),
    responded_at: now,
  });

  return NextResponse.json(
    {
      guest: {
        id: String(created._id),
        name: created.name,
        side: created.side,
        attendees_count: created.attendees_count,
        rsvp_status: created.rsvp_status,
        meal_preference: created.meal_preference,
        special_requests: created.special_requests,
        rsvp_token: created.rsvp_token,
      },
      message: 'Thank you! Your RSVP has been recorded.',
    },
    { status: 201 }
  );
}
