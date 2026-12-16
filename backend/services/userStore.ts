import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env';
import { UserModel } from '../models/User';
import type { UserRole } from '../validators/authValidator';

export interface StoredUserRecord {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  department: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface PublicUserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  createdAt: string;
  lastLoginAt: string | null;
}

const DEFAULT_DEPARTMENTS: Record<UserRole, string> = {
  admin: 'Hospital Administration',
  doctor: 'Cardiology & Vascular Care',
  patient: 'Outpatient Services',
  pharmacist: 'Central Hospital Pharmacy',
  lab_staff: 'Clinical Pathology & Diagnostics',
};

const usersById = new Map<string, StoredUserRecord>();
const userIdByEmail = new Map<string, string>();

function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export function toPublicUserProfile(record: StoredUserRecord): PublicUserProfile {
  return {
    id: record.id,
    fullName: record.fullName,
    email: record.email,
    role: record.role,
    department: record.department,
    createdAt: record.createdAt,
    lastLoginAt: record.lastLoginAt,
  };
}

export const userStore = {
  async hasAdministrator(): Promise<boolean> {
    if (isMongoConnected()) {
      const count = await UserModel.countDocuments({ role: 'admin' });
      if (count > 0) return true;
    }
    for (const user of usersById.values()) {
      if (user.role === 'admin') {
        return true;
      }
    }
    return false;
  },

  async listPublicProfiles(): Promise<PublicUserProfile[]> {
    if (isMongoConnected()) {
      const docs = await UserModel.find().sort({ createdAt: -1 }).limit(20).lean();
      if (docs.length > 0) {
        return docs.map((doc) => ({
          id: String(doc._id),
          fullName: doc.fullName,
          email: doc.email,
          role: doc.role,
          department: doc.department,
          createdAt: doc.createdAt
            ? new Date(doc.createdAt).toISOString()
            : new Date().toISOString(),
          lastLoginAt: doc.lastLoginAt ? new Date(doc.lastLoginAt).toISOString() : null,
        }));
      }
    }
    return Array.from(usersById.values()).map(toPublicUserProfile);
  },

  async findByEmail(email: string): Promise<StoredUserRecord | null> {
    const normalized = email.toLowerCase();
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({ email: normalized }).select('+passwordHash').lean();
      if (doc) {
        return {
          id: String(doc._id),
          fullName: doc.fullName,
          email: doc.email,
          passwordHash: doc.passwordHash,
          role: doc.role,
          department: doc.department,
          createdAt: doc.createdAt
            ? new Date(doc.createdAt).toISOString()
            : new Date().toISOString(),
          lastLoginAt: doc.lastLoginAt ? new Date(doc.lastLoginAt).toISOString() : null,
        };
      }
    }
    const id = userIdByEmail.get(normalized);
    if (!id) return null;
    return usersById.get(id) ?? null;
  },

  async findById(id: string): Promise<StoredUserRecord | null> {
    if (isMongoConnected() && mongoose.isValidObjectId(id)) {
      const doc = await UserModel.findById(id).select('+passwordHash').lean();
      if (doc) {
        return {
          id: String(doc._id),
          fullName: doc.fullName,
          email: doc.email,
          passwordHash: doc.passwordHash,
          role: doc.role,
          department: doc.department,
          createdAt: doc.createdAt
            ? new Date(doc.createdAt).toISOString()
            : new Date().toISOString(),
          lastLoginAt: doc.lastLoginAt ? new Date(doc.lastLoginAt).toISOString() : null,
        };
      }
    }
    return usersById.get(id) ?? null;
  },

  async createUser(input: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    department?: string;
  }): Promise<StoredUserRecord> {
    const normalizedEmail = input.email.toLowerCase();
    const passwordHash = await bcrypt.hash(input.password, env.bcryptSaltRounds);
    const now = new Date();
    const department = input.department || DEFAULT_DEPARTMENTS[input.role];

    if (isMongoConnected()) {
      const createdDoc = await UserModel.create({
        fullName: input.fullName,
        email: normalizedEmail,
        passwordHash,
        role: input.role,
        department,
        lastLoginAt: now,
      });

      const record: StoredUserRecord = {
        id: String(createdDoc._id),
        fullName: createdDoc.fullName,
        email: createdDoc.email,
        passwordHash,
        role: createdDoc.role,
        department: createdDoc.department,
        createdAt: createdDoc.createdAt.toISOString(),
        lastLoginAt: now.toISOString(),
      };
      usersById.set(record.id, record);
      userIdByEmail.set(normalizedEmail, record.id);
      return record;
    }

    const record: StoredUserRecord = {
      id: `usr_${crypto.randomUUID().slice(0, 12)}`,
      fullName: input.fullName,
      email: normalizedEmail,
      passwordHash,
      role: input.role,
      department,
      createdAt: now.toISOString(),
      lastLoginAt: now.toISOString(),
    };

    usersById.set(record.id, record);
    userIdByEmail.set(normalizedEmail, record.id);
    return record;
  },

  async verifyPassword(record: StoredUserRecord, plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, record.passwordHash);
  },

  async updatePassword(id: string, newPlainPassword: string): Promise<StoredUserRecord | null> {
    const passwordHash = await bcrypt.hash(newPlainPassword, env.bcryptSaltRounds);
    const now = new Date();
    if (isMongoConnected() && mongoose.isValidObjectId(id)) {
      await UserModel.findByIdAndUpdate(id, { passwordHash, lastLoginAt: now });
    }
    const record = usersById.get(id);
    if (record) {
      record.passwordHash = passwordHash;
      record.lastLoginAt = now.toISOString();
      return record;
    }
    return this.findById(id);
  },

  async updateUser(
    id: string,
    updates: {
      fullName?: string;
      password?: string;
      role?: UserRole;
      department?: string;
    }
  ): Promise<StoredUserRecord | null> {
    const now = new Date();
    const record = usersById.get(id) ?? (await this.findById(id));
    if (!record) return null;

    if (updates.fullName) record.fullName = updates.fullName;
    if (updates.role) record.role = updates.role;
    if (updates.department) record.department = updates.department;
    if (updates.password) {
      record.passwordHash = await bcrypt.hash(updates.password, env.bcryptSaltRounds);
    }
    record.lastLoginAt = now.toISOString();

    if (isMongoConnected() && mongoose.isValidObjectId(id)) {
      await UserModel.findByIdAndUpdate(id, {
        fullName: record.fullName,
        role: record.role,
        department: record.department,
        passwordHash: record.passwordHash,
        lastLoginAt: now,
      });
    }

    usersById.set(record.id, record);
    userIdByEmail.set(record.email.toLowerCase(), record.id);
    return record;
  },

  async touchLastLogin(id: string): Promise<StoredUserRecord | null> {
    const now = new Date();
    if (isMongoConnected() && mongoose.isValidObjectId(id)) {
      await UserModel.findByIdAndUpdate(id, { lastLoginAt: now });
    }
    const record = usersById.get(id);
    if (record) {
      record.lastLoginAt = now.toISOString();
      return record;
    }
    return this.findById(id);
  },

  resetForTests(): void {
    usersById.clear();
    userIdByEmail.clear();
  },
};
