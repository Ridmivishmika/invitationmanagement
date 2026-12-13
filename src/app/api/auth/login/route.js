import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import { signToken } from '@/lib/auth';
import User from '@/models/User';

export async function POST(request) {
  try {
    await connectDB();
    await ensureSeeded();

    const { email, password } = await request.json();
    if (!email?.trim() || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const safeUser = { id: String(user._id), name: user.name, email: user.email };
    const token = signToken(user);
    return NextResponse.json({ user: safeUser, token });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Login failed.' }, { status: 500 });
  }
}
