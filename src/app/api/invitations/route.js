import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { connectDB } from '@/lib/mongodb';
import { getStudioUser } from '@/lib/auth';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function generateUniqueSlug(baseSlug) {
  const clean = slugify(baseSlug) || `wedding-${crypto.randomBytes(3).toString('hex')}`;
  let candidate = clean;
  let suffix = 1;
  while (await Invitation.exists({ slug: candidate })) {
    candidate = `${clean}-${suffix++}`;
  }
  return candidate;
}

export async function GET(request) {
  const auth = await getStudioUser(request);
  await connectDB();

  const invitations = await Invitation.find({ user_id: auth.id }).sort({ createdAt: -1 }).lean();
  const invIds = invitations.map((i) => i._id);
  const guests = await Guest.find({ invitation_id: { $in: invIds } }).lean();

  const formatted = invitations.map((inv) => {
    const gList = guests.filter((g) => String(g.invitation_id) === String(inv._id));
    return {
      ...inv,
      id: String(inv._id),
      guest_count: gList.length,
      bride_guests: gList
        .filter((g) => g.side === 'Bride')
        .reduce((sum, g) => sum + (g.attendees_count || 1), 0),
      groom_guests: gList
        .filter((g) => g.side === 'Groom')
        .reduce((sum, g) => sum + (g.attendees_count || 1), 0),
      confirmed_count: gList.filter((g) => g.rsvp_status === 'Accepted').length,
      pending_count: gList.filter((g) => g.rsvp_status === 'Pending').length,
    };
  });

  return NextResponse.json({ invitations: formatted });
}

export async function POST(request) {
  const auth = await getStudioUser(request);
  await connectDB();

  const body = await request.json();
  const {
    title,
    slug,
    bride_name,
    groom_name,
    bride_parents = '',
    groom_parents = '',
    wedding_date,
    wedding_time,
    wedding_end_time = '15:30',
    venue_name,
    venue_address = '',
    google_maps_url = '',
    invitation_message = '',
    rsvp_deadline = '14th January 2027',
    crafted_by = 'Roshini & Shaveen',
    timeline = [],
    cover_photo_url = '',
    venue_photo_url = '',
    secondary_photo_url = '',
    music_url = '',
    music_title = '',
    status = 'draft',
    enable_google_calendar = true,
    enable_apple_calendar = true,
  } = body || {};

  if (!bride_name?.trim() || !groom_name?.trim() || !wedding_date || !wedding_time || !venue_name?.trim()) {
    return NextResponse.json(
      { error: 'Bride name, groom name, wedding date, wedding time, and venue are required.' },
      { status: 400 }
    );
  }

  const finalTitle = title?.trim() || `The Wedding of ${bride_name.trim()} & ${groom_name.trim()}`;
  const finalSlug = await generateUniqueSlug(slug?.trim() || `${bride_name}-and-${groom_name}`);

  const created = await Invitation.create({
    user_id: auth.id,
    slug: finalSlug,
    title: finalTitle,
    bride_name: bride_name.trim(),
    groom_name: groom_name.trim(),
    bride_parents: bride_parents.trim(),
    groom_parents: groom_parents.trim(),
    wedding_date,
    wedding_time,
    wedding_end_time: wedding_end_time || '15:30',
    venue_name: venue_name.trim(),
    venue_address: venue_address.trim(),
    google_maps_url: google_maps_url.trim(),
    invitation_message: invitation_message.trim(),
    rsvp_deadline: rsvp_deadline.trim(),
    crafted_by: crafted_by.trim(),
    timeline: Array.isArray(timeline) ? timeline : [],
    cover_photo_url: cover_photo_url.trim(),
    venue_photo_url: venue_photo_url.trim(),
    secondary_photo_url: secondary_photo_url.trim(),
    music_url: music_url.trim(),
    music_title: music_title.trim(),
    status: status === 'published' ? 'published' : 'draft',
    enable_google_calendar: Boolean(enable_google_calendar),
    enable_apple_calendar: Boolean(enable_apple_calendar),
  });

  const obj = created.toObject();
  return NextResponse.json({ invitation: { ...obj, id: String(obj._id) } }, { status: 201 });
}
