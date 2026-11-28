import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { connectDB } from './db.js';
import { Teacher } from './models/Teacher.js';
import { HttpError } from './lib/wrap.js';

export const json = (data, status = 200) => NextResponse.json(data, { status });

async function authenticate(req, roles) {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) throw new HttpError(401, 'Please log in first');

  let decoded;
  try {
    decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Session expired, please log in again');
  }
  if (roles.length && !roles.includes(decoded.role)) throw new HttpError(403, 'You are not allowed to do this');

  // A deactivated teacher loses access immediately, even with a valid token.
  if (decoded.role === 'teacher') {
    const teacher = await Teacher.findById(decoded.id).select('isActive lastSeen');
    if (!teacher) throw new HttpError(401, 'Account not found');
    if (!teacher.isActive) throw new HttpError(403, 'Your account has been deactivated by admin');
    // "last seen" powers the Online / Offline badge (throttled to 1 write / 30s)
    if (!teacher.lastSeen || Date.now() - teacher.lastSeen.getTime() > 30000) {
      await Teacher.updateOne({ _id: teacher._id }, { lastSeen: new Date(), isLoggedIn: true });
    }
  }
  return decoded;
}

function errorResponse(err) {
  if (err.status) return json({ message: err.message, ...err.extra }, err.status);
  if (err.name === 'CastError' || err.name === 'ValidationError') return json({ message: 'Invalid data sent' }, 400);
  if (err.code === 11000) return json({ message: 'This record already exists' }, 400);
  console.error(err);
  return json({ message: 'Server error' }, 500);
}

/**
 * Wraps an API handler.  roles = null -> public, [] -> any logged-in user, ['admin', ...] -> those roles.
 * handler({ user, params, query, body }) returns data (sent as 200) or json(data, status). Throw HttpError for errors.
 */
export function route(roles, handler) {
  return async (req, ctx) => {
    try {
      await connectDB();
      const user = roles ? await authenticate(req, roles) : null;
      const params = ctx?.params ? await ctx.params : {};
      const query = Object.fromEntries(new URL(req.url).searchParams);
      let body = {};
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        try { body = (await req.json()) || {}; } catch { body = {}; }
      }
      const out = await handler({ user, params, query, body });
      return out instanceof Response ? out : json(out);
    } catch (err) {
      return errorResponse(err);
    }
  };
}
