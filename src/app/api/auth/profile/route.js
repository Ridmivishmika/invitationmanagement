import { NextResponse } from 'next/server';
import { getStudioUser } from '@/lib/auth';
import User from '@/models/User';

export async function PUT(request) {
  const auth = await getStudioUser(request);
  if (!auth) {
    return NextResponse.json({ error: 'Studio user not found' }, { status: 404 });
  }
  const user = await User.findById(auth.id);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const { name } = await request.json();
  if (name?.trim()) {
    user.name = name.trim();
  }
  await user.save();

  return NextResponse.json({
    user: { id: String(user._id), name: user.name, email: user.email, role: user.role },
  });
}
