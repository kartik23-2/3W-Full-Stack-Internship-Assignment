import mongoose from 'mongoose';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { createHttpError } from '../middleware/errorMiddleware.js';
import { deletePostImage, resolvePostImage } from '../services/imageService.js';
import { escapeRegex } from '../utils/validators.js';

/**
 * Format a Post document into the API response shape, adding `isLiked` for the viewer.
 */
function serializePost(postDoc, viewerId = null) {
  const post = postDoc.toObject ? postDoc.toObject() : postDoc;
  const viewerIdStr = viewerId ? String(viewerId) : null;
  const isLiked = viewerIdStr
    ? (post.likes || []).some((entry) => String(entry.user) === viewerIdStr)
    : false;

  return {
    _id: post._id,
    author: post.author,
    authorName: post.authorName,
    authorUsername: post.authorUsername,
    authorAvatarColor: post.authorAvatarColor,
    text: post.text || '',
    imageUrl: post.imageUrl || '',
    likes: post.likes || [],
    likesCount: typeof post.likesCount === 'number' ? post.likesCount : (post.likes || []).length,
    isLiked,
    comments: post.comments || [],
    commentsCount:
      typeof post.commentsCount === 'number' ? post.commentsCount : (post.comments || []).length,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

/**
 * Validate a MongoDB ObjectId parameter.
 */
function assertValidObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, `Invalid ${label}.`);
  }
}

/**
 * @route   GET /api/posts
 * @desc    Fetch paginated public feed with optional sort, author filter, and search query.
 * @query   page=1&limit=10&sort=latest|liked|commented&author=me|<username>&search=...
 * @access  Public (optional JWT computes `isLiked`)
 */
