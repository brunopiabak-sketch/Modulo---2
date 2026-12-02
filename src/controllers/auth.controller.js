const usersRepository = require('../repositories/users.repository');
const { verifyPassword, DUMMY_HASH } = require('../utils/password');
const { signToken } = require('../services/token.service');

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ error: 'email and password are required.' });
    }

    const user = await usersRepository.findByEmail(email.trim().toLowerCase());
    const passwordMatches = await verifyPassword(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const publicUser = toPublicUser(user);
    res.json({ token: signToken(publicUser), user: publicUser });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await usersRepository.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists.' });
    }
    res.json(toPublicUser(user));
  } catch (err) {
    next(err);
  }
}

module.exports = { login, me };
