import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getStudioUser } from '@/lib/auth';
import Invitation from '@/models/Invitation';
import Guest from '@/models/Guest';

export async function PATCH(request, { params }) {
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

  existing.invitation_status = 'Sent';
  await existing.save();
  return NextResponse.json({ success: true });
}
