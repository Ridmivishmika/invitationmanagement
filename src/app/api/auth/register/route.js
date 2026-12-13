import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { signToken } from '@/lib/auth';
import User from '@/models/User';

export async function POST(request) {
  try {
    await connectDB();
    const { name, email, password } = await request.json();
    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return NextResponse.json(
        { error: 'Name, valid email, and password (min 6 chars) are required.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const password_hash = bcrypt.hashSync(password, 10);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password_hash });
    const safeUser = { id: String(user._id), name: user.name, email: user.email };
    const token = signToken(user);
    return NextResponse.json({ user: safeUser, token }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Registration failed.' }, { status: 500 });
  }
}
