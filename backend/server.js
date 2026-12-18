const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/', require('./routes'));

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/as-mode')
  .then(() => console.log('MongoDB connecté'))
  .catch((err) => console.error('MongoDB error:', err.message));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));