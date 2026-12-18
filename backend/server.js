
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const taskRoutes = require('./routes/taskRouters');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/task', taskRoutes);

const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.send('API Running');
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server started on port ${PORT}`);
    });
  })
  .catch(err => {
    console.log('MongoDB connection error:', err.message);
    process.exit(1);
  });
