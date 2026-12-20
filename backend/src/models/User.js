import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const AVATAR_COLORS = [
  '#0A74FF',
  '#2563EB',
  '#7C3AED',
  '#DB2777',
  '#EA580C',
  '#0D9488',
  '#16A34A',
  '#CA8A04',
];

/**
 * Pick a deterministic accent color for a user's avatar based on their username.
 */
function pickAvatarColor(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

/**
 * User schema — stored strictly in the `users` MongoDB collection.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: [60, 'Display name cannot exceed 60 characters'],
      default: function defaultName() {
        return this.username;
      },
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [24, 'Username cannot exceed 24 characters'],
      match: [
        /^[a-z0-9_]+$/,
        'Username may only contain lowercase letters, numbers, and underscores',
      ],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    avatarColor: {
      type: String,
      default: function defaultColor() {
        return pickAvatarColor(this.username || this.email || 'user');
      },
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

// Hash password whenever it is created or modified
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

// Compare plaintext password against the stored bcrypt hash
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Return safe public fields (never expose password hash)
userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    _id: this._id,
    name: this.name || this.username,
    username: this.username,
    email: this.email,
    avatarColor: this.avatarColor,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
