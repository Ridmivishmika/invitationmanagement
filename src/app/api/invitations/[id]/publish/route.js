import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getStudioUser } from '@/lib/auth';
import Invitation from '@/models/Invitation';

export async function PATCH(request, { params }) {
  const auth = await getStudioUser(request);
  await connectDB();
  const { id } = await params;
  const existing = await Invitation.findOne({ _id: id, user_id: auth.id });
  if (!existing) {
    return NextResponse.json({ error: 'Invitation not found.' }, { status: 404 });
  }
  const body = await request.json();
  existing.status = body?.status === 'draft' ? 'draft' : 'published';
  await existing.save();
  const obj = existing.toObject();
  return NextResponse.json({ invitation: { ...obj, id: String(obj._id) } });
}
