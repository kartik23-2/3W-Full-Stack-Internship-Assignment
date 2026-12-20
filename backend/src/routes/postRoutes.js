import { Router } from 'express';
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getPostById,
  getPosts,
  getStats,
  toggleLike,
  updatePost,
} from '../controllers/postController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';

const router = Router();

// Public feed & aggregate community stats
router.get('/stats', getStats);
router.get('/', optionalAuth, getPosts);
router.get('/:id', optionalAuth, getPostById);

// Protected post management
router.post('/', protect, uploadSingleImage, createPost);
router.patch('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

// Protected social interactions (saved with usernames directly in `posts`)
router.post('/:id/like', protect, toggleLike);
router.post('/:id/comments', protect, addComment);
router.delete('/:id/comments/:commentId', protect, deleteComment);

export default router;
