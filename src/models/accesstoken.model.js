const mongoose = require('mongoose');

const { Schema } = mongoose;

const accessTokenSchema = new Schema({
  access_token: { type: String, required: true, unique: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  client_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Avoid model overwrite issues in serverless / hot-reload environments
const AccessToken = mongoose.models.AccessToken || mongoose.model('AccessToken', accessTokenSchema);

module.exports = AccessToken;
