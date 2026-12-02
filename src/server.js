require('dotenv').config();
const app = require('./app');
const { getSecret } = require('./services/token.service');

getSecret();
if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET nao definido: usando segredo de desenvolvimento. Nao use assim em producao.');
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Blog API listening on port ${PORT}`);
});