export async function getPosts(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const sortParam = String(req.query.sort || 'latest').toLowerCase();
    const authorParam = String(req.query.author || '').trim().toLowerCase();
    const searchParam = String(req.query.search || '').trim();

    const filter = {};

    if (authorParam === 'me') {
      if (!req.user) {
        return next(createHttpError(401, 'Please sign in to view your posts.'));
      }
      filter.author = req.user._id;
    } else if (authorParam) {
      filter.authorUsername = authorParam;
    }

    if (searchParam) {
      const regex = new RegExp(escapeRegex(searchParam), 'i');
      filter.$or = [{ text: regex }, { authorUsername: regex }, { authorName: regex }];
    }

    let sortQuery = { createdAt: -1 };
    if (sortParam === 'liked') {
      sortQuery = { likesCount: -1, createdAt: -1 };
    } else if (sortParam === 'commented') {
      sortQuery = { commentsCount: -1, createdAt: -1 };
    }

    const skip = (page - 1) * limit;
    const [posts, totalPosts] = await Promise.all([
      Post.find(filter).sort(sortQuery).skip(skip).limit(limit).lean(),
      Post.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalPosts / limit));

    return res.status(200).json({
      posts: posts.map((post) => serializePost(post, req.user?._id)),
      pagination: {
        page,
        limit,
        totalPosts,
        totalPages,
        hasNextPage: page < totalPages,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   GET /api/posts/stats
 * @desc    Compute live community statistics strictly from `users` and `posts`.
 * @access  Public
 */
export async function getStats(_req, res, next) {
  try {
    const [totalUsers, aggregateResult, topContributors] = await Promise.all([
      User.countDocuments(),
      Post.aggregate([
        {
          $group: {
            _id: null,
            totalPosts: { $sum: 1 },
            totalLikes: { $sum: '$likesCount' },
            totalComments: { $sum: '$commentsCount' },
          },
        },
      ]),
      Post.aggregate([
        {
          $group: {
            _id: '$author',
            name: { $first: '$authorName' },
            username: { $first: '$authorUsername' },
            avatarColor: { $first: '$authorAvatarColor' },
            postsCount: { $sum: 1 },
            likesReceived: { $sum: '$likesCount' },
          },
        },
        { $sort: { likesReceived: -1, postsCount: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const summary = aggregateResult[0] || {
      totalPosts: 0,
      totalLikes: 0,
      totalComments: 0,
    };

    return res.status(200).json({
      totalUsers,
      totalPosts: summary.totalPosts,
      totalLikes: summary.totalLikes,
      totalComments: summary.totalComments,
      topContributors,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   GET /api/posts/:id
 * @desc    Fetch a single post by ID.
 * @access  Public (optional JWT computes `isLiked`)
 */
export async function getPostById(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'post ID');

    const post = await Post.findById(req.params.id).lean();
    if (!post) {
      return next(createHttpError(404, 'Post not found.'));
    }

    return res.status(200).json({
      post: serializePost(post, req.user?._id),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   POST /api/posts
 * @desc    Create a new post containing text, an image, or both.
 * @access  Private
 */
export async function createPost(req, res, next) {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const imageUrlInput = req.body?.imageUrl;

    const { imageUrl, imagePublicId } = await resolvePostImage({
      file: req.file,
      imageUrlInput,
    });

    if (!rawText && !imageUrl) {
      return next(createHttpError(400, 'Please add some text or an image before posting.'));
    }

    if (rawText.length > 1000) {
      return next(createHttpError(400, 'Post text cannot exceed 1000 characters.'));
    }

    const post = await Post.create({
      author: req.user._id,
      authorName: req.user.name || req.user.username,
      authorUsername: req.user.username,
      authorAvatarColor: req.user.avatarColor,
      text: rawText,
      imageUrl,
      imagePublicId,
      likes: [],
      likesCount: 0,
      comments: [],
      commentsCount: 0,
    });

    return res.status(201).json({
      message: 'Post published successfully.',
      post: serializePost(post, req.user._id),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   PATCH /api/posts/:id
 * @desc    Edit post text (owner only). Still enforces text OR image rule.
 * @access  Private (Owner)
 */
export async function updatePost(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'post ID');

    const post = await Post.findById(req.params.id);
    if (!post) {
      return next(createHttpError(404, 'Post not found.'));
    }

    if (String(post.author) !== String(req.user._id)) {
      return next(createHttpError(403, 'You can only edit your own posts.'));
    }

    const updatedText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!updatedText && !post.imageUrl) {
      return next(createHttpError(400, 'Post cannot be empty. Keep text or an image.'));
    }

    post.text = updatedText;
    await post.save();

    return res.status(200).json({
      message: 'Post updated successfully.',
      post: serializePost(post, req.user._id),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   DELETE /api/posts/:id
 * @desc    Delete a post (owner only) and clean up its Cloudinary image if present.
 * @access  Private (Owner)
 */
export async function deletePost(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'post ID');

    const post = await Post.findById(req.params.id);
    if (!post) {
      return next(createHttpError(404, 'Post not found.'));
    }

    if (String(post.author) !== String(req.user._id)) {
      return next(createHttpError(403, 'You can only delete your own posts.'));
    }

    const publicId = post.imagePublicId;
    await post.deleteOne();
    await deletePostImage(publicId);

    return res.status(200).json({
      message: 'Post deleted successfully.',
      postId: req.params.id,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   POST /api/posts/:id/like
 * @desc    Atomically toggle like status for the authenticated user on a post.
 *          Stores the user's `username` inside the post's `likes` array.
 * @access  Private
 */
export async function toggleLike(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'post ID');
    const postId = req.params.id;
    const userId = req.user._id;

    // Step 1: Attempt to unlike if this user already liked the post
    let updatedPost = await Post.findOneAndUpdate(
      { _id: postId, 'likes.user': userId },
      {
        $pull: { likes: { user: userId } },
        $inc: { likesCount: -1 },
      },
      { new: true }
    ).lean();

    let liked = false;

    // Step 2: Otherwise atomically push the like (guarded against duplicate race conditions)
    if (!updatedPost) {
      updatedPost = await Post.findOneAndUpdate(
        { _id: postId, 'likes.user': { $ne: userId } },
        {
          $push: {
            likes: {
              user: userId,
              username: req.user.username,
              likedAt: new Date(),
            },
          },
          $inc: { likesCount: 1 },
        },
        { new: true }
      ).lean();

      if (updatedPost) {
        liked = true;
      } else {
        // Check whether the post does not exist or a concurrent request beat us to it
        const existing = await Post.findById(postId).lean();
        if (!existing) {
          return next(createHttpError(404, 'Post not found.'));
        }
        updatedPost = existing;
        liked = existing.likes.some((entry) => String(entry.user) === String(userId));
      }
    }

    // Defensive sync if count ever drifted below zero
    const safeCount = Math.max(0, updatedPost.likes.length);
    if (updatedPost.likesCount !== safeCount) {
      await Post.updateOne({ _id: postId }, { $set: { likesCount: safeCount } });
    }

    return res.status(200).json({
      postId,
      liked,
      likesCount: safeCount,
      likes: updatedPost.likes,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   POST /api/posts/:id/comments
 * @desc    Add a comment to a post, saving the commenter's `username` directly inside `posts`.
 * @access  Private
 */
export async function addComment(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'post ID');
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

    if (!text) {
      return next(createHttpError(400, 'Comment text cannot be empty.'));
    }

    if (text.length > 500) {
      return next(createHttpError(400, 'Comment cannot exceed 500 characters.'));
    }

    const commentId = new mongoose.Types.ObjectId();
    const newComment = {
      _id: commentId,
      user: req.user._id,
      username: req.user.username,
      name: req.user.name || req.user.username,
      avatarColor: req.user.avatarColor,
      text,
      createdAt: new Date(),
    };

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      {
        $push: { comments: newComment },
        $inc: { commentsCount: 1 },
      },
      { new: true }
    ).lean();

    if (!updatedPost) {
      return next(createHttpError(404, 'Post not found.'));
    }

    const savedComment =
      updatedPost.comments.find((c) => String(c._id) === String(commentId)) || newComment;

    return res.status(201).json({
      message: 'Comment added.',
      postId: req.params.id,
      comment: savedComment,
      commentsCount: updatedPost.comments.length,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @route   DELETE /api/posts/:id/comments/:commentId
 * @desc    Delete the authenticated user's own comment from a post.
 * @access  Private (Comment owner or Post owner)
 */
export async function deleteComment(req, res, next) {
  try {
    assertValidObjectId(req.params.id, 'post ID');
    assertValidObjectId(req.params.commentId, 'comment ID');

    const post = await Post.findById(req.params.id);
    if (!post) {
      return next(createHttpError(404, 'Post not found.'));
    }

    const comment = post.comments.id(req.params.commentId);
    if (!comment) {
      return next(createHttpError(404, 'Comment not found.'));
    }

    const isCommentOwner = String(comment.user) === String(req.user._id);
    const isPostOwner = String(post.author) === String(req.user._id);

    if (!isCommentOwner && !isPostOwner) {
      return next(createHttpError(403, 'You can only delete your own comments.'));
    }

    comment.deleteOne();
    post.commentsCount = post.comments.length;
    await post.save();

    return res.status(200).json({
      message: 'Comment deleted.',
      postId: req.params.id,
      commentId: req.params.commentId,
      commentsCount: post.commentsCount,
    });
  } catch (error) {
    return next(error);
  }
}
