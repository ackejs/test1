require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middleware/errorHandler');

const playerRoutes = require('./routes/playerRoutes');
const businessRoutes = require('./routes/businessRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const characterRoutes = require('./routes/characterRoutes');
const referralRoutes = require('./routes/referralRoutes');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api/player', playerRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/character', characterRoutes);
app.use('/api/referral', referralRoutes);

const clientPath = path.resolve(process.cwd(), 'client');
app.use(express.static(clientPath));

app.get('/', (req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

app.use(errorHandler);

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Street Hustle server running on port ${port}`);
});
