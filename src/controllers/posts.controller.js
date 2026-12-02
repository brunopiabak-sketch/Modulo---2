const postsRepository = require('../repositories/posts.repository');
const parseId = require('../utils/parseId');

const MAX_TITLE_LENGTH = 255;
const MAX_AUTHOR_LENGTH = 255;

function isFilledString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function validatePayload({ title, content, author } = {}) {
  if (!isFilledString(title) || !isFilledString(content) || !isFilledString(author)) {
    return 'title, content and author are required.';
  }
  if (title.trim().length > MAX_TITLE_LENGTH || author.trim().length > MAX_AUTHOR_LENGTH) {
    return 'title and author must have at most 255 characters.';
  }
  return null;
}

function normalizePayload({ title, content, author }) {
  return { title: title.trim(), content: content.trim(), author: author.trim() };
}

async function list(req, res, next) {
  try {
    const posts = await postsRepository.findAll();
    res.json(posts);
  } catch (err) {
    next(err);
  }
}

async function search(req, res, next) {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Query parameter "q" is required.' });
    }
    const posts = await postsRepository.search(q);
    res.json(posts);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const post = id ? await postsRepository.findById(id) : null;
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    res.json(post);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const error = validatePayload(req.body);
    if (error) {
      return res.status(400).json({ error });
    }
    const post = await postsRepository.create(normalizePayload(req.body));
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const error = validatePayload(req.body);
    if (error) {
      return res.status(400).json({ error });
    }
    const id = parseId(req.params.id);
    const post = id ? await postsRepository.update(id, normalizePayload(req.body)) : null;
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    res.json(post);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const deleted = id ? await postsRepository.remove(id) : false;
    if (!deleted) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, search, getById, create, update, remove };
