import mongoose from 'mongoose';
import { ROLES, ROLE_VALUES } from '../../shared/constants.js';

const EMAIL_NORMALIZER = (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      set: EMAIL_NORMALIZER,
    },
    // Never selected by default and never returned in responses.
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      required: true,
      enum: ROLE_VALUES,
      default: ROLES.VIEWER,
    },
  },
  {
    timestamps: true,
    strict: true,
    versionKey: false,
  },
);

// Admin user listing and filtering by role.
userSchema.index({ role: 1, createdAt: -1 }, { name: 'users_role_createdAt' });

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.passwordHash;
    return ret;
  },
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
