// Load .env before anything reads process.env (the DB pool does on import)
require('dotenv').config();

const app = require('./src/app');

// Fail fast: tokens can't be signed or verified without a secret
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Add it to your .env file.');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
