const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bfhlRoutes = require('./routes/bfhl');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/', bfhlRoutes);
app.use(errorHandler);

// Export the Express app for Vercel
module.exports = app;

// Only listen on port when running locally
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 BFHL API Server running on port ${PORT}`);
    console.log(`📍 Test endpoint: http://localhost:${PORT}/bfhl`);
  });
}
