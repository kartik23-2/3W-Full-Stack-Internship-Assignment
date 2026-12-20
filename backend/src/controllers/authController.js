import User from '../models/User.js';
import { createHttpError } from '../middleware/errorMiddleware.js';
import { generateToken } from '../utils/generateToken.js';
import { isValidEmail, isValidUsername } from '../utils/validators.js';

/**
 * @route   POST /api/auth/signup
 * @desc    Register a new user account with name (optional), username, email, and password.
 * @access  Public
 */
export async function signup(req, res, next) {
  try {
    const { name, username, email, password } = req.body || {};

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase() : '';
    const cleanName = typeof name === 'string' && name.trim() ? name.trim() : cleanUsername;

    if (!isValidEmail(cleanEmail)) {
      return next(createHttpError(400, 'Please enter a valid email address.'));
    }

    if (!isValidUsername(cleanUsername)) {
      return next(
        createHttpError(
          400,
          'Username must be 3-24 characters and contain only lowercase letters, numbers, or underscores.'
        )
      );
    }

    if (typeof password !== 'string' || password.length < 6) {
      return next(createHttpError(400, 'Password must be at least 6 characters long.'));
    }

    const existing = await User.findOne({
      $or: [{ email: cleanEmail }, { username: cleanUsername }],
    });

    if (existing) {
      const conflictField = existing.email === cleanEmail ? 'email' : 'username';
      return next(createHttpError(409, `An account with that ${conflictField} already exists.`));
    }

    const user = await User.create({
      name: cleanName,
      username: cleanUsername,
      email: cleanEmail,
      password,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user with email and password and issue a JWT token.
 * @access  Public
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!isValidEmail(cleanEmail) || typeof password !== 'string' || !password) {
      return next(createHttpError(400, 'Please provide both email and password.'));
    }

    // Explicitly include password field (marked `select: false` in schema)
    const user = await User.findOne({ email: cleanEmail }).select('+password');
    if (!user) {
      return next(createHttpError(401, 'Invalid email or password.'));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(createHttpError(401, 'Invalid email or password.'));
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      message: 'Signed in successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   GET /api/auth/me
 * @desc    Return the currently authenticated user's profile.
 * @access  Private
 */
export async function getMe(req, res) {
  return res.status(200).json({
    user: req.user.toSafeObject(),
  });
}
