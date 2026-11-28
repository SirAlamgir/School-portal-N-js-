import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Admin } from './models/Admin.js';

// One shared connection per server instance (important on serverless hosting like Vercel).
const g = globalThis;
g.__mongo ||= { promise: null, seeded: false };

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@school.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  if (await Admin.findOne({ email })) return;
  await Admin.create({ name: 'School Admin', email, password: await bcrypt.hash(password, 10) });
}

export async function connectDB() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    throw new Error('MONGODB_URI and JWT_SECRET must be set in the environment');
  }
  if (!g.__mongo.promise) {
    g.__mongo.promise = mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 }).catch((e) => {
      g.__mongo.promise = null;
      throw e;
    });
  }
  await g.__mongo.promise;
  if (!g.__mongo.seeded) {
    await seedAdmin();
    g.__mongo.seeded = true;
  }
}
