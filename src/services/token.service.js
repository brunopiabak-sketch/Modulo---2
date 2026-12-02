const jwt = require('jsonwebtoken');

const DEV_SECRET = 'dev-only-secret-change-me';

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production.');
  }
  return DEV_SECRET;
}

function signToken(user) {
  return jwt.sign({ name: user.name, email: user.email }, getSecret(), {
    subject: String(user.id),
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

function verifyToken(token) {
  const payload = jwt.verify(token, getSecret(), { algorithms: ['HS256'] });
  return { id: Number(payload.sub), name: payload.name, email: payload.email };
}

module.exports = { getSecret, signToken, verifyToken };
