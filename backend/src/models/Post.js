import mongoose from 'mongoose';

/**
 * Embedded like subdocument.
 * Stores `username` directly inside the post to satisfy the strict
 * 2-collection MongoDB limit (`users` and `posts` only).
 */
const likeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    likedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

/**
 * Embedded comment subdocument.
 * Stores `username` directly inside the post to avoid a separate comments collection.
 */
const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    avatarColor: {
      type: String,
      default: '#0A74FF',
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

/**
 * Post schema — stored strictly in the `posts` MongoDB collection.
 * At least one of `text` or `imageUrl` must be non-empty.
 */
const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    authorUsername: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    authorAvatarColor: {
      type: String,
      default: '#0A74FF',
    },
    text: {
      type: String,
      trim: true,
      maxlength: [1000, 'Post text cannot exceed 1000 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    imagePublicId: {
      type: String,
      trim: true,
      default: '',
    },
    likes: {
      type: [likeSchema],
      default: [],
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'posts',
  }
);

// Compound indexes for fast paginated feed sorting
postSchema.index({ createdAt: -1 });
postSchema.index({ likesCount: -1, createdAt: -1 });
postSchema.index({ commentsCount: -1, createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });

// Enforce rule: text OR image is required, not both
postSchema.pre('validate', function requireTextOrImage(next) {
  const hasText = Boolean(this.text && this.text.trim().length > 0);
  const hasImage = Boolean(this.imageUrl && this.imageUrl.trim().length > 0);

  if (!hasText && !hasImage) {
    this.invalidate('text', 'A post must contain text, an image, or both.');
  }

  return next();
});

const Post = mongoose.model('Post', postSchema);
export default Post;
