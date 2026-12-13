import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getStudioUser } from '@/lib/auth';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';

export async function GET(request) {
  try {
    const auth = await getStudioUser(request);
    await connectDB();

  const invitations = await Invitation.find({ user_id: auth.id }).sort({ wedding_date: 1 }).lean();
  const invIds = invitations.map((i) => i._id);
  const guests = await Guest.find({ invitation_id: { $in: invIds } }).lean();

  const summary = {
    totalInvitations: invitations.length,
    publishedInvitations: invitations.filter((i) => i.status === 'published').length,
    totalGuestsBride: guests
      .filter((g) => g.side === 'Bride')
      .reduce((s, g) => s + (g.attendees_count || 1), 0),
    totalGuestsGroom: guests
      .filter((g) => g.side === 'Groom')
      .reduce((s, g) => s + (g.attendees_count || 1), 0),
    brideEntries: guests.filter((g) => g.side === 'Bride').length,
    groomEntries: guests.filter((g) => g.side === 'Groom').length,
    invitationsSent: guests.filter((g) => g.invitation_status === 'Sent').length,
    confirmedGuests: guests
      .filter((g) => g.rsvp_status === 'Accepted')
      .reduce((s, g) => s + (g.attendees_count || 1), 0),
    confirmedEntries: guests.filter((g) => g.rsvp_status === 'Accepted').length,
    pendingResponses: guests.filter((g) => g.rsvp_status === 'Pending').length,
    declinedInvitations: guests.filter((g) => g.rsvp_status === 'Declined').length,
    maybeResponses: guests.filter((g) => g.rsvp_status === 'Maybe').length,
    totalGuestEntries: guests.length,
  };

  const today = new Date().toISOString().slice(0, 10);
  const upcomingRaw =
    invitations.find((inv) => inv.status === 'published' && inv.wedding_date >= today) ||
    invitations.find((inv) => inv.wedding_date >= today) ||
    invitations[0] ||
    null;

  const upcomingInvitation = upcomingRaw
    ? { ...upcomingRaw, id: String(upcomingRaw._id) }
    : null;

  return NextResponse.json({ summary, upcomingInvitation });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Database connection failed.' },
      { status: 500 }
    );
  }
}
