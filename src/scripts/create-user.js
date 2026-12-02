require('dotenv').config();
const { parseArgs } = require('util');
const pool = require('../config/db');
const usersRepository = require('../repositories/users.repository');
const { hashPassword } = require('../utils/password');

const MIN_PASSWORD_LENGTH = 8;
const USAGE =
  'Uso: npm run user:create -- --name "Prof. Ana" --email ana@escola.com --password senhaSegura';

async function main() {
  const { values } = parseArgs({
    options: {
      name: { type: 'string' },
      email: { type: 'string' },
      password: { type: 'string' },
    },
  });

  const name = values.name && values.name.trim();
  const email = values.email && values.email.trim().toLowerCase();
  const { password } = values;

  if (!name || !email || !password) {
    throw new Error(USAGE);
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
  }

  const user = await usersRepository.create({ name, email, passwordHash: await hashPassword(password) });
  console.log(`Professor(a) cadastrado(a): ${user.name} <${user.email}> (id ${user.id})`);
}

main()
  .catch((err) => {
    console.error(err.code === '23505' ? 'Ja existe um usuario com esse e-mail.' : err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
