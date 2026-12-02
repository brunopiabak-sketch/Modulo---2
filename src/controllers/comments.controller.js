const commentsRepository = require('../repositories/comments.repository');
const postsRepository = require('../repositories/posts.repository');
const parseId = require('../utils/parseId');

const MAX_AUTHOR_LENGTH = 255;
const MAX_CONTENT_LENGTH = 2000;

function isFilledString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function validateComment({ author, content } = {}) {
  if (!isFilledString(author) || !isFilledString(content)) {
    return 'author and content are required.';
  }
  if (author.trim().length > MAX_AUTHOR_LENGTH) {
    return `author must have at most ${MAX_AUTHOR_LENGTH} characters.`;
  }
  if (content.trim().length > MAX_CONTENT_LENGTH) {
    return `content must have at most ${MAX_CONTENT_LENGTH} characters.`;
  }
  return null;
}

async function findPost(req) {
  const postId = parseId(req.params.id);
  return postId ? postsRepository.findById(postId) : null;
}

async function list(req, res, next) {
  try {
    const post = await findPost(req);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    const comments = await commentsRepository.findByPostId(post.id);
    res.json(comments);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const error = validateComment(req.body);
    if (error) {
      return res.status(400).json({ error });
    }
    const post = await findPost(req);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    const comment = await commentsRepository.create(post.id, {
      author: req.body.author.trim(),
      content: req.body.content.trim(),
    });
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const postId = parseId(req.params.id);
    const commentId = parseId(req.params.commentId);
    const deleted = postId && commentId ? await commentsRepository.remove(postId, commentId) : false;
    if (!deleted) {
      return res.status(404).json({ error: 'Comment not found.' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, remove };
