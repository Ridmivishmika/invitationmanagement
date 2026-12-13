import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';

export async function GET(request, { params }) {
  await connectDB();
  const { slug } = await params;
  const invitation = await Invitation.findOne({ slug }).lean();

  if (!invitation || invitation.status !== 'published') {
    return NextResponse.json(
      { error: 'Wedding invitation not found or not yet published.' },
      { status: 404 }
    );
  }

  const { searchParams } = new URL(request.url);
  const guestToken = searchParams.get('guest');
  let guest = null;
  if (guestToken) {
    const g = await Guest.findOne({
      invitation_id: invitation._id,
      rsvp_token: guestToken,
    })
      .select('name side attendees_count rsvp_status meal_preference special_requests rsvp_token')
      .lean();
    if (g) {
      guest = { ...g, id: String(g._id) };
    }
  }

  return NextResponse.json({
    invitation: { ...invitation, id: String(invitation._id) },
    guest,
  });
}
