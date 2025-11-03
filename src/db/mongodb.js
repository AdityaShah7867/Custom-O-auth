const mongoose = require('mongoose');

const connectMongo = async (uri) => {
  if (!uri) throw new Error('MONGODB_URI is required');
  await mongoose.connect(uri, opts);
  console.log('Connected to MongoDB');
  return mongoose;
};

module.exports = connectMongo;
