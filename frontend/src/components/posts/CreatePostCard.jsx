import CloseIcon from '@mui/icons-material/Close';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import InsertLinkIcon from '@mui/icons-material/InsertLink';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import {
  Box,
  Button,
  CircularProgress,
  Collapse,
  IconButton,
  InputBase,
  Popover,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { compressImageFile, validateImageFile } from '../../utils/imageUtils';
import UserAvatar from '../common/UserAvatar';

const QUICK_EMOJIS = ['😊', '🔥', '🚀', '❤️', '👏', '🎉', '💡', '✨', '🙌', '📸', '💯', '🌟'];
const MAX_TEXT_LENGTH = 1000;

/**
 * Create Post card modeled after TaskPlanet's composer:
 * - Warm amber tip callout strip
 * - Borderless "What's on your mind?" input
 * - Supports text only, image only (upload or URL), OR both!
 */
const CreatePostCard = forwardRef(function CreatePostCard({ onCreatePost }, ref) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const textInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useImperativeHandle(ref, () => ({
    focusInput() {
      textInputRef.current?.focus();
      textInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
  }));

  // Revoke object URL when preview changes or component unmounts
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const clearSelectedImage = () => {
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview('');
    setImageUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setFormError(validationError);
      event.target.value = '';
      return;
    }

    setFormError('');
    setShowUrlInput(false);
    setImageUrl('');

    const optimized = await compressImageFile(file);
    const previewUrl = URL.createObjectURL(optimized);
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(optimized);
    setImagePreview(previewUrl);
  };

  const handleUrlChange = (value) => {
    setImageUrl(value);
    setFormError('');
    if (imageFile) {
      setImageFile(null);
    }
    const trimmed = value.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      setImagePreview(trimmed);
    } else {
      setImagePreview('');
    }
  };

  const handleInsertEmoji = (emoji) => {
    setText((prev) => `${prev}${emoji}`.slice(0, MAX_TEXT_LENGTH));
    setEmojiAnchor(null);
    textInputRef.current?.focus();
  };

  const hasContent = Boolean(text.trim() || imageFile || imageUrl.trim());

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!hasContent) {
      setFormError('Please write something or attach an image to post.');
      return;
    }

    if (imageUrl.trim() && !/^https?:\/\//i.test(imageUrl.trim())) {
      setFormError('Please enter a valid http:// or https:// image URL.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await onCreatePost({
        text: text.trim(),
        imageFile,
        imageUrl: imageUrl.trim(),
      });
      setText('');
      clearSelectedImage();
      setShowUrlInput(false);
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to publish post.');
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} className="tp-card" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
      {/* Header row */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Typography variant="h6" sx={{ fontSize: '1.18rem', fontWeight: 800 }}>
          Create Post
        </Typography>
        <Box
          sx={{
            px: 1.5,
            py: 0.45,
            borderRadius: 999,
            bgcolor: 'var(--bg-muted)',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'text.secondary',
          }}
        >
          Text · Image · Both
        </Box>
      </Stack>

      {/* TaskPlanet-style amber tip callout strip */}
      <Stack
        direction="row"
        spacing={0.75}
        alignItems="center"
        sx={{
          bgcolor: 'var(--tip-bg)',
          border: '1px solid var(--tip-border)',
          color: 'var(--tip-text)',
          borderRadius: '10px',
          px: 1.5,
          py: 0.85,
          mb: 1.75,
        }}
      >
        <StarRoundedIcon sx={{ fontSize: 18, color: '#F59E0B', flexShrink: 0 }} />
        <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
          {isAuthenticated
            ? 'Share text, an image, or both — either one is enough to post!'
            : 'Sign in to publish posts, like, and join the conversation.'}
        </Typography>
      </Stack>

      {/* Composer input area */}
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        {isAuthenticated && user && (
          <UserAvatar
            name={user.name}
            username={user.username}
            color={user.avatarColor}
            size={40}
            sx={{ mt: 0.25 }}
          />
        )}
        <InputBase
          inputRef={textInputRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value.slice(0, MAX_TEXT_LENGTH));
            if (formError) setFormError('');
          }}
          onFocus={() => {
            if (!isAuthenticated) {
              navigate('/login');
            }
          }}
          placeholder="What's on your mind?"
          multiline
          minRows={2}
          maxRows={7}
          fullWidth
          sx={{
            fontSize: '0.98rem',
            lineHeight: 1.55,
            py: 0.5,
            borderBottom: '1px solid var(--border-subtle)',
          }}
        />
      </Stack>

      {/* Optional image URL input */}
      <Collapse in={showUrlInput}>
        <Box sx={{ mt: 1.5 }}>
          <TextField
            value={imageUrl}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="Paste an image URL (https://...)"
            size="small"
            fullWidth
            InputProps={{
              endAdornment: imageUrl ? (
                <IconButton size="small" onClick={clearSelectedImage} aria-label="Clear image URL">
                  <CloseIcon fontSize="small" />
                </IconButton>
              ) : null,
            }}
          />
        </Box>
      </Collapse>

      {/* Live image preview */}
      {imagePreview && (
        <Box
          sx={{
            mt: 1.75,
            position: 'relative',
            borderRadius: 3,
            overflow: 'hidden',
            border: '1px solid var(--border-subtle)',
            bgcolor: 'var(--bg-muted)',
          }}
        >
          <Box
            component="img"
            src={imagePreview}
            alt="Post attachment preview"
            onError={() => {
              if (imageUrl) {
                setImagePreview('');
                setFormError('Could not load preview from that URL. Double-check the link.');
              }
            }}
            sx={{
              display: 'block',
              width: '100%',
              maxHeight: 340,
              objectFit: 'cover',
            }}
          />
          <IconButton
            size="small"
            onClick={clearSelectedImage}
            aria-label="Remove attached image"
            sx={{
              position: 'absolute',
              top: 10,
              right: 10,
              bgcolor: 'rgba(15, 23, 42, 0.72)',
              color: '#fff',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.9)' },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {/* Validation error message */}
      {formError && (
        <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1.25, fontWeight: 600 }}>
          {formError}
        </Typography>
      )}

      {/* Hidden file picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={handleFileChange}
      />

      {/* Toolbar row */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1.75 }}>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Tooltip title="Upload image">
            <IconButton
              color="primary"
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login');
                  return;
                }
                fileInputRef.current?.click();
              }}
              aria-label="Upload image"
              sx={{ bgcolor: 'var(--brand-blue-soft)', mr: 0.5 }}
            >
              <ImageOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Paste image URL">
            <IconButton
              color={showUrlInput ? 'primary' : 'default'}
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login');
                  return;
                }
                setShowUrlInput((prev) => !prev);
              }}
              aria-label="Attach image URL"
              sx={{
                color: showUrlInput ? 'primary.main' : 'primary.main',
                bgcolor: showUrlInput ? 'var(--brand-blue-soft)' : 'transparent',
              }}
            >
              <InsertLinkIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Add emoji">
            <IconButton
              color="primary"
              onClick={(e) => setEmojiAnchor(e.currentTarget)}
              aria-label="Insert emoji"
            >
              <SentimentSatisfiedAltIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {text.length > 0 && (
            <Typography
              variant="caption"
              color={text.length >= MAX_TEXT_LENGTH ? 'error' : 'text.secondary'}
              sx={{ ml: 1, fontWeight: 500 }}
            >
              {text.length}/{MAX_TEXT_LENGTH}
            </Typography>
          )}
        </Stack>

        <Button
          type="submit"
          variant="contained"
          disabled={submitting || (isAuthenticated && !hasContent)}
          sx={{
            px: 3.5,
            py: 0.85,
            fontSize: '0.92rem',
            fontWeight: 700,
          }}
        >
          {submitting ? (
            <CircularProgress size={18} color="inherit" />
          ) : isAuthenticated ? (
            'Post'
          ) : (
            'Sign In'
          )}
        </Button>
      </Stack>

      {/* Lightweight emoji picker popover */}
      <Popover
        open={Boolean(emojiAnchor)}
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        PaperProps={{ sx: { p: 1, borderRadius: 3, maxWidth: 230 } }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 0.25 }}>
          {QUICK_EMOJIS.map((emoji) => (
            <IconButton
              key={emoji}
              size="small"
              onClick={() => handleInsertEmoji(emoji)}
              sx={{ fontSize: '1.15rem' }}
            >
              {emoji}
            </IconButton>
          ))}
        </Box>
      </Popover>
    </Box>
  );
});

export default CreatePostCard;
