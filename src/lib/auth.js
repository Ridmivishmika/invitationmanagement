import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import User from '@/models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'amorea-romantic-wedding-secret-2026';

export function signToken(user) {
  return jwt.sign(
    { id: String(user._id || user.id), email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function getAuthUser(request) {
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function getStudioUser(request) {
  await connectDB();
  await ensureSeeded();

  if (request) {
    const tokenUser = getAuthUser(request);
    if (tokenUser?.id) {
      const found = await User.findById(tokenUser.id).select('_id name email role').lean();
      if (found) {
        return { id: String(found._id), name: found.name, email: found.email, role: found.role };
      }
    }
  }

  const defaultUser = await User.findOne().select('_id name email role').lean();
  if (!defaultUser) return null;
  return {
    id: String(defaultUser._id),
    name: defaultUser.name,
    email: defaultUser.email,
    role: defaultUser.role,
  };
}
