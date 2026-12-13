import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getStudioUser } from '@/lib/auth';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';

export async function GET(request, { params }) {
  const auth = await getStudioUser(request);
  await connectDB();
  const { id } = await params;
  const inv = await Invitation.findOne({ _id: id, user_id: auth.id }).lean();
  if (!inv) {
    return NextResponse.json({ error: 'Invitation not found.' }, { status: 404 });
  }
  return NextResponse.json({ invitation: { ...inv, id: String(inv._id) } });
}

export async function PUT(request, { params }) {
  const auth = await getStudioUser(request);
  await connectDB();
  const { id } = await params;
  const existing = await Invitation.findOne({ _id: id, user_id: auth.id });
  if (!existing) {
    return NextResponse.json({ error: 'Invitation not found.' }, { status: 404 });
  }

  const body = await request.json();
  const brideName = (body.bride_name ?? existing.bride_name).trim();
  const groomName = (body.groom_name ?? existing.groom_name).trim();
  const weddingDate = body.wedding_date ?? existing.wedding_date;
  const weddingTime = body.wedding_time ?? existing.wedding_time;
  const venueName = (body.venue_name ?? existing.venue_name).trim();

  if (!brideName || !groomName || !weddingDate || !weddingTime || !venueName) {
    return NextResponse.json(
      { error: 'Bride name, groom name, wedding date, wedding time, and venue are required.' },
      { status: 400 }
    );
  }

  existing.title =
    (body.title ?? existing.title).trim() || `The Wedding of ${brideName} & ${groomName}`;
  if (body.slug?.trim()) {
    const cleanSlug = body.slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
    const clash = await Invitation.exists({ slug: cleanSlug, _id: { $ne: existing._id } });
    if (!clash && cleanSlug) existing.slug = cleanSlug;
  }

  existing.bride_name = brideName;
  existing.groom_name = groomName;
  existing.bride_parents = (body.bride_parents ?? existing.bride_parents).trim();
  existing.groom_parents = (body.groom_parents ?? existing.groom_parents).trim();
  existing.wedding_date = weddingDate;
  existing.wedding_time = weddingTime;
  existing.wedding_end_time = body.wedding_end_time ?? existing.wedding_end_time ?? '15:30';
  existing.venue_name = venueName;
  existing.venue_address = (body.venue_address ?? existing.venue_address).trim();
  existing.google_maps_url = (body.google_maps_url ?? existing.google_maps_url).trim();
  existing.invitation_message = (body.invitation_message ?? existing.invitation_message).trim();
  existing.rsvp_deadline = (body.rsvp_deadline ?? existing.rsvp_deadline ?? '').trim();
  existing.crafted_by = (body.crafted_by ?? existing.crafted_by ?? 'Roshini & Shaveen').trim();
  if (Array.isArray(body.timeline)) {
    existing.timeline = body.timeline;
  }
  existing.cover_photo_url = (body.cover_photo_url ?? existing.cover_photo_url).trim();
  existing.venue_photo_url = (body.venue_photo_url ?? existing.venue_photo_url ?? '').trim();
  existing.secondary_photo_url = (
    body.secondary_photo_url ??
    existing.secondary_photo_url ??
    ''
  ).trim();
  existing.music_url = (body.music_url ?? existing.music_url).trim();
  existing.music_title = (body.music_title ?? existing.music_title).trim();
  if (body.status === 'published' || body.status === 'draft') {
    existing.status = body.status;
  }
  if (body.enable_google_calendar !== undefined) {
    existing.enable_google_calendar = Boolean(body.enable_google_calendar);
  }
  if (body.enable_apple_calendar !== undefined) {
    existing.enable_apple_calendar = Boolean(body.enable_apple_calendar);
  }

  await existing.save();
  const obj = existing.toObject();
  return NextResponse.json({ invitation: { ...obj, id: String(obj._id) } });
}

export async function DELETE(request, { params }) {
  const auth = await getStudioUser(request);
  await connectDB();
  const { id } = await params;
  const existing = await Invitation.findOneAndDelete({ _id: id, user_id: auth.id });
  if (!existing) {
    return NextResponse.json({ error: 'Invitation not found.' }, { status: 404 });
  }
  await Guest.deleteMany({ invitation_id: existing._id });
  return NextResponse.json({ success: true });
}
