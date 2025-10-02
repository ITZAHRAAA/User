require('dotenv').config();
const express = require('express');
const app = express();
const sequelize = require('./config/database');

// import routes
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');

app.use(express.json());
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);

// Health check
app.get('/', (req, res) => res.send('User management API running'));

// Sync database and start server
const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');
    // Use alter:true to sync without dropping data; use force:true to recreate
    await sequelize.sync({ alter: true });
    app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start app:', err);
  }
})();
