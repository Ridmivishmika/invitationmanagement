import { NextResponse } from 'next/server';
import { getStudioUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getStudioUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Studio user not found' }, { status: 404 });
    }
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to load studio' }, { status: 500 });
  }
}
