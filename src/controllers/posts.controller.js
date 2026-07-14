const postsRepository = require('../repositories/posts.repository');

function isValidPayload({ title, content, author }) {
  return Boolean(title) && Boolean(content) && Boolean(author);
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
    const post = await postsRepository.findById(req.params.id);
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
    if (!isValidPayload(req.body)) {
      return res.status(400).json({ error: 'title, content and author are required.' });
    }
    const post = await postsRepository.create(req.body);
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    if (!isValidPayload(req.body)) {
      return res.status(400).json({ error: 'title, content and author are required.' });
    }
    const post = await postsRepository.update(req.params.id, req.body);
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
    const deleted = await postsRepository.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, search, getById, create, update, remove };
